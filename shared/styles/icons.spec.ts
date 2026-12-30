/// <reference types="node" />

// Node's own `fs`, asked for at run time so the test bundle does not try to pack it.
const fs = process.getBuiltinModule('node:fs');

const ICONS = 'shared/styles/_icons.scss';
// Written as rules of their own, not in the list.
const HELPERS = new Set(['spin', 'fw']);

const read = (path: string) => fs.readFileSync(path, 'utf8');

function sources(folder: string): string[] {
  return fs
    .readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(ts|html|scss|json)$/.test(file) && !file.endsWith('.spec.ts'))
    .map((file) => `${folder}/${file}`.replaceAll('\\', '/'));
}

/** `name → code point`, as the pattern captures them. */
const pairs = (text: string, pattern: RegExp) => new Map([...text.matchAll(pattern)].map(([, name, code]) => [name, code]));

describe('icons', () => {
  const library = pairs(read('node_modules/primeicons/primeicons.css'), /\.pi-([a-z0-9-]+):before\s*\{\s*content:\s*["'](\\[0-9a-f]+)/g);
  const listed = pairs(read(ICONS), /'([a-z0-9-]+)': '(\\[0-9a-f]+)'/g);

  // Reads every source file of every app: slow when the other specs run beside it.
  it('lists every icon the project draws', { timeout: 30_000 }, () => {
    const missing = new Map<string, string>();
    for (const file of [...sources('apps'), ...sources('shared')]) {
      for (const [, name] of read(file).matchAll(/(?<![\w-])pi-([a-z0-9]+(?:-[a-z0-9]+)*)/g)) {
        if (!HELPERS.has(name) && !listed.has(name)) missing.set(name, file);
      }
    }
    const problems = [...missing].map(([name, file]) =>
      library.has(name)
        ? `pi-${name} (used in ${file}) — add this line to $icons in ${ICONS}:  '${name}': '${library.get(name)}',`
        : `pi-${name} (used in ${file}) — PrimeIcons has no icon with this name`,
    );
    expect(problems, `\n${problems.join('\n')}\n`).toEqual([]);
  });

  it('gives each name the glyph PrimeIcons gives it', () => {
    const wrong = [...listed].filter(([name, code]) => library.get(name) !== code).map(([name]) => name);
    expect(wrong).toEqual([]);
  });
});

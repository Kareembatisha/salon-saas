/// <reference types="node" />

// Node's own `fs`, asked for at run time so the test bundle does not try to pack it.
const fs = process.getBuiltinModule('node:fs');
// A module, so its names stay its own.
export {};

const sections = (folder: string, lang: string): string[] => Object.keys(JSON.parse(fs.readFileSync(`${folder}/${lang}.json`, 'utf8')));

describe('translation files', () => {
  // The two files are merged one section deep: a section in both loses the shared half.
  it('never define a shared section again in an app', () => {
    const apps = fs.readdirSync('apps', { encoding: 'utf8' }).filter((app) => fs.existsSync(`apps/${app}/public/i18n`));
    const twice = apps.flatMap((app) =>
      ['ar', 'en'].flatMap((lang) => {
        const shared = new Set(sections('shared/i18n', lang));
        return sections(`apps/${app}/public/i18n`, lang)
          .filter((section) => shared.has(section))
          .map((section) => `${app}/${lang}: ${section}`);
      }),
    );
    expect(twice).toEqual([]);
  });
});

const leaves = (tree: object, prefix = ''): string[] =>
  Object.entries(tree).flatMap(([key, value]) => (value !== null && typeof value === 'object' ? leaves(value, `${prefix}${key}.`) : [prefix + key]));

describe('the two languages', () => {
  it('hold the same keys, in the shared files and in each app', () => {
    const folders = ['shared/i18n', ...fs.readdirSync('apps', { encoding: 'utf8' }).map((app) => `apps/${app}/public/i18n`).filter((folder) => fs.existsSync(folder))];
    for (const folder of folders) {
      const [ar, en] = ['ar', 'en'].map((lang) => new Set(leaves(JSON.parse(fs.readFileSync(`${folder}/${lang}.json`, 'utf8')))));
      expect({ folder, onlyArabic: [...ar].filter((key) => !en.has(key)), onlyEnglish: [...en].filter((key) => !ar.has(key)) }).toEqual({
        folder,
        onlyArabic: [],
        onlyEnglish: [],
      });
    }
  });
});

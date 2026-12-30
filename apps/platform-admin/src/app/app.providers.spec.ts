import { MOCK_MESSAGES } from '@shared/mock/mock-responses';
import { DATA_PROVIDERS } from './app.providers';
import { DATA_PROVIDERS as PRODUCTION } from './app.providers.prod';

type Entry = { provide: unknown; useClass?: { name: string } };

describe('data providers', () => {
  const tokens = (providers: unknown[]) =>
    (providers as Entry[]).map((entry) => String(entry.provide)).filter((token) => token !== String(MOCK_MESSAGES)).sort();

  it('gives production the same tokens as development', () => {
    expect(tokens(PRODUCTION)).toEqual(tokens(DATA_PROVIDERS));
  });

  it('keeps every mock out of production', () => {
    for (const entry of PRODUCTION as Entry[]) expect(entry.useClass?.name).toMatch(/ApiRepository$/);
  });
});

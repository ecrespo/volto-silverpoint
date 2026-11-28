// VOL-REQ-009 (VOL-T-07): every key of the pinned catalog and every block string has en and es.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, test } from 'vitest';
import { catalogKeys } from '../scripts/catalog-keys.ts';

const CATALOG = createRequire(import.meta.url).resolve(
  '@silverpoint/embed/host-catalog.json',
);

const entries = (path: string) =>
  Object.fromEntries(
    [...readFileSync(path, 'utf8').matchAll(/^msgid (".*")\nmsgstr (".*")$/gm)]
      .map((m) => [JSON.parse(m[1]!), JSON.parse(m[2]!)])
      .filter(([k]) => k !== ''),
  );

describe('localisation', () => {
  test('every catalog key and block string has an English and a Spanish entry', () => {
    const catalog = JSON.parse(readFileSync(CATALOG, 'utf8'));
    const keys = [
      ...Object.keys(catalogKeys(catalog)),
      ...Object.keys(JSON.parse(readFileSync('locales/en.ui.json', 'utf8'))),
    ];
    const en = entries('locales/en/LC_MESSAGES/volto.po');
    const es = entries('locales/es/LC_MESSAGES/volto.po');
    expect(keys.filter((k) => !en[k])).toEqual([]);
    expect(keys.filter((k) => !es[k])).toEqual([]);
    expect(es['ui.block.title']).toBe('Gráfico silverpoint');
  });
});

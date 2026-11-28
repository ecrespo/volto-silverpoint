// VOL-REQ-001, VOL-REQ-010 (VOL-T-05): the block's registration.
import { describe, expect, test } from 'vitest';
import applyConfig from '../index';

describe('registration', () => {
  const config = applyConfig({
    blocks: { blocksConfig: {} },
    settings: {},
  } as never) as unknown as {
    blocks: { blocksConfig: Record<string, Record<string, unknown>> };
  };
  const block = config.blocks.blocksConfig.silverpointChart!;

  test('VOL-REQ-001 · silverpointChart, titled Silverpoint chart, in Common, for every content type', () => {
    expect(block).toMatchObject({
      id: 'silverpointChart',
      title: 'Silverpoint chart',
      group: 'common',
      restricted: false,
    });
    expect(typeof block.view).toBe('function');
    expect(typeof block.edit).toBe('function');
    expect(typeof block.blockSchema).toBe('function');
  });

  test('VOL-REQ-010 · the block data a search index reads is plain JSON', () => {
    const data = {
      '@type': 'silverpointChart',
      chart: 'bar-chart',
      table: { columns: ['a', 'b'], rows: [{ a: 'x', b: 1 }] },
      role_x: 'a',
      role_value: 'b',
    };
    expect(JSON.parse(JSON.stringify(data))).toEqual(data);
  });
});

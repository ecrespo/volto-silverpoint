// The block's public view (VOL-REQ-003, -005, -006, -007): the table from the block or a File item,
// bound with specFromTable and drawn inside the block's width; a block that does not bind shows only
// its title and description.
import React, { useEffect, useState } from 'react';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import type { BlockData, Table } from '../../types';
import { specOf } from './binding';
import ChartFrame, { useWidth } from './ChartFrame';
import { parseTable } from './table';

export interface ViewProps {
  readonly data: BlockData;
  readonly id?: string;
}

/** VOL-REQ-003: a File item's table, fetched when the block renders (in the browser). */
export function useFileTable(data: BlockData): {
  table?: Table;
  error?: string;
  loading: boolean;
} {
  const url = data.file?.[0]?.['@id'];
  const [state, setState] = useState<{
    table?: Table;
    error?: string;
    loading: boolean;
  }>({ loading: Boolean(url) });
  useEffect(() => {
    if (!url) return undefined;
    let alive = true;
    setState({ loading: true });
    fetch(`${flattenToAppURL(url)}/@@download/file`, {
      credentials: 'same-origin',
    })
      .then((r) =>
        r.ok
          ? r.text()
          : Promise.reject(new Error(`${r.status} ${r.statusText}`)),
      )
      .then((text) => {
        const parsed = parseTable(text, { cap: false });
        if (alive)
          setState(
            parsed.ok
              ? { table: parsed.table, loading: false }
              : { error: parsed.reason, loading: false },
          );
      })
      .catch(
        (error: Error) =>
          alive && setState({ error: error.message, loading: false }),
      );
    return () => {
      alive = false;
    };
  }, [url]);
  return state;
}

/** A block that does not bind shows only its title and description; the editor says why (Edit). */
export default function View({ data }: ViewProps): React.ReactElement {
  const [ref, width] = useWidth();
  const file = useFileTable(data);
  const table = data.file?.length ? file.table : data.table;
  const spec = table ? specOf(data, table, width) : undefined;
  return (
    <div className="block silverpoint-chart" ref={ref}>
      {spec?.ok ? (
        <ChartFrame spec={spec.value} />
      ) : (
        <figure className="silverpoint-chart-unbound">
          {data.title ? <figcaption>{data.title}</figcaption> : null}
          {data.description ? <p>{data.description}</p> : null}
        </figure>
      )}
    </div>
  );
}

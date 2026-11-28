// The block's editor (VOL-REQ-001..004, VOL-REQ-007): a table pasted or uploaded (stored in the block
// up to 2,000 rows) or a File item (sidebar), roles preselected from the table, the generated sidebar,
// and the preview with the binding's error shown in the block.
import React, { useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import SidebarPortal from '@plone/volto/components/manage/Sidebar/SidebarPortal';
import BlockDataForm from '@plone/volto/components/manage/Form/BlockDataForm';
import { messages } from '../../messages.generated';
import type { BlockData } from '../../types';
import { preselect, specOf } from './binding';
import { blockSchema } from './schema';
import { parseTable, ROW_CAP } from './table';
import View, { useFileTable } from './View';

/** A file's text through FileReader, which every browser and jsdom has (jsdom 23, Volto 18's test
 * environment, has no Blob.text). */
function readText(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('read failed'));
    reader.readAsText(file);
  });
}

export interface EditProps {
  readonly data: BlockData;
  readonly block: string;
  readonly selected?: boolean;
  readonly onChangeBlock: (block: string, data: BlockData) => void;
}

export default function Edit({
  data,
  block,
  selected,
  onChangeBlock,
}: EditProps): React.ReactElement {
  const intl = useIntl();
  const [problem, setProblem] = useState<string | undefined>(undefined);
  const id = `silverpoint-paste-${block}`;

  const takeTable = useCallback(
    (text: string) => {
      const parsed = parseTable(text);
      if (!parsed.ok) {
        setProblem(
          parsed.reason === 'tooMany'
            ? intl.formatMessage(messages['ui.data.tooMany'], {
                count: String(parsed.count),
                cap: String(ROW_CAP),
              })
            : intl.formatMessage(messages['ui.data.unreadable'], {
                reason: parsed.detail ?? parsed.reason,
              }),
        );
        return;
      }
      setProblem(undefined);
      const next = { ...data, table: parsed.table, file: undefined };
      onChangeBlock(block, {
        ...next,
        ...preselect(data.chart ?? 'bar-chart', next),
      });
    },
    [block, data, intl, onChangeBlock],
  );

  // VOL-REQ-002..004, -007: a File item's table, read here as the view reads it, gives the sidebar
  // its columns, preselects roles and has its errors shown; it is referenced, never stored (VOL-DD-02).
  const file = useFileTable(data);
  const fromFile = Boolean(data.file?.length);
  const table = fromFile ? file.table : data.table;
  useEffect(() => {
    if (!fromFile || !file.table) return;
    const picks = preselect(data.chart ?? 'bar-chart', {
      ...data,
      table: file.table,
    });
    if (Object.keys(picks).length) onChangeBlock(block, { ...data, ...picks });
  }, [block, data, file.table, fromFile, onChangeBlock]);

  const binding = table ? specOf(data, table, undefined) : undefined;
  const shown =
    problem ??
    (fromFile && file.error
      ? intl.formatMessage(messages['ui.data.unreadable'], {
          reason: file.error,
        })
      : undefined) ??
    (binding && !binding.ok ? binding.message : undefined);
  return (
    <div className="silverpoint-chart-edit">
      {(selected || !data.table) && !data.file?.length ? (
        <div className="silverpoint-chart-data">
          <label htmlFor={id}>
            {intl.formatMessage(messages['ui.data.paste'])}
          </label>
          <textarea
            id={id}
            rows={4}
            onChange={(e) => takeTable(e.target.value)}
          />
          <label>
            {intl.formatMessage(messages['ui.data.upload'])}
            <input
              type="file"
              accept=".csv,.json,text/csv,application/json"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                if (chosen)
                  readText(chosen)
                    .then(takeTable)
                    .catch((error: Error) =>
                      setProblem(
                        intl.formatMessage(messages['ui.data.unreadable'], {
                          reason: error.message,
                        }),
                      ),
                    );
              }}
            />
          </label>
          {data.table ? (
            <p>
              {intl.formatMessage(messages['ui.data.rows'], {
                count: String(data.table.rows.length),
                columns: String(data.table.columns.length),
              })}
            </p>
          ) : (
            <p>{intl.formatMessage(messages['ui.data.none'])}</p>
          )}
        </div>
      ) : null}
      {fromFile && file.loading ? (
        <p className="silverpoint-chart-loading">
          {intl.formatMessage(messages['ui.data.loading'])}
        </p>
      ) : null}
      {shown ? (
        <p role="alert" className="silverpoint-chart-error">
          {shown}
        </p>
      ) : null}
      <View data={data} />
      <SidebarPortal selected={Boolean(selected)}>
        <BlockDataForm
          schema={blockSchema({
            intl,
            formData: table ? { ...data, table } : data,
          })}
          title={intl.formatMessage(messages['ui.block.title'])}
          onChangeField={(field: string, value: unknown) => {
            const next = { ...data, [field]: value };
            onChangeBlock(
              block,
              field === 'chart' && typeof value === 'string'
                ? {
                    ...next,
                    ...preselect(value, table ? { ...next, table } : next),
                  }
                : next,
            );
          }}
          onChangeBlock={onChangeBlock}
          formData={data}
          block={block}
        />
      </SidebarPortal>
    </div>
  );
}

// VOL-REQ-002 (VOL-DD-01): the block's sidebar — the chart, then one column selector per role of the
// chosen chart (choices from the table), its options, the appearance and the view fields, all from the
// generated fragments, labelled through Volto's i18n.
import type { IntlShape } from 'react-intl';
import { messages } from '../../messages.generated';
import {
  APPEARANCE,
  CHART_CHOICES,
  FRAGMENTS,
  VIEW_PROPERTIES,
} from '../../schema.generated';
import type { BlockData } from '../../types';

/** Volto calls the schema with `formData` (the sidebar) or with `data` (applying block defaults). */
type Props = {
  readonly intl: IntlShape;
  readonly formData?: BlockData;
  readonly data?: BlockData;
};
const fm = (
  intl: IntlShape,
  id: string,
  values?: Record<string, string>,
): string => {
  const message = (
    messages as Record<string, { id: string; defaultMessage: string }>
  )[id];
  return message ? intl.formatMessage(message, values) : id;
};

function localise(
  intl: IntlShape,
  property: Record<string, unknown>,
): SchemaProperty {
  const out: Record<string, unknown> = {
    ...property,
    title: fm(intl, String(property.title)),
  };
  if (Array.isArray(property.choices))
    out.choices = (property.choices as [string, string][]).map(([v, label]) => [
      v,
      fm(intl, label),
    ]);
  if (!property.description) delete out.description;
  return out as SchemaProperty;
}

/** A sidebar field, as Volto's BlockDataForm takes it. */
export interface SchemaProperty {
  readonly title: string;
  readonly description?: string;
  readonly choices?: [string, string][];
  readonly [key: string]: unknown;
}
export interface BlockSchema {
  readonly title: string;
  readonly fieldsets: { id: string; title: string; fields: string[] }[];
  readonly properties: Record<string, SchemaProperty>;
  readonly required: string[];
}

export function blockSchema({
  intl,
  formData: given,
  data,
}: Props): BlockSchema {
  const formData: BlockData = given ?? data ?? {};
  const chart =
    formData.chart && FRAGMENTS[formData.chart] ? formData.chart : undefined;
  const fragment = chart ? FRAGMENTS[chart] : undefined;
  const columns = formData.table?.columns ?? [];
  const roleProperties = Object.fromEntries(
    (fragment?.roles ?? []).map((role) => [
      role.field,
      {
        title: fm(intl, role.multiple ? 'ui.role.columns' : 'ui.role.column', {
          role: fm(intl, `role.${role.id}`),
        }),
        choices: columns.map((c): [string, string] => [c, c]),
        ...(role.multiple ? { isMulti: true } : {}),
      },
    ]),
  );
  const enumOf = (prefix: 'ground' | 'substrate' | 'mode' | 'palette') => ({
    title: fm(intl, `ui.field.${prefix}`),
    choices: APPEARANCE[prefix].map((v): [string, string] => [
      v,
      fm(intl, `${prefix}.${v}`),
    ]),
  });
  return {
    title: fm(intl, 'ui.block.title'),
    fieldsets: [
      // Volto's InlineForm reads the fieldset whose id is 'default' and fails without one.
      {
        id: 'default',
        title: fm(intl, 'ui.fieldset.chart'),
        fields: ['chart'],
      },
      { id: 'data', title: fm(intl, 'ui.fieldset.data'), fields: ['file'] },
      {
        id: 'roles',
        title: fm(intl, 'ui.fieldset.roles'),
        fields: fragment?.roles.map((r) => r.field) ?? [],
      },
      {
        id: 'options',
        title: fm(intl, 'ui.fieldset.options'),
        fields: [...(fragment?.options ?? [])],
      },
      {
        id: 'appearance',
        title: fm(intl, 'ui.fieldset.appearance'),
        fields: ['ground', 'substrate', 'mode', 'palette'],
      },
      {
        id: 'view',
        title: fm(intl, 'ui.fieldset.view'),
        fields: ['title', 'description', 'opt_dataTable'],
      },
    ],
    properties: {
      file: {
        title: fm(intl, 'ui.field.file'),
        description: fm(intl, 'ui.field.file.description'),
        widget: 'object_browser',
        mode: 'link',
        allowExternals: false,
      },
      chart: {
        title: fm(intl, 'ui.field.chart'),
        choices: CHART_CHOICES.map(
          ([slug, family, title]): [string, string] => [
            slug,
            `${fm(intl, family)} · ${fm(intl, title)}`,
          ],
        ),
        default: 'bar-chart',
      },
      ...roleProperties,
      ...Object.fromEntries(
        Object.entries(fragment?.properties ?? {}).map(([k, p]) => [
          k,
          localise(intl, p),
        ]),
      ),
      ground: enumOf('ground'),
      substrate: enumOf('substrate'),
      mode: enumOf('mode'),
      palette: enumOf('palette'),
      ...Object.fromEntries(
        Object.entries(VIEW_PROPERTIES).map(([k, p]) => [k, localise(intl, p)]),
      ),
    },
    required: [
      'chart',
      ...(fragment?.roles.filter((r) => r.required).map((r) => r.field) ?? []),
    ],
  };
}

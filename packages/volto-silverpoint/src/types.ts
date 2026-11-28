// The block's data (VOL-Art. 1: what the editor saves is JSON a later version can read) and the
// generated schema fragments.
export type Row = Record<string, unknown>;
export interface Table {
  readonly columns: string[];
  readonly rows: Row[];
}
export interface RoleField {
  readonly field: string;
  readonly id: string;
  readonly kind: string;
  readonly dataType: string;
  readonly required: boolean;
  readonly multiple: boolean;
}
export interface SchemaFragment {
  readonly roles: readonly RoleField[];
  readonly options: readonly string[];
  readonly properties: Readonly<Record<string, Record<string, unknown>>>;
}
export type SchemaFragments = Readonly<Record<string, SchemaFragment>>;

/** A block's data: the chart's slug, the table (or a File item), the role mapping (role_<id>), the
 * options (opt_<name>), the appearance and the common view fields. */
export interface BlockData {
  readonly '@type'?: string;
  readonly chart?: string;
  readonly table?: Table;
  readonly file?: readonly { readonly '@id': string }[];
  readonly title?: string;
  readonly description?: string;
  readonly ground?: string;
  readonly substrate?: string;
  readonly mode?: string;
  readonly palette?: string;
  readonly [field: string]: unknown;
}

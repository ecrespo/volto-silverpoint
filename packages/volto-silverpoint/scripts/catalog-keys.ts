// Every translatable key of the host catalog, shared by the generator and the i18n test.
interface Option { name: string; label: string; values?: string[] }
interface Chart { slug: string; title: string; family: string; binding: string; roles: { id: string; label: string }[]; options: Option[] }
const words = (s: string): string => s.replace(/[-_]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

/** Every translatable catalog key with its English text (silverpoint OQ-H4: hosts translate). */
export function catalogKeys(catalog: { appearance: { grounds: { name: string; label: string; substrates: { name: string; label: string }[] }[]; modes: { name: string; label: string }[]; palettes: { name: string; label: string }[] }; common: Option[]; charts: Chart[] }): Record<string, string> {
  const keys: Record<string, string> = {};
  const charts = catalog.charts.filter((c) => c.binding !== 'none');
  for (const c of charts) {
    keys[`chart.${c.slug}`] = c.title;
    keys[`family.${c.family}`] = words(c.family);
    for (const r of c.roles) keys[`role.${r.id}`] = r.label;
  }
  for (const o of [...charts.flatMap((c) => c.options), ...catalog.common]) {
    keys[`option.${o.name}`] = o.label;
    for (const v of o.values ?? []) keys[`value.${v}`] = words(v);
  }
  for (const g of catalog.appearance.grounds) {
    keys[`ground.${g.name}`] = g.label;
    for (const s of g.substrates) keys[`substrate.${s.name}`] = s.label;
  }
  for (const m of catalog.appearance.modes) keys[`mode.${m.name}`] = m.label;
  for (const p of catalog.appearance.palettes) keys[`palette.${p.name}`] = p.label;
  return keys;
}


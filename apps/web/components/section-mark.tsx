/** Marks the page as belonging to a section, so `:root:has(.console-<name>)` applies its palette (app/themes). */
export function SectionMark({ name }: { name: string }) {
  return <span hidden className={`console-${name}`} />;
}

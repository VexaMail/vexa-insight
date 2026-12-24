import type { ExportHrefs } from './ExportHrefs'

export type ExportMenuProps = {
  /** Names the menu for assistive technology, e.g. "Export reports". */
  readonly label: string
  readonly hrefs: ExportHrefs
}

import type { FilterComboboxItem } from './FilterComboboxItem'

export type FilterComboboxProps = Readonly<{
  /** What the control filters by, for assistive technology. */
  label: string
  value: string
  onChange: (value: string) => void
  items: FilterComboboxItem[]
  placeholder: string
  emptyText: string
  renderIcon?: (code: string) => React.ReactNode
}>

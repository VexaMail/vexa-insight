'use client'

import { Search, X } from 'lucide-react'
import type { ModelComboboxSearchProps } from './ModelComboboxSearchProps'
import { MODEL_LISTBOX_ID } from './modelListboxId'
import { modelOptionId } from './modelOptionId'

export function ModelComboboxSearch({
  inputRef,
  query,
  highlightIndex,
  onQueryChange,
  onKeyDown,
}: ModelComboboxSearchProps) {
  return (
    <div className="border-border/50 flex items-center gap-2 border-b px-3 py-2">
      <Search className="text-muted-foreground h-4 w-4 shrink-0" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label="Search models"
        aria-expanded
        aria-controls={MODEL_LISTBOX_ID}
        aria-autocomplete="list"
        aria-activedescendant={
          highlightIndex >= 0 ? modelOptionId(highlightIndex) : undefined
        }
        className="placeholder:text-muted-foreground h-8 w-full bg-transparent text-base outline-none sm:text-sm"
        placeholder="Search models…"
        value={query}
        onChange={(e) => {
          onQueryChange(e.target.value)
        }}
        onKeyDown={onKeyDown}
      />
      {query !== '' && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onQueryChange('')
          }}
          className="text-muted-foreground hover:text-foreground shrink-0"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  )
}

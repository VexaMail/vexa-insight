'use client'

import type { UseModelComboboxKeyboardParams } from '@/types/settings'
import { useCallback } from 'react'

/**
 * Arrow, Enter and Escape handling for the model list. Row 0 is the default,
 * which stands for no model; the matching models follow.
 */
export function useModelComboboxKeyboard({
  filtered,
  highlightIndex,
  setHighlightIndex,
  onSelect,
  onClose,
}: UseModelComboboxKeyboardParams): (e: React.KeyboardEvent) => void {
  return useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHighlightIndex((prev) => (prev < filtered.length ? prev + 1 : 0))
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHighlightIndex((prev) => (prev > 0 ? prev - 1 : filtered.length))
      } else if (e.key === 'Enter') {
        // Never submits the settings form around it, with or without a match.
        e.preventDefault()
        const item = filtered[highlightIndex - 1]
        if (highlightIndex === 0) onSelect('')
        else if (item) onSelect(item.id)
      } else if (e.key === 'Escape') {
        onClose()
      }
    },
    [filtered, highlightIndex, setHighlightIndex, onSelect, onClose],
  )
}

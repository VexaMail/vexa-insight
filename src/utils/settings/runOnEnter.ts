import type { KeyboardEvent } from 'react'

/**
 * Key handler of a field that has its own action but sits inside the settings
 * form: Enter runs that action instead of saving the whole form.
 */
export function runOnEnter(action: () => void) {
  return (event: KeyboardEvent): void => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    action()
  }
}

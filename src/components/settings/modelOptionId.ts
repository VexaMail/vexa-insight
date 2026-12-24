import { MODEL_LISTBOX_ID } from './modelListboxId'

/** DOM id of one row of the model list, for aria-activedescendant. */
export function modelOptionId(index: number): string {
  return `${MODEL_LISTBOX_ID}-${String(index)}`
}

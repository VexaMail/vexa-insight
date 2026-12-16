import { SpfAbort } from './SpfAbort'

/** The end of an evaluation that spent its time budget. */
export function createSpfTimeout(): SpfAbort {
  return new SpfAbort('temperror', 'The evaluation ran out of time')
}

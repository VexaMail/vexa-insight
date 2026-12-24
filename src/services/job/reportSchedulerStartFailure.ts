import { isInstalled } from '@/services/install'

/**
 * Explains at boot why nothing will be polled, when it matters.
 *
 * A not-yet-installed instance has no settings row and has nothing to poll
 * yet, so that case stays quiet. An INSTALLED instance reaches here too —
 * most often because SECRET_KEY is missing or wrong, which makes the stored
 * mailbox credentials undecryptable — and silence there is indistinguishable
 * from a healthy idle boot while ingestion never runs again.
 */
export function reportSchedulerStartFailure(error: unknown): void {
  if (!isInstalled()) return
  console.error(
    '[boot] the scheduler cannot read the settings of an installed instance; ' +
      'mail is NOT being polled. Most likely SECRET_KEY is missing or wrong: ' +
      'it is required to decrypt the stored mailbox credentials.',
    error,
  )
}

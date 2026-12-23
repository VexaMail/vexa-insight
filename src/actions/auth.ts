'use server'

import { recordAuditEvent } from '@/services/audit'
import { getSessionActor, invalidateSession } from '@/services/auth'
import { redirect } from 'next/navigation'

export async function logoutAction() {
  // Read the actor first: the session is gone afterwards.
  const actor = await getSessionActor()
  await invalidateSession()
  if (actor) {
    await recordAuditEvent({
      action: 'auth.logout',
      actorId: actor.id,
      actorEmail: actor.name,
    })
  }
  redirect('/login')
}

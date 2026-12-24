/**
 * Canonical, append-only set of audit actions. New entries are added to the
 * end of the union; never rename or remove an existing action because past
 * `audit_log.action` rows reference these strings as data.
 */
export type AuditAction =
  | 'auth.login.success'
  | 'auth.login.failure'
  | 'auth.logout'
  | 'install.completed'
  | 'install.token.regenerated'
  | 'user.role.changed'
  | 'user.created'
  | 'user.deleted'
  | 'settings.updated'
  | 'imap.account.created'
  | 'imap.account.updated'
  | 'imap.account.deleted'
  | 'imap.secret.rotated'
  | 'auth.sessions.revoked'
  | 'user.updated'
  | 'webhook.created'
  | 'webhook.updated'
  | 'webhook.deleted'
  | 'alert_rule.created'
  | 'alert_rule.updated'
  | 'alert_rule.deleted'
  | 'secret_key.rotated'
  | 'own_sender.created'
  | 'own_sender.updated'
  | 'own_sender.deleted'
  | 'unreadable_mail.retried'
  | 'auth.two_factor.enabled'
  | 'auth.two_factor.disabled'

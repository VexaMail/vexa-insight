/**
 * Who can have written an Authentication-Results field: `receiver` is the
 * trusted server, `unproven` names it but sits below its Received field, and
 * `other` names another server or none.
 */
export type AuthResultsOrigin = 'receiver' | 'unproven' | 'other'

/**
 * What the browser did with the last change: kept it, refused to save the
 * scan, or refused to remove the saved ones (which are then still there).
 */
export type PublicHistoryStatus = 'saved' | 'not-saved' | 'not-cleared'

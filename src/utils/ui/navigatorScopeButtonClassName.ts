/** Styles one of the scope toggle buttons, highlighted when it is active. */
export function navigatorScopeButtonClassName(active: boolean): string {
  return `rounded px-2 py-0.5 text-xs font-medium transition-colors ${
    active
      ? 'bg-card text-foreground shadow-sm'
      : 'text-muted-foreground hover:text-foreground'
  }`
}

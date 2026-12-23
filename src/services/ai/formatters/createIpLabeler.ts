/** Gives each address a stable label for the length of one prompt. */
export function createIpLabeler(): (ip: string) => string {
  const labels = new Map<string, string>()
  return (ip) => {
    const key = ip.toLowerCase()
    const label = labels.get(key) ?? `ip_${String(labels.size + 1)}`
    labels.set(key, label)
    return label
  }
}

/** Whether `text` is an IPv4 or IPv6 address; runs in the browser too. */
export function isIpAddress(text: string): boolean {
  return text.includes(':')
    ? /^[0-9a-f:.]+$/i.test(text) && URL.canParse(`http://[${text}]`)
    : /^(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?!$)|$)){4}$/.test(text)
}

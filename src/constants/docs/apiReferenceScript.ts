/**
 * The API reference viewer, pinned to one release with its subresource
 * integrity hash: an unpinned CDN URL would run whatever is published next.
 * The file is one the npm package holds: the CDN makes the missing `.min.js`
 * itself, and the hash stops matching when its minifier changes. To upgrade,
 * change the version and recompute the hash from the package:
 * `openssl dgst -sha384 -binary dist/browser/standalone.js | openssl base64 -A`.
 */
export const API_REFERENCE_SCRIPT = {
  src: 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.72.3/dist/browser/standalone.js',
  integrity:
    'sha384-HWi/QCSPi64AQ0xBXFGDk+7gmvZ4hJ/7sZMIXqWVz6Ikb6+Cxej/hWKaomOStyFb',
} as const

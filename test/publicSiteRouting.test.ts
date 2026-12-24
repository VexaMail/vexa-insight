import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { register } from '../instrumentation'
import { proxy } from '../proxy'
import { publicSiteUrl } from '../src/constants/public-site'
import { routePublicSite } from '../src/utils/proxy/routePublicSite'

const rewriteHeader = 'x-middleware-rewrite'

afterEach(() => vi.unstubAllEnvs())

describe('public website boundary', () => {
  it('rewrites the public hostname root without installation or authentication', () => {
    const response = routePublicSite(
      new NextRequest('https://insight.vexamail.com/'),
    )
    expect(response?.headers.get(rewriteHeader)).toBe(
      'https://insight.vexamail.com/website',
    )
  })
  it.each([
    '/settings',
    '/install',
    '/login',
    '/api/v1/domains',
    '/api/install',
    '/api/auth/login',
    '/api/v1/domains.json',
    '/reports',
  ])('blocks private path %s on the public hostname', (path) => {
    expect(
      routePublicSite(new NextRequest(`https://insight.vexamail.com${path}`))
        ?.status,
    ).toBe(404)
  })
  it.each([
    '/api/public/domain-check',
    '/api/public/reverse-dns',
    '/vexa-insight-logo.svg',
    '/vexa-insight-logo-dark.svg',
    '/_next/static/test.js',
  ])('allows public resource %s', (path) => {
    expect(
      routePublicSite(
        new NextRequest(`https://insight.vexamail.com${path}`),
      )?.headers.get('x-middleware-next'),
    ).toBe('1')
  })
  it.each([
    ['Host', { host: 'insight.vexamail.com' }],
    ['Host with port and case', { host: 'Insight.VexaMail.com:443' }],
    ['Host with the root dot', { host: 'insight.vexamail.com.' }],
    [
      'X-Forwarded-Host',
      { host: '127.0.0.1:3000', 'x-forwarded-host': 'insight.vexamail.com' },
    ],
    [
      'an appended X-Forwarded-Host',
      {
        host: '127.0.0.1:3000',
        'x-forwarded-host': 'private.example.com, insight.vexamail.com',
      },
    ],
  ])(
    'recognizes the public hostname in %s when bound to every interface',
    (_label, headers) => {
      const bound = 'http://0.0.0.0:3000'
      expect(
        routePublicSite(new NextRequest(`${bound}/settings`, { headers }))
          ?.status,
      ).toBe(404)
      expect(
        routePublicSite(new NextRequest(`${bound}/`, { headers }))?.headers.get(
          rewriteHeader,
        ),
      ).toBe(`${bound}/website`)
    },
  )
  it('uses the configured public hostname', () => {
    vi.stubEnv('PUBLIC_SITE_HOST', 'Checker.example.com')
    const settingsFor = (host: string) =>
      routePublicSite(
        new NextRequest('http://0.0.0.0:3000/settings', { headers: { host } }),
      )
    expect(settingsFor('checker.example.com')?.status).toBe(404)
    expect(settingsFor('private.example.com')).toBeUndefined()
  })
  it('applies the boundary to the forwarded host as received', async () => {
    vi.stubEnv('VEXA_ALLOWED_ORIGINS', 'https://private.example.com')
    const response = await proxy(
      new NextRequest('http://0.0.0.0:3000/api/v1/domains', {
        method: 'POST',
        headers: {
          host: '127.0.0.1:3000',
          'x-forwarded-host': 'insight.vexamail.com',
          origin: 'https://private.example.com',
        },
      }),
    )
    expect(response.status).toBe(404)
  })
  it('preserves private-host routing and allows local landing previews', () => {
    expect(
      routePublicSite(new NextRequest('https://private.example.com/settings')),
    ).toBeUndefined()
    expect(
      routePublicSite(new NextRequest('https://private.example.com/')),
    ).toBeUndefined()
    expect(
      routePublicSite(new NextRequest('http://localhost/website'))?.status,
    ).toBe(200)
  })
  it('isolates every hostname when running a standalone public instance', async () => {
    vi.stubEnv('PUBLIC_SITE_ONLY', 'true')
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
    expect(
      routePublicSite(new NextRequest('http://localhost/api/install'))?.status,
    ).toBe(404)
    await expect(register()).resolves.toBeUndefined()
  })
})

describe('shareable public domain routes', () => {
  it('rewrites only a valid single domain segment to the public report', () => {
    const response = routePublicSite(
      new NextRequest('https://insight.vexamail.com/teleporte.es'),
    )
    expect(response?.headers.get(rewriteHeader)).toBe(
      'https://insight.vexamail.com/website/teleporte.es',
    )
  })
  it('canonicalizes casing and the final dot', () => {
    const response = routePublicSite(
      new NextRequest('https://insight.vexamail.com/TELEPORTE.ES.'),
    )
    expect(response?.status).toBe(308)
    expect(response?.headers.get('location')).toBe(
      'https://insight.vexamail.com/teleporte.es',
    )
  })
  it.each([
    '/test.local',
    '/127.0.0.1',
    '/teleporte.es/settings',
    '/api/v1/openapi.json',
    '/website/sitemap.xml',
    '/manifest.webmanifest',
    '/unknown.json',
  ])('keeps unsafe route %s blocked', (path) => {
    expect(
      routePublicSite(new NextRequest(`https://insight.vexamail.com${path}`))
        ?.status,
    ).toBe(404)
  })
})

describe('public crawler metadata', () => {
  it('serves an XML sitemap instead of scanning its filename', async () => {
    const response = routePublicSite(
      new NextRequest('https://insight.vexamail.com/sitemap.xml'),
    )
    expect(response?.headers.get('content-type')).toContain('application/xml')
    expect(response?.headers.get(rewriteHeader)).toBeNull()
    expect(await response?.text()).toContain(
      '<loc>https://insight.vexamail.com/</loc>',
    )
  })
  it.each(['/dkim-checker', '/reverse-dns'])(
    'lists the tool page %s in the sitemap and rewrites it',
    async (page) => {
      const origin = publicSiteUrl
      const sitemap = routePublicSite(new NextRequest(`${origin}/sitemap.xml`))
      expect(await sitemap?.text()).toContain(`<loc>${origin}${page}</loc>`)
      expect(
        routePublicSite(new NextRequest(`${origin}${page}`))?.headers.get(
          rewriteHeader,
        ),
      ).toBe(`${origin}/website${page}`)
    },
  )
  it('advertises only the public sitemap in robots', async () => {
    const response = routePublicSite(
      new NextRequest('https://insight.vexamail.com/robots.txt'),
    )
    const text = await response?.text()
    expect(text).toContain('Sitemap: https://insight.vexamail.com/sitemap.xml')
    expect(text).toContain('Disallow: /api/')
  })
})

// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { IpLegitimateSenderButton } from '../src/components/ips/IpLegitimateSenderButton'
import { IpNetworkPanel } from '../src/components/ips/IpNetworkPanel'
import { IpReputationPanel } from '../src/components/ips/IpReputationPanel'
import { SourceReviewPanel } from '../src/components/ips/SourceReviewPanel'

const refresh = vi.fn()
vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh }),
  useSearchParams: () => new URLSearchParams(),
}))

const IP = '192.0.2.1'
const DOMAINS = Array.from({ length: 12 }, (_, index) => ({
  domainId: index,
  domain: `d${String(index)}.example.com`,
  messageCount: 1,
  firstSeenAt: null,
  lastSeenAt: null,
}))
const panel = (canReview: boolean) => (
  <SourceReviewPanel
    ip={IP}
    domains={DOMAINS}
    reviews={[]}
    canReview={canReview}
  />
)

beforeEach(() => {
  refresh.mockReset()
  vi.stubGlobal('fetch', async () =>
    Promise.resolve(
      Response.json({ error: { message: 'Resolver down' } }, { status: 502 }),
    ),
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('offers a verdict for every related domain and refreshes the page', async () => {
  vi.stubGlobal('fetch', async () => Promise.resolve(Response.json({})))
  render(panel(true))
  const groups = screen.getAllByRole('group', { name: /^Verdict for/ })
  expect(groups).toHaveLength(DOMAINS.length)
  const [first] = screen.getAllByRole('button')
  if (!first) throw new Error('no verdict button')
  fireEvent.click(first)
  await waitFor(() => {
    expect(refresh).toHaveBeenCalledTimes(1)
  })
})

it('shows verdicts to a reader without offering to change them', () => {
  render(panel(false))
  const buttons = screen.getAllByRole<HTMLButtonElement>('button')
  expect(buttons.every((button) => button.disabled)).toBe(true)
})

it('offers Mark legitimate again after another verdict was saved', () => {
  const props = { ip: IP, domains: ['example.com'] }
  const { rerender } = render(
    <IpLegitimateSenderButton {...props} initialVerdict="legitimate" />,
  )
  rerender(
    <IpLegitimateSenderButton {...props} initialVerdict="unauthorized" />,
  )
  expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(false)
})

it.each([
  <IpNetworkPanel key="network" ip={IP} />,
  <IpReputationPanel
    key="reputation"
    ip={IP}
    hostname={null}
    cause="dmarc-pass"
  />,
])('says why a live lookup failed', async (element) => {
  render(element)
  fireEvent.click(screen.getByRole('button', { name: 'Look up' }))
  expect((await screen.findByRole('alert')).textContent).toBe('Resolver down')
})

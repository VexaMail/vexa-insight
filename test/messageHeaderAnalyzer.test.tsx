// @vitest-environment jsdom
import { MessageHeaderAnalyzer } from '@/components/message-headers'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

afterEach(cleanup)

const SERVER = 'mx.example.net'
const HEADERS = [
  '',
  `Received: by store.example.net with LMTP; Thu, 29 Oct 2026 10:00:07 +0000`,
  `Authentication-Results: ${SERVER}; spf=pass smtp.mailfrom=esp.example.org; dkim=fail header.d=example.com; dmarc=fail`,
  `Received: from [198.51.100.9] (unknown [192.0.2.30]) by ${SERVER} for <me@example.net>; Thu, 29 Oct 2026 12:00:05 +0200 (CEST)`,
  `Authentication-Results: ${SERVER}; dmarc=pass`,
  'Authentication-Results: forged.example; spf=pass; dkim=pass; dmarc=pass',
  'Received: from a by forged.example; Thu, 29 Oct 2026 09:58:00 +0000',
  'From: "ceo@example.com" <someone@example.com>',
  'Subject: private words',
].join('\n')

function paste(text: string): void {
  render(<MessageHeaderAnalyzer />)
  fireEvent.change(screen.getByLabelText('Message headers'), {
    target: { value: text },
  })
}

function trust(server: string): void {
  fireEvent.change(screen.getByLabelText('Your mail server'), {
    target: { value: server },
  })
}

const rowOf = (label: string): string =>
  screen.getByText(label, { selector: 'dt' }).nextSibling?.textContent ?? ''

describe('MessageHeaderAnalyzer', () => {
  it('claims nothing until a server is trusted', () => {
    paste(HEADERS)
    expect(rowOf('Sender’s domain')).toBe('example.com')
    expect(rowOf('Results')).toMatch(/Choose your mail server/)
    expect(screen.queryByText('DMARC', { selector: 'dt' })).toBeNull()
  })

  it('reports what the trusted server verified, not what came along', () => {
    paste(HEADERS)
    trust(SERVER)
    expect(rowOf('Came from')).toBe('192.0.2.30')
    expect(rowOf('SPF')).toBe(
      'passesp.example.orgdoes not match the sender’s domain',
    )
    expect(rowOf('DKIM')).toBe('failexample.com')
    expect(rowOf('DMARC')).toBe('fail')
    expect(screen.getByText('Written by your server')).toBeTruthy()
    expect(screen.getByText('Not proven')).toBeTruthy()
    expect(screen.getByText('Another server, or the sender')).toBeTruthy()
  })

  it('shows the way in UTC and the delay at each server', () => {
    paste(HEADERS)
    trust(SERVER)
    expect(screen.getAllByRole('row').map((row) => row.textContent)).toEqual([
      'Received byFromTime (UTC)Delay',
      'store.example.netNot given2026-10-29 10:00:072s',
      `${SERVER} (your server)[198.51.100.9] · 192.0.2.302026-10-29 10:00:052m 5s`,
      'forged.examplea2026-10-29 09:58:00',
    ])
  })

  it('forgets the trusted server when other headers have none like it', () => {
    paste(HEADERS)
    trust(SERVER)
    fireEvent.change(screen.getByLabelText('Message headers'), {
      target: {
        value: 'Received: from a by mx.example.org\nFrom: a@example.org',
      },
    })
    expect(rowOf('Results')).toMatch(/Choose your mail server/)
  })

  it('reads results that name no server', () => {
    paste('Authentication-Results: spf=pass smtp.mailfrom=a.example;dmarc=none')
    expect(screen.getByText('No server named')).toBeTruthy()
    expect(screen.getByText('spf=pass dmarc=none')).toBeTruthy()
  })

  it('keeps addresses and the subject out of what it shows', () => {
    paste(HEADERS)
    trust(SERVER)
    const shown = screen
      .getAllByRole('row')
      .concat(screen.getAllByRole('listitem'))
      .map((element) => element.textContent)
      .join()
    expect(shown).not.toMatch(/me@|someone@|private words/)
  })
})

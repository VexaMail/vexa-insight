import type { FakeFolder } from './FakeFolder'
import type { FakeMail } from './FakeMail'

/** An in-memory stand-in for ImapFlow and the server behind it. */
export class FakeImapServer {
  folders: Record<string, FakeFolder> = {}
  downloads: string[] = []
  moves: string[] = []
  markedRead: string[] = []
  connections = 0
  /** Awaited by every download, before it answers. */
  onDownload: () => Promise<void> = async () => Promise.resolve()

  reset(folders: Record<string, FakeFolder>): void {
    this.folders = folders
    this.downloads = []
    this.moves = []
    this.markedRead = []
    this.connections = 0
    this.onDownload = async () => Promise.resolve()
  }

  createClient() {
    let path = ''
    const folder = (): FakeFolder => this.folders[path] ?? { mails: [] }
    const mail = (uid: string): FakeMail | undefined =>
      folder().mails.find((m) => String(m.uid) === uid)
    return {
      usable: true,
      get mailbox() {
        return path === ''
          ? false
          : { path, uidValidity: folder().uidValidity ?? 1n }
      },
      connect: async () => {
        this.connections += 1
        return Promise.resolve()
      },
      logout: async () => Promise.resolve(),
      close: () => undefined,
      list: async () =>
        Promise.resolve(
          Object.entries(this.folders).map(([name, f]) => ({
            path: name,
            flags: new Set(f.flags),
            ...(f.specialUse ? { specialUse: f.specialUse } : {}),
          })),
        ),
      getMailboxLock: async (name: string) => {
        const { openError } = this.folders[name] ?? {}
        if (openError) throw openError
        path = name
        return Promise.resolve({ release: () => undefined })
      },
      search: async () =>
        Promise.resolve(
          folder().searchFails ? false : folder().mails.map((m) => m.uid),
        ),
      fetch: () => {
        const { fetchError, mails } = folder()
        if (fetchError) throw fetchError
        return mails.map((m) => ({
          uid: m.uid,
          flags: new Set(m.seen ? ['\\Seen'] : []),
          envelope: {
            messageId: m.messageId,
            subject: m.subject ?? 'Report Domain: example.com',
            date: new Date('2026-01-15T12:00:00Z'),
          },
          bodyStructure: {
            type: 'multipart/mixed',
            childNodes: Object.keys(m.parts).map((part) => ({
              type: 'application/zip',
              partId: part,
              size: m.sizes?.[part] ?? 500,
              parameters: { name: `example.com!example.org!1!${part}.zip` },
            })),
          },
        }))
      },
      downloadMany: async (uid: string, partIds: string[]) => {
        this.downloads.push(`${path}/${uid}`)
        await this.onDownload()
        const found = mail(uid)
        if (found?.downloadError) throw found.downloadError
        return Object.fromEntries(
          partIds.map((id) => [id, { content: found?.parts[id] ?? null }]),
        )
      },
      messageMove: async (uid: string, target: string) => {
        this.moves.push(`${path}/${uid} -> ${target}`)
        const source = folder()
        source.mails = source.mails.filter((m) => String(m.uid) !== uid)
        return Promise.resolve()
      },
      messageFlagsAdd: async (uid: string) => {
        this.markedRead.push(`${path}/${uid}`)
        const found = mail(uid)
        if (found) found.seen = true
        return Promise.resolve()
      },
    }
  }
}

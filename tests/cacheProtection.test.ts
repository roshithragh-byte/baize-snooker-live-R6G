import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { createApp } from '../server/index.js'
import { SnookerService } from '../server/snookerClient.js'

const originalFetch = globalThis.fetch
const originalHeader = process.env.SNOOKER_API_HEADER

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalHeader === undefined) {
    delete process.env.SNOOKER_API_HEADER
  } else {
    process.env.SNOOKER_API_HEADER = originalHeader
  }
})

async function withServer(
  service: SnookerService,
  fn: (baseUrl: string) => Promise<void>,
): Promise<void> {
  const app = createApp(service)
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address() as AddressInfo
  try {
    await fn(`http://127.0.0.1:${port}`)
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()))
    })
  }
}

function stubSnookerUpstream(): string[] {
  const upstreamQueries: string[] = []
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    if (!url.startsWith('https://api.snooker.org/')) {
      return originalFetch(input, init)
    }

    const query = new URL(url).search.slice(1)
    upstreamQueries.push(query)

    let body: unknown = []
    if (query === 't=20') {
      body = [{ CurrentSeason: 2026 }]
    } else if (query.startsWith('t=10')) {
      body = [{ ID: 1, FirstName: 'Ronnie', LastName: "O'Sullivan" }, { ID: 2, FirstName: 'Judd', LastName: 'Trump' }]
    } else if (query.startsWith('t=5') || query.startsWith('e=101&') === false && query === 'e=101') {
      body = [{ ID: 101, Name: 'Test Open', ShortName: 'Test Open', Season: 2026, Tour: 'main', Type: 'Ranking', StartDate: '2026-12-27', EndDate: '2026-12-30' }]
    } else if (query.startsWith('t=12')) {
      body = [{ Round: 15, RoundName: 'Final', Distance: 10 }]
    } else if (query.startsWith('t=17') || query.startsWith('t=14') || query.startsWith('t=15') || query === 'e=101&r=15&n=1') {
      body = [
        {
          EventID: 101,
          Round: 15,
          Number: 1,
          Player1ID: 1,
          Score1: 5,
          Player2ID: 2,
          Score2: 3,
          Status: 1,
          FrameScores: '68-24, 14-89(72)',
        },
      ]
    }

    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }) as typeof fetch

  return upstreamQueries
}

describe('T04 backend cache and operational route protections', () => {
  it('removes public POST /api/cache/clear', async () => {
    delete process.env.SNOOKER_API_HEADER
    await withServer(new SnookerService(), async (baseUrl) => {
      const res = await originalFetch(`${baseUrl}/api/cache/clear`, { method: 'POST' })
      assert.equal(res.status, 404)
    })
  })

  it('ignores ?force=1 on /api/live, /api/upcoming, and /api/results', async () => {
    process.env.SNOOKER_API_HEADER = 'test-stub-only'
    const queries = stubSnookerUpstream()

    await withServer(new SnookerService(), async (baseUrl) => {
      for (const [path, expectedUpstreamPrefix] of [
        ['/api/live?tour=main', 't=17&tr=main'],
        ['/api/upcoming?tour=main', 't=14&tr=main'],
        ['/api/results?tour=main&days=2', 't=15&ds=2&tr=main'],
      ] as const) {
        const first = await originalFetch(`${baseUrl}${path}`)
        assert.equal(first.status, 200)
        const firstJson = (await first.json()) as { meta: { cached: boolean } }
        assert.equal(firstJson.meta.cached, false)

        const forced = await originalFetch(`${baseUrl}${path}&force=1`)
        assert.equal(forced.status, 200)
        const forcedJson = (await forced.json()) as { meta: { cached: boolean } }
        assert.equal(forcedJson.meta.cached, true)

        const hits = queries.filter((q) => q === expectedUpstreamPrefix)
        assert.equal(hits.length, 1, `Expected 1 upstream fetch for ${expectedUpstreamPrefix}, got ${hits.length}`)
      }
    })
  })

  it('caches getMatch() responses for TTL.LIVE instead of forcing upstream fetch', async () => {
    process.env.SNOOKER_API_HEADER = 'test-stub-only'
    const queries = stubSnookerUpstream()

    await withServer(new SnookerService(), async (baseUrl) => {
      const first = await originalFetch(`${baseUrl}/api/match?e=101&r=15&n=1`)
      assert.equal(first.status, 200)
      const firstJson = (await first.json()) as { meta: { cached: boolean }; data: { key: string } }
      assert.equal(firstJson.meta.cached, false)
      assert.equal(firstJson.data.key, '101:15:1')

      const second = await originalFetch(`${baseUrl}/api/match?e=101&r=15&n=1`)
      assert.equal(second.status, 200)
      const secondJson = (await second.json()) as { meta: { cached: boolean }; data: { key: string } }
      assert.equal(secondJson.meta.cached, true)
      assert.equal(secondJson.data.key, '101:15:1')

      const matchHits = queries.filter((q) => q === 'e=101&r=15&n=1')
      assert.equal(matchHits.length, 1)
    })
  })

  it('preserves Demo Mode status and /api/demo/tick behavior', async () => {
    delete process.env.SNOOKER_API_HEADER
    await withServer(new SnookerService(), async (baseUrl) => {
      const statusRes = await originalFetch(`${baseUrl}/api/status`)
      assert.equal(statusRes.status, 200)
      const statusJson = (await statusRes.json()) as { mode: string; hasHeaderConfigured: boolean }
      assert.equal(statusJson.mode, 'demo')
      assert.equal(statusJson.hasHeaderConfigured, false)

      const tickRes = await originalFetch(`${baseUrl}/api/demo/tick`, { method: 'POST' })
      assert.equal(tickRes.status, 200)
      const tickJson = (await tickRes.json()) as { tick: number }
      assert.equal(typeof tickJson.tick, 'number')
    })
  })
})

import { afterEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import type { AddressInfo } from 'node:net'
import { fileURLToPath } from 'node:url'
import { createApp } from '../server/index.js'
import { SnookerService } from '../server/snookerClient.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const originalFetch = globalThis.fetch
const originalHeader = process.env.SNOOKER_API_HEADER
const originalVercel = process.env.VERCEL

afterEach(() => {
  globalThis.fetch = originalFetch
  if (originalHeader === undefined) {
    delete process.env.SNOOKER_API_HEADER
  } else {
    process.env.SNOOKER_API_HEADER = originalHeader
  }
  if (originalVercel === undefined) {
    delete process.env.VERCEL
  } else {
    process.env.VERCEL = originalVercel
  }
})

async function withExpressApp(
  app: ReturnType<typeof createApp>,
  fn: (baseUrl: string) => Promise<void>,
): Promise<void> {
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

describe('T07 Vercel serverless adapter and Demo Mode routing', () => {
  it('exports default Express app from api/index.ts without listening', async () => {
    delete process.env.SNOOKER_API_HEADER
    process.env.VERCEL = '1'
    const mod = await import('../api/index.js')
    assert.equal(typeof mod.default, 'function')

    await withExpressApp(mod.default, async (baseUrl) => {
      const res = await originalFetch(`${baseUrl}/api/health`)
      assert.equal(res.status, 200)
      const json = (await res.json()) as { ok: boolean; mode: string; demo: boolean; serverTime: string }
      assert.equal(json.ok, true)
      assert.equal(json.mode, 'demo')
      assert.equal(json.demo, true)
      assert.equal(typeof json.serverTime, 'string')
    })
  })

  it('serves Demo Mode API routes with zero upstream snooker.org requests and preserves T04 protections', async () => {
    delete process.env.SNOOKER_API_HEADER
    process.env.VERCEL = '1'

    const upstreamCalls: string[] = []
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      if (url.includes('snooker.org')) {
        upstreamCalls.push(url)
        throw new Error(`Unexpected live upstream call in Demo Mode: ${url}`)
      }
      return originalFetch(input, init)
    }) as typeof fetch

    const app = createApp(new SnookerService())
    await withExpressApp(app, async (baseUrl) => {
      const statusRes = await originalFetch(`${baseUrl}/api/status`)
      assert.equal(statusRes.status, 200)
      const statusJson = (await statusRes.json()) as { mode: string; hasHeaderConfigured: boolean }
      assert.equal(statusJson.mode, 'demo')
      assert.equal(statusJson.hasHeaderConfigured, false)

      for (const route of [
        '/api/live?tour=main',
        '/api/upcoming?tour=main',
        '/api/results?tour=main&days=2',
        '/api/events?tour=main',
        '/api/rankings?type=MoneyRankings',
        '/api/players/search?q=Ronnie',
      ]) {
        const res = await originalFetch(`${baseUrl}${route}`)
        assert.equal(res.status, 200, `Expected 200 for ${route}`)
        const payload = (await res.json()) as { data: unknown[]; meta: { mode: string } }
        assert.equal(payload.meta.mode, 'demo', `Expected demo mode for ${route}`)
        assert.ok(Array.isArray(payload.data), `Expected array data for ${route}`)
      }

      const clearRes = await originalFetch(`${baseUrl}/api/cache/clear`, { method: 'POST' })
      assert.equal(clearRes.status, 404)

      const missingApiRes = await originalFetch(`${baseUrl}/api/does-not-exist`)
      assert.equal(missingApiRes.status, 404)
    })

    assert.equal(upstreamCalls.length, 0)
  })

  it('configures vercel.json for Vite static output and /api/index rewrite without secrets', () => {
    const configPath = path.join(repoRoot, 'vercel.json')
    assert.ok(fs.existsSync(configPath), 'vercel.json must exist')
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      framework?: string
      outputDirectory?: string
      rewrites?: Array<{ source: string; destination: string }>
      env?: Record<string, unknown>
    }
    assert.equal(config.framework, 'vite')
    assert.equal(config.outputDirectory, 'dist')
    assert.equal(config.env, undefined)
    assert.ok(Array.isArray(config.rewrites))
    assert.deepEqual(config.rewrites[0], { source: '/api/(.*)', destination: '/api/index' })
    assert.ok(
      config.rewrites.some((r) => r.destination === '/index.html'),
      'SPA fallback rewrite to /index.html is required',
    )
  })
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, lstatSync } from 'node:fs'

test('client code is local-only and uses no runtime environment', () => {
  const html = readFileSync('index.html', 'utf8')
  assert.match(html, /connect-src 'self'/)
  assert.match(html, /form-action 'none'/)
  const config = readFileSync('vite.config.js', 'utf8')
  assert.match(config, /envDir: false/)
  assert.match(config, /publicDir: false/)
  assert.doesNotMatch(config, /\bproxy\s*:/)
  for (const path of ['index.html', ...readdirSync('src').map(n => 'src/' + n)]) {
    assert.ok(lstatSync(path).isFile(), path)
    const source = readFileSync(path, 'utf8')
    assert.doesNotMatch(source, /https?:\/\/|wss?:\/\/|\bfetch\s*\(|\b(XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\b|document\.cookie|import\.meta\.env|process\.env|v-html/i, path)
  }
})

test('dependency graph uses only integrity-pinned registry tarballs', () => {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
  for (const [key, value] of Object.entries(lock.packages)) {
    if (!key) continue
    const url = new URL(value.resolved)
    assert.equal(url.origin, 'https://registry.npmjs.org', key)
    assert.equal(url.username + url.password + url.search + url.hash, '', key)
    assert.match(value.integrity, /^sha512-/, key)
  }
})

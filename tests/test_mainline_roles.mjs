import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = await readFile(new URL('../src/mainlineRoles.js', import.meta.url), 'utf8')
const { buildMainlineRoleBuckets, buildMainlineRoleCards } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)

// Production review data can contain a null coreStocks field. It must not
// interrupt the dashboard render and prevent unrelated charts from mounting.
for (const value of [null, undefined, {}, [null, false]]) {
  assert.deepEqual(buildMainlineRoleCards(value), [])
}
const stocks = [
  { symbol: 'DEMO02', name: '中军', boardStrength: 2, turnoverRate: 20 },
  { symbol: 'DEMO01', name: '龙头', boardStrength: 4 },
  null,
  { symbol: 'DEMO03', name: '跟随', boardStrength: 1 },
]
const result = buildMainlineRoleBuckets(stocks)
assert.equal(result.leader.code, 'DEMO01')
assert.equal(result.pivot.code, 'DEMO02')
assert.deepEqual(result.followers.map(stock => stock.code), ['DEMO03'])
assert.equal(stocks.length, 4)
console.log('Mainline null-data regression passed')

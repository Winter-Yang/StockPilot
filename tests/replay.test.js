import test from 'node:test'
import assert from 'node:assert/strict'
import { sampleSessions } from '../src/sample.js'
import { review, charts, study, studies, validateSessions } from '../src/replay.js'
import { buildMainlineRoleCards } from '../src/mainlineRoles.js'

test('sample is deterministic and consistent across the dashboard', () => {
  const days = validateSessions(sampleSessions())
  assert.deepEqual(days, sampleSessions())
  for (let i = 1; i <= days.length; i++) {
    const frame = days.slice(0, i)
    const { view, breadth, postClose } = review(frame)
    const history = charts(frame)
    assert.equal(view.tradeDate, frame.at(-1).date)
    assert.equal(history.marketHistory.length, i)
    assert.equal(history.changeDistribution.reduce((n, row) => n + row.stockCount, 0), breadth.stockCount)
    assert.equal(view.sectors.reduce((n, row) => n + Number(row.count), 0), breadth.limitUpCount)
    assert.equal(postClose.ladder.reduce((n, row) => n + row.count, 0), breadth.limitUpCount)
    for (const { dragons } of view.sectors) assert.ok(!dragons[3].code || dragons[0].code !== dragons[3].code)
  }
})

test('a study selects before reading the following period and cannot see beyond the supplied range', () => {
  const [a, b, c] = sampleSessions()
  a.stocks.forEach((s, i) => { s.newHigh = i === 0 })
  b.stocks.forEach((s, i) => { s.newHigh = i === 1 })
  b.stocks[0].changePct = 2
  c.stocks[1].changePct = -6
  const run = days => study(days, studies.high.select)
  assert.equal(run([a]).average, null)
  assert.equal(run([a,b]).average, 2)
  assert.equal(run([a,b,c]).average, -2)
  assert.deepEqual(run([a,b,c]).results[0], run([a,b]).results[0])
})

test('missing observations remain missing and coverage is reported', () => {
  const [a, b] = sampleSessions()
  a.stocks.forEach((s, i) => { s.board = i < 2 ? 1 : 0 })
  b.stocks.shift()
  b.stocks[0].changePct = 4
  const result = study([a, b], studies.first.select)
  assert.equal(result.total, 2)
  assert.equal(result.matched, 1)
  assert.equal(result.average, 4)
  assert.equal(review([a,b]).view.sentimentRows[1].statValue, '未核对')
  b.stocks.shift()
  assert.equal(study([a, b], studies.first.select).average, null)
})

test('no limit attempts and no previous day do not produce a fake rate', () => {
  const [a] = sampleSessions()
  a.stocks.forEach(s => { s.board = 0; s.broken = false })
  const { view, breadth } = review([a])
  assert.equal(breadth.sealRate, null)
  assert.equal(view.sectors.length, 0)
  assert.ok(view.sentimentRows.every(r => r.statValue === '未核对'))
  assert.deepEqual(buildMainlineRoleCards(null), [])
})

test('reject duplicates, invalid dates, labels, impossible flags and missing numbers', () => {
  for (const corrupt of [
    d => d.reverse(), d => { d[1].date = d[0].date }, d => { d[0].date = '2025-02-30' },
    d => d[0].stocks.push(d[0].stocks[0]), d => { d[0].stocks[0].name = '<svg>' },
    d => { d[0].stocks[0].amountYi = null }, d => { d[0].netFlow = Infinity },
    d => { d[0].stocks[0].board = 1; d[0].stocks[0].broken = true }
  ]) {
    const days = sampleSessions()
    corrupt(days)
    assert.throws(() => validateSessions(days))
  }
  for (const val of [null, [], {}, [null]]) assert.throws(() => validateSessions(val))
})

test('leader order uses supplied changePct before turnover for tied board counts', () => {
  const [day] = sampleSessions()
  day.stocks = day.stocks.slice(0, 2).map((s, i) => ({
    ...s, board: 1, changePct: i ? 20 : 10, turnoverRate: i ? 3 : 12,
    broken: false, limitDown: false, changePercent: i ? -20 : 40
  }))
  const [row] = review(validateSessions([day])).view.sectors
  assert.equal(row.dragons[0].code, day.stocks[1].code)
  assert.equal(row.dragons[3].code, day.stocks[0].code)
})

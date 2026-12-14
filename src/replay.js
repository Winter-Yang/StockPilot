import { buildMainlineRoleBuckets } from './mainlineRoles.js'
import { buildReviewFirstScreen } from './reviewTierTables.js'

const number = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi
const label = s => typeof s === 'string' && /^[\p{L}\p{N} ._&+-]{1,24}$/u.test(s) && s === s.trim()
const mean = values => values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : null
const sum = (rows, key) => rows.reduce((total, r) => total + r[key], 0)

export function validateSessions(days) {
  if (!Array.isArray(days) || !days.length || days.length > 250) throw Error('需要 1 至 250 期记录')
  let lastDate = ''
  for (const day of days) {
    if (!day || typeof day.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day.date) ||
        !Number.isFinite(Date.parse(day.date)) || new Date(day.date).toISOString().slice(0, 10) !== day.date ||
        day.date <= lastDate) throw Error('日期无效、重复或未按时间升序排列')
    lastDate = day.date
    if (!number(day.indexPct, -100, 1000) || !number(day.netFlow, -1e8, 1e8) ||
        !Array.isArray(day.stocks) || !day.stocks.length || day.stocks.length > 8000) {
      throw Error(lastDate + ' 指数、资金或样本列表无效')
    }
    const seen = new Set()
    for (const s of day.stocks) {
      if (!s || typeof s.code !== 'string' || !/^[A-Z0-9._-]{1,20}$/.test(s.code) ||
          seen.has(s.code) || !label(s.name) || !label(s.sector) ||
          !['broken', 'limitDown', 'newHigh'].every(k => typeof s[k] === 'boolean') ||
          !number(s.changePct, -100, 1000) || !number(s.amountYi, 0, 1e8) ||
          !number(s.turnoverRate, 0, 1000) || !Number.isInteger(s.board) || !number(s.board, 0, 250) ||
          (s.board && (s.broken || s.limitDown || s.changePct <= 0)) || (s.limitDown && s.changePct >= 0)) {
        throw Error(lastDate + ' 第 ' + (seen.size + 1) + ' 行标的字段冲突、缺失或代码重复')
      }
      seen.add(s.code)
    }
  }
  return days
}

function group(rows, key) {
  const groups = new Map()
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key], [])
    groups.get(row[key]).push(row)
  }
  return [...groups]
}

const leaders = rows => group(rows.filter(s => s.board), 'sector')
  .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'zh'))

// Return coverage separately. Missing later observations never become zero returns.
function compare(selected, next) {
  const changes = new Map(next.map(s => [s.code, s.changePct]))
  const matched = selected.filter(s => changes.has(s.code)).map(s => changes.get(s.code))
  return { total: selected.length, matched: matched.length, average: mean(matched) }
}

export const studies = {
  first: { name: '首板', select: s => s.board === 1 },
  relay: { name: '连板', select: s => s.board > 1 },
  high: { name: '百日新高', select: s => s.newHigh },
  broken: { name: '炸板', select: s => s.broken }
}

export function study(days, select) {
  const results = days.slice(1).map((next, i) => {
    const day = days[i]
    const sample = compare(day.stocks.filter(select), next.stocks)
    const baseline = compare(day.stocks, next.stocks)
    return { date: day.date, next: next.date, ...sample, baseline: baseline.average }
  })
  const valid = results.filter(r => r.matched)
  return {
    results,
    periods: valid.length,
    average: mean(valid.map(r => r.average)),
    baseline: mean(valid.map(r => r.baseline)),
    total: sum(results, 'total'),
    matched: sum(results, 'matched')
  }
}

export function review(days) {
  const { date: tradeDate, stocks } = days.at(-1)
  const previous = days.at(-2)?.stocks || []
  const winners = stocks.filter(s => s.board)
  const failed = stocks.filter(s => s.broken).length
  const attempted = winners.length + failed
  const breadth = {
    stockCount: stocks.length,
    upCount: stocks.filter(s => s.changePct > 0).length,
    downCount: stocks.filter(s => s.changePct < 0).length,
    limitUpCount: winners.length,
    limitDownCount: stocks.filter(s => s.limitDown).length,
    openBoardCount: failed,
    sealRate: attempted ? 100 * winners.length / attempted : null,
    totalAmountYi: sum(stocks, 'amountYi')
  }
  const groups = leaders(stocks)
  const mainlines = groups.map(([name, rows]) => ({ name, limitUpCount: rows.length }))
  const mainlineAnalysis = groups.map(([theme, rows]) => {
    const { all, pivot } = buildMainlineRoleBuckets(rows.map(s => ({
      symbol: s.code, name: s.name, boardStrength: s.board,
      changePercent: s.changePct, turnoverRate: s.turnoverRate
    })))
    return { theme, leaderRows: all.map((s, i) => ({
      name: s.name, tsCode: s.code,
      roleLabels: [i < 3 && '领涨龙头' + (i + 1), s === pivot && '中军'].filter(Boolean)
    })) }
  })
  const ladder = group(winners, 'board').map(([height, rows]) => ({
    height, count: rows.length,
    stocks: [...rows].sort((a, b) => b.turnoverRate - a.turnoverRate)
      .map(s => ({ name: s.name, tsCode: s.code }))
  }))
  const premium = fn => {
    const { total, matched, average } = compare(previous.filter(fn), stocks)
    return matched && matched === total ? average : null
  }
  const metrics = {
    failedSealRatePct: attempted ? 100 * failed / attempted : null,
    yesterdayLimitUpClosePremiumPct: premium(s => s.board > 0),
    yesterdayContinuousClosePremiumPct: premium(studies.relay.select),
    yesterdayBrokenClosePremiumPct: premium(studies.broken.select)
  }
  const coverage = {
    limitUpDecisionEligible: metrics.yesterdayLimitUpClosePremiumPct !== null,
    continuousDecisionEligible: metrics.yesterdayContinuousClosePremiumPct !== null,
    brokenDecisionEligible: metrics.yesterdayBrokenClosePremiumPct !== null
  }
  const postClose = { tradeDate, mainlines, mainlineAnalysis, ladder, market: { breadth } }
  const view = buildReviewFirstScreen({ tradeDate, postClose, marketEffects: { tradeDate, metrics, coverage } })
  return { view, breadth, postClose }
}

export function charts(days) {
  const buckets = [
    ['down_big', '≤−5%', x => x <= -5], ['down_small', '−5~0', x => x > -5 && x < 0],
    ['flat', '平盘', x => x === 0], ['up_small', '0~5', x => x > 0 && x < 5],
    ['up_big', '≥5%', x => x >= 5]
  ]
  return {
    capitalFlow: { dataDate: days.at(-1).date },
    marketIndexFlow: days.map(({ date, indexPct, netFlow }) => ({ date, indexPct, netFlow })),
    marketBreadth: days.map(day => ({ date: day.date, totalAmount: sum(day.stocks, 'amountYi') * 1e5 })),
    marketHistory: days.map(day => ({
      date: day.date, high100: day.stocks.filter(s => s.newHigh).length, leaderPlate: leaders(day.stocks)[0]?.[0]
    })),
    changeDistribution: buckets.map(([bucketKey, bucketLabel, test]) => ({
      bucketKey, bucketLabel, stockCount: days.at(-1).stocks.filter(s => test(s.changePct)).length
    }))
  }
}

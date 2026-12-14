const toNumber = (value) => {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : 0
}

const toText = (value, fallback = '--') => {
  const text = String(value || '').trim()
  return text || fallback
}

const getBoardStrength = (stock = {}) =>
  toNumber(stock.boardStrength ?? stock.limitUpDays ?? stock.limit_up_days)

const getChangePercent = (stock = {}) =>
  toNumber(stock.changePercent ?? stock.change_percent)

const getTurnoverRate = (stock = {}) =>
  toNumber(stock.turnoverRate ?? stock.turnover_ratio)

const getStockName = (stock = {}) =>
  toText(stock.name ?? stock.stockName ?? stock.stock_name ?? stock.stock_chi_name)

const getStockCode = (stock = {}) =>
  toText(stock.symbol ?? stock.stockCode ?? stock.stock_code ?? stock.tsCode ?? stock.ts_code)

const normalizeStock = (stock = {}) => ({
  id: getStockCode(stock),
  name: getStockName(stock),
  code: getStockCode(stock),
  boardStrength: getBoardStrength(stock),
  changePercent: getChangePercent(stock),
  turnoverRate: getTurnoverRate(stock),
  reason: toText(stock.reason ?? stock.stockReason, ''),
})

const byStrength = (a, b) =>
  b.boardStrength - a.boardStrength ||
  b.changePercent - a.changePercent ||
  b.turnoverRate - a.turnoverRate ||
  a.code.localeCompare(b.code)

const byPivot = (a, b) =>
  b.turnoverRate - a.turnoverRate ||
  b.boardStrength - a.boardStrength ||
  b.changePercent - a.changePercent ||
  a.code.localeCompare(b.code)

export const buildMainlineRoleBuckets = (stocks = []) => {
  const normalized = (Array.isArray(stocks) ? stocks : [])
    .filter((stock) => stock && typeof stock === 'object')
    .map(normalizeStock)
    .filter((item) => item.code && item.name !== '--')
    .sort(byStrength)

  if (!normalized.length) {
    return {
      leader: null,
      pivot: null,
      followers: [],
      all: [],
    }
  }

  const leader = normalized[0]
  const rest = normalized.slice(1)
  const pivot = rest.length ? [...rest].sort(byPivot)[0] : null
  const followers = rest.filter((item) => item.code !== pivot?.code).slice(0, 3)

  return {
    leader,
    pivot,
    followers,
    all: normalized,
  }
}

export const buildMainlineRoleCards = (stocks = []) => {
  const buckets = buildMainlineRoleBuckets(stocks)
  const cards = []

  if (buckets.leader) {
    cards.push({
      key: `leader-${buckets.leader.code}`,
      label: '龙头',
      tone: 'leader',
      stock: buckets.leader,
    })
  }

  if (buckets.pivot) {
    cards.push({
      key: `pivot-${buckets.pivot.code}`,
      label: '中军',
      tone: 'pivot',
      stock: buckets.pivot,
    })
  }

  buckets.followers.forEach((item, index) => {
    cards.push({
      key: `follower-${item.code}-${index}`,
      label: index === 0 ? '跟风' : '补涨',
      tone: 'follower',
      stock: item,
    })
  })

  return cards
}

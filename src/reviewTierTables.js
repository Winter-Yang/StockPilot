// 复盘中心首屏两张表的数据口径。只读已有快照，不写库，不编造名单。
// 板块与龙一至龙三、中军：盘后总结 mainlineAnalysis.leaderRows 的角色标签，
// 并与同日题材主线 themes.leaders 对照。复盘中心 mainlines（板块热度焦点）不作为梯队来源。
// 连板高度：盘后总结 ladder，与题材主线 market.ladderDetail 对照。
// 右侧短统计：复盘中心 marketEffects.metrics。没有对应字段时写「未核对」。

export const UNCHECKED = '未核对'

const DRAGON_ROLES = ['领涨龙头1', '领涨龙头2', '领涨龙头3', '中军']
const TIER_DIGITS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
const STAT_LABELS = ['今日涨停破板率', '昨日涨停今表现', '昨日连板今表现', '昨日破板今表现']

function text(value) {
  return String(value ?? '').trim()
}

function finite(value) {
  if (value == null || value === '') return null
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : null
}

function sameDate(left, right) {
  const a = text(left)
  const b = text(right)
  return !a || !b || a === b
}

function notesOf(payload) {
  const notes = payload?.dataQuality?.notes
  return Array.isArray(notes) ? notes.map((item) => text(item)).filter(Boolean) : []
}

function snapshotUnusable(payload) {
  return notesOf(payload).some((note) => note.includes('失真') || note.includes('不可用'))
}

function datedPayload(payload, tradeDate, label, unchecked) {
  if (!payload || typeof payload !== 'object') {
    unchecked.push({ item: label, reason: '快照缺失' })
    return null
  }
  if (snapshotUnusable(payload)) {
    unchecked.push({ item: label, reason: '快照自报失真或不可用，不用作梯队' })
    return null
  }
  const date = text(payload.tradeDate)
  if (tradeDate && date && date !== tradeDate) {
    unchecked.push({ item: label, reason: `快照日期 ${date} 与页面交易日 ${tradeDate} 不一致` })
    return null
  }
  return payload
}

function roleRow(rows, label) {
  return (Array.isArray(rows) ? rows : []).find((item) => (item?.roleLabels || []).includes(label)) || null
}

function exchangeNote(stock) {
  const code = text(stock?.tsCode || stock?.symbol).toUpperCase()
  return code.endsWith('.BJ') ? '北交所' : ''
}

function nameCell(name, extra = {}) {
  const value = text(name)
  if (!value) return { name: '', note: '', code: '', unchecked: false }
  if (value === UNCHECKED) return { name: UNCHECKED, note: '', code: '', unchecked: true }
  return {
    name: value,
    note: text(extra.note),
    code: text(extra.code),
    unchecked: false
  }
}

function emptyCell() {
  return nameCell('')
}

function tierLabel(height) {
  const numeric = Number(height)
  if (numeric >= 1 && numeric <= 10) return `${TIER_DIGITS[numeric]}板核心`
  return `${numeric}板核心`
}

function ladderLevels(payload) {
  if (Array.isArray(payload?.ladder)) return payload.ladder
  const detail = payload?.market?.ladderDetail
  return Array.isArray(detail) ? detail : []
}

function levelNames(level) {
  return (Array.isArray(level?.stocks) ? level.stocks : [])
    .map((stock) => ({
      name: text(stock?.name),
      note: exchangeNote(stock),
      code: text(stock?.tsCode || stock?.symbol)
    }))
    .filter((stock) => stock.name)
}

function indexLevels(payload) {
  const map = new Map()
  for (const level of ladderLevels(payload)) {
    const height = finite(level?.height)
    if (height == null || height <= 0) continue
    const stocks = levelNames(level)
    if (!stocks.length) continue
    map.set(height, {
      height,
      count: finite(level?.count) ?? stocks.length,
      stocks
    })
  }
  return map
}

function countText(value) {
  const numeric = finite(value)
  if (numeric == null) return UNCHECKED
  return String(Math.round(numeric))
}

function percentText(value, signed) {
  const numeric = finite(value)
  if (numeric == null) return UNCHECKED
  const body = `${Math.abs(numeric).toFixed(2)}%`
  if (!signed) return body
  if (numeric > 0) return `+${body}`
  if (numeric < 0) return `-${body}`
  return body
}

function breadthOf(payload) {
  const breadth = payload?.market?.breadth
  return breadth && typeof breadth === 'object' ? breadth : null
}

function breadthAlive(breadth) {
  if (!breadth) return false
  const stock = finite(breadth.stockCount)
  const up = finite(breadth.upCount)
  const down = finite(breadth.downCount)
  return !((stock == null || stock === 0) && (up == null || up === 0) && (down == null || down === 0))
}

function agreeCount(left, right) {
  const a = finite(left)
  const b = finite(right)
  if (a == null && b == null) return { value: null, mismatch: false }
  if (a == null || b == null) return { value: a ?? b, mismatch: false }
  if (Math.round(a) !== Math.round(b)) return { value: null, mismatch: true }
  return { value: a, mismatch: false }
}

function agreeClose(left, right, tolerance) {
  const a = finite(left)
  const b = finite(right)
  if (a == null && b == null) return { value: null, mismatch: false }
  if (a == null || b == null) return { value: a ?? b, mismatch: false }
  if (Math.abs(a - b) > tolerance) return { value: null, mismatch: true }
  return { value: b, mismatch: false }
}

function amountYi(breadth) {
  const direct = finite(breadth?.totalAmountYi)
  if (direct != null) return direct
  const raw = finite(breadth?.totalAmount)
  return raw == null ? null : raw / 1e5
}

function sectorSourceRows(post, theme) {
  const fromPost = (Array.isArray(post?.mainlines) ? post.mainlines : [])
    .map((item) => ({
      name: text(item?.name),
      count: finite(item?.limitUpCount)
    }))
    .filter((item) => item.name && item.count != null && item.count > 0)
  if (fromPost.length) return fromPost
  return (Array.isArray(theme?.themes) ? theme.themes : [])
    .map((item) => ({
      name: text(item?.name),
      count: finite(item?.limitUpCount)
    }))
    .filter((item) => item.name && item.count != null && item.count > 0)
    .slice(0, 6)
}

function analysisByTheme(post) {
  const map = new Map()
  for (const item of post?.mainlineAnalysis || []) {
    const name = text(item?.theme)
    if (name) map.set(name, item)
  }
  return map
}

function themeByName(theme) {
  const map = new Map()
  for (const item of theme?.themes || []) {
    const name = text(item?.name)
    if (name) map.set(name, item)
  }
  return map
}

function dragonCells(analysis, themeRow, bothSources, unchecked, sectorName) {
  const rows = analysis?.leaderRows
  const themeLeaders = (Array.isArray(themeRow?.leaders) ? themeRow.leaders : []).map((item) => text(item?.name)).filter(Boolean)
  return DRAGON_ROLES.map((role, index) => {
    const row = roleRow(rows, role)
    const labeled = text(row?.name)
    if (!analysis) {
      unchecked.push({ item: `${sectorName} ${role}`, reason: '盘后总结没有该板块的角色标签，不能把未标注名单写成龙一至龙三或中军' })
      return nameCell(UNCHECKED)
    }
    if (!labeled) return emptyCell()
    const leaderIndex = index < 3 ? index : themeLeaders.indexOf(labeled)
    if (bothSources && themeRow && (leaderIndex < 0 || themeLeaders[leaderIndex] !== labeled)) {
      unchecked.push({
        item: `${sectorName} ${role}`,
        reason: `盘后角色「${labeled}」与题材主线的角色名单不一致`
      })
      return nameCell(UNCHECKED)
    }
    return nameCell(labeled, { code: row?.tsCode })
  })
}

function buildSectors(post, theme, unchecked) {
  const themes = themeByName(theme)
  const analyses = analysisByTheme(post)
  const both = Boolean(post && theme)
  const rows = []
  for (const source of sectorSourceRows(post, theme)) {
    const themeRow = themes.get(source.name)
    const analysis = analyses.get(source.name)
    let count = countText(source.count)
    if (both && themeRow) {
      const agreed = agreeCount(source.count, themeRow.limitUpCount)
      if (agreed.mismatch) {
        count = UNCHECKED
        unchecked.push({ item: `${source.name} 涨停数量`, reason: '盘后总结与题材主线的涨停数量不一致' })
      }
    } else if (both && !themeRow) {
      count = UNCHECKED
      unchecked.push({ item: `${source.name} 涨停数量`, reason: '题材主线快照没有这个板块，和盘后总结对不上' })
    }
    const analysisCount = finite(analysis?.limitUpCount)
    if (analysis && analysisCount != null && finite(source.count) != null && Math.round(analysisCount) !== Math.round(source.count)) {
      count = UNCHECKED
      unchecked.push({ item: `${source.name} 涨停数量`, reason: '同一份盘后总结里主线家数与梯队分析家数不一致' })
    }
    const dragons = count === UNCHECKED
      ? DRAGON_ROLES.map(() => {
        unchecked.push({ item: `${source.name} 龙头`, reason: '涨停数量未核对，龙头名字一并不采用' })
        return nameCell(UNCHECKED)
      })
      : dragonCells(post ? analysis : null, themeRow, both, unchecked, source.name)
    rows.push({ name: source.name, count, dragons })
  }
  if (!rows.length) {
    unchecked.push({ item: '板块涨停板复盘', reason: '没有可用的板块涨停快照，或快照里的板块涨停数量都是 0' })
  }
  return rows
}

function buildSentimentRows(post, theme, effects, unchecked) {
  const postLevels = post ? indexLevels(post) : new Map()
  const themeLevels = theme ? indexLevels(theme) : new Map()
  const heights = [...new Set([...postLevels.keys(), ...themeLevels.keys()])].sort((a, b) => b - a)
  const tiers = []
  for (const height of heights) {
    const left = postLevels.get(height)
    const right = themeLevels.get(height)
    if (post && theme && (!left || !right)) {
      unchecked.push({ item: tierLabel(height), reason: '盘后梯队与题材主线只有一边有这个连板高度' })
      tiers.push({
        label: tierLabel(height),
        cells: [nameCell(UNCHECKED), emptyCell(), emptyCell()],
        extra: 0
      })
      continue
    }
    if (post && theme && left && right) {
      const sameCount = Math.round(left.count) === Math.round(right.count)
      const sameNames = left.stocks.slice(0, 3).map((item) => item.name).join('|') === right.stocks.slice(0, 3).map((item) => item.name).join('|')
      if (!sameCount || !sameNames) {
        unchecked.push({ item: tierLabel(height), reason: '盘后梯队与题材主线在这一高度的家数或前三名不一致' })
        tiers.push({
          label: tierLabel(height),
          cells: [nameCell(UNCHECKED), emptyCell(), emptyCell()],
          extra: 0
        })
        continue
      }
    }
    const chosen = left || right
    if (!chosen) continue
    const visible = chosen.stocks.slice(0, 3).map((stock) => nameCell(stock.name, stock))
    while (visible.length < 3) visible.push(emptyCell())
    tiers.push({
      label: tierLabel(height),
      cells: visible,
      extra: Math.max(0, chosen.stocks.length - 3)
    })
  }
  if (!tiers.length) {
    unchecked.push({ item: '市场情绪梯队', reason: '盘后总结和题材主线都没有连板高度明细' })
    tiers.push({
      label: UNCHECKED,
      cells: [nameCell(UNCHECKED), emptyCell(), emptyCell()],
      extra: 0
    })
  }

  const metrics = effects?.metrics && typeof effects.metrics === 'object' ? effects.metrics : {}
  const coverage = effects?.coverage && typeof effects.coverage === 'object' ? effects.coverage : {}
  const effectsOk = Boolean(effects) && effects.dataStatus !== 'unavailable'
  const breakRate = effectsOk ? percentText(metrics.failedSealRatePct, false) : UNCHECKED
  const yesterdayLimit = effectsOk && coverage.limitUpDecisionEligible === true
    ? percentText(metrics.yesterdayLimitUpClosePremiumPct, true)
    : UNCHECKED
  const yesterdayContinuous = effectsOk && coverage.continuousDecisionEligible === true
    ? percentText(metrics.yesterdayContinuousClosePremiumPct, true)
    : UNCHECKED
  if (breakRate === UNCHECKED) unchecked.push({ item: '今日涨停破板率', reason: 'marketEffects.metrics.failedSealRatePct 缺失或效应数据不可用' })
  if (yesterdayLimit === UNCHECKED) unchecked.push({ item: '昨日涨停今表现', reason: '昨日涨停样本未达到可展示条件，或收盘溢价缺失' })
  if (yesterdayContinuous === UNCHECKED) unchecked.push({ item: '昨日连板今表现', reason: '昨日连板样本未达到可展示条件，或收盘溢价缺失' })
  const yesterdayBroken = effectsOk && coverage.brokenDecisionEligible === true
    ? percentText(metrics.yesterdayBrokenClosePremiumPct, true)
    : UNCHECKED
  if (yesterdayBroken === UNCHECKED) unchecked.push({ item: '昨日破板今表现', reason: '缺少上一期炸板样本或后续涨跌数据' })
  const stats = [
    { label: STAT_LABELS[0], value: breakRate },
    { label: STAT_LABELS[1], value: yesterdayLimit },
    { label: STAT_LABELS[2], value: yesterdayContinuous },
    { label: STAT_LABELS[3], value: yesterdayBroken }
  ]
  const tag = text(effects?.drawdownTag || effects?.compactTag)
  if (tag) stats.push({ label: tag, value: '' })

  const count = Math.max(tiers.length, stats.length)
  const rows = []
  for (let index = 0; index < count; index += 1) {
    const tier = tiers[index] || { label: '', cells: [emptyCell(), emptyCell(), emptyCell()], extra: 0 }
    const stat = stats[index] || { label: '', value: '' }
    rows.push({ ...tier, statLabel: stat.label, statValue: stat.value })
  }
  return rows
}

function buildNumbers(post, reviewBreadth, reviewEmotion, tradeDate, unchecked) {
  const postBreadth = breadthAlive(breadthOf(post)) ? breadthOf(post) : null
  const reviewDate = text(reviewBreadth?.date || reviewBreadth?.tradeDate)
  const reviewOk = breadthAlive(reviewBreadth) && sameDate(tradeDate, reviewDate)
  const review = reviewOk ? reviewBreadth : null
  if (reviewBreadth && !reviewOk && text(reviewDate) && tradeDate && reviewDate !== tradeDate) {
    unchecked.push({ item: '复盘中心广度', reason: `广度日期 ${reviewDate} 与页面交易日不一致，不参与首屏数字` })
  }

  const pick = (label, postValue, reviewValue, kind) => {
    if (!postBreadth && !review) {
      unchecked.push({ item: label, reason: '盘后广度与复盘中心广度都不可用' })
      return UNCHECKED
    }
    if (kind === 'count') {
      const agreed = agreeCount(postBreadth ? postValue : null, review ? reviewValue : null)
      if (agreed.mismatch) {
        unchecked.push({ item: label, reason: '盘后总结与复盘中心广度的这个数字不一致' })
        return UNCHECKED
      }
      return countText(agreed.value)
    }
    if (kind === 'seal') {
      const agreed = agreeClose(postBreadth ? postValue : null, review ? reviewValue : null, 0.2)
      if (agreed.mismatch) {
        unchecked.push({ item: label, reason: '盘后封板率与复盘中心封板率不一致' })
        return UNCHECKED
      }
      return percentText(agreed.value, false).replace('%', '') === UNCHECKED ? UNCHECKED : percentText(agreed.value, false)
    }
    const agreed = agreeCount(postBreadth ? amountYi(postBreadth) : null, review ? amountYi(review) : null)
    if (agreed.mismatch) {
      unchecked.push({ item: label, reason: '盘后成交额与复盘中心成交额不一致' })
      return UNCHECKED
    }
    return agreed.value == null ? UNCHECKED : countText(agreed.value)
  }

  let emotion = UNCHECKED
  const postEmotion = finite(postBreadth?.emotionScore)
  const stageEmotion = finite(reviewEmotion)
  // 盘后广度情绪分和复盘中心阶段分不是同一套公式，只取与两张表同一份盘后快照的分数。
  const chosenEmotion = postEmotion != null ? postEmotion : stageEmotion
  if (chosenEmotion == null) {
    unchecked.push({ item: '情绪', reason: '盘后广度与复盘中心都没有情绪分' })
  } else {
    emotion = Number.isInteger(chosenEmotion) ? String(chosenEmotion) : String(Math.round(chosenEmotion * 100) / 100)
  }

  return [
    { key: 'emotion', label: '情绪', value: emotion },
    { key: 'up', label: '上涨', value: pick('上涨', postBreadth?.upCount, review?.upCount, 'count'), tone: 'rise' },
    { key: 'down', label: '下跌', value: pick('下跌', postBreadth?.downCount, review?.downCount, 'count'), tone: 'fall' },
    { key: 'limitUp', label: '涨停', value: pick('涨停', postBreadth?.limitUpCount, review?.limitUpCount, 'count'), tone: 'rise' },
    { key: 'limitDown', label: '跌停', value: pick('跌停', postBreadth?.limitDownCount, review?.limitDownCount, 'count'), tone: 'fall' },
    { key: 'open', label: '炸板', value: pick('炸板', postBreadth?.openBoardCount, review?.openBoardCount, 'count') },
    { key: 'seal', label: '封板率', value: pick('封板率', postBreadth?.sealRate, review?.sealRate, 'seal') },
    { key: 'amount', label: '成交', value: pick('成交', null, null, 'amount'), unit: '亿' }
  ]
}

export function buildReviewFirstScreen(input = {}) {
  const unchecked = []
  const tradeDate = text(input.tradeDate)
  const post = datedPayload(input.postClose, tradeDate, '盘后总结', unchecked)
  const theme = datedPayload(input.themeMainline, tradeDate, '题材主线', unchecked)
  let effects = input.marketEffects && typeof input.marketEffects === 'object' ? input.marketEffects : null
  if (!effects) {
    unchecked.push({ item: '赚钱亏钱效应', reason: 'marketEffects 缺失' })
  } else if (!sameDate(tradeDate, effects.tradeDate)) {
    unchecked.push({ item: '赚钱亏钱效应', reason: '效应日期与页面交易日不一致' })
    effects = null
  }

  const displayDate = text(post?.tradeDate || theme?.tradeDate || tradeDate)
  return {
    tradeDate: displayDate,
    numbers: buildNumbers(post, input.reviewBreadth, input.reviewEmotion, tradeDate || displayDate, unchecked),
    sectors: buildSectors(post, theme, unchecked),
    sentimentRows: buildSentimentRows(post, theme, effects, unchecked),
    unchecked
  }
}

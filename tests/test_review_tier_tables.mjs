import assert from 'node:assert/strict'
import { buildReviewFirstScreen, UNCHECKED } from '../src/reviewTierTables.js'

// FIXTURE：虚构板块和股票，只验证表格结构和「未核对」。不是生产名单，也不是用户截图。
const tradeDate = '2026-01-02'

function postClose(overrides = {}) {
  return {
    tradeDate,
    market: {
      breadth: {
        stockCount: 100,
        upCount: 60,
        downCount: 30,
        limitUpCount: 8,
        limitDownCount: 1,
        openBoardCount: 2,
        sealRate: 80,
        emotionScore: 55.5,
        totalAmountYi: 9000
      }
    },
    mainlines: [
      { name: '甲板块', limitUpCount: 4 },
      { name: '空板块', limitUpCount: 0 }
    ],
    mainlineAnalysis: [
      {
        theme: '甲板块',
        limitUpCount: 4,
        leaderRows: [
          { name: '测试甲', tsCode: 'DEMO01', roleLabels: ['领涨龙头1', '连板龙头'] },
          { name: '测试乙', tsCode: 'DEMO02', roleLabels: ['领涨龙头2'] }
        ]
      }
    ],
    ladder: [
      {
        height: 2,
        count: 1,
        stocks: [{ name: '测试甲', tsCode: 'DEMO01' }]
      }
    ],
    ...overrides
  }
}

function theme(overrides = {}) {
  return {
    tradeDate,
    themes: [
      {
        name: '甲板块',
        limitUpCount: 4,
        leaders: [{ name: '测试甲' }, { name: '测试乙' }]
      }
    ],
    market: {
      ladderDetail: [
        {
          height: 2,
          count: 1,
          stocks: [{ name: '测试甲', tsCode: 'DEMO01' }]
        }
      ]
    },
    ...overrides
  }
}

function effects(overrides = {}) {
  return {
    tradeDate,
    dataStatus: 'ok',
    metrics: {
      failedSealRatePct: 12.5,
      yesterdayLimitUpClosePremiumPct: 1.2,
      yesterdayContinuousClosePremiumPct: -0.4
    },
    coverage: {
      limitUpDecisionEligible: true,
      continuousDecisionEligible: true
    },
    ...overrides
  }
}

const matched = buildReviewFirstScreen({
  tradeDate,
  postClose: postClose(),
  themeMainline: theme(),
  marketEffects: effects(),
  reviewBreadth: { date: tradeDate, stockCount: 100, upCount: 60, downCount: 30, limitUpCount: 8, limitDownCount: 1, openBoardCount: 2, sealRate: 80.05, totalAmount: 900000000 },
  reviewEmotion: 90
})

assert.equal(matched.sectors.length, 1)
assert.equal(matched.sectors[0].name, '甲板块')
assert.equal(matched.sectors[0].count, '4')
assert.equal(matched.sectors[0].dragons[0].name, '测试甲')
assert.equal(matched.sectors[0].dragons[1].name, '测试乙')
assert.equal(matched.sectors[0].dragons[2].name, '')
assert.equal(matched.sectors[0].dragons[3].name, '测试甲')
assert.equal(matched.sentimentRows[0].label, '二板核心')
assert.equal(matched.sentimentRows[0].cells[0].name, '测试甲')
assert.equal(matched.sentimentRows.some((row) => row.label === '一板核心'), false)
assert.equal(matched.sentimentRows.some((row) => row.label === '反包走势'), false)
assert.equal(matched.sentimentRows[0].statLabel, '今日涨停破板率')
assert.equal(matched.sentimentRows[0].statValue, '12.50%')
assert.equal(matched.sentimentRows[1].statValue, '+1.20%')
assert.equal(matched.sentimentRows[2].statValue, '-0.40%')
assert.equal(matched.sentimentRows[3].statLabel, '昨日破板今表现')
assert.equal(matched.sentimentRows[3].statValue, UNCHECKED)
assert.equal(matched.numbers.find((item) => item.key === 'emotion').value, '55.5')
assert.equal(matched.numbers.find((item) => item.key === 'limitDown').value, '1')


const mismatched = buildReviewFirstScreen({
  tradeDate,
  postClose: postClose(),
  themeMainline: theme({
    themes: [{ name: '甲板块', limitUpCount: 9, leaders: [{ name: '测试丙' }, { name: '测试乙' }] }]
  }),
  marketEffects: effects({ dataStatus: 'unavailable' }),
  reviewBreadth: { date: tradeDate, stockCount: 100, upCount: 60, downCount: 30, limitUpCount: 8, limitDownCount: 0, openBoardCount: 2, sealRate: 80, totalAmount: 900000000 }
})
assert.equal(mismatched.sectors[0].count, UNCHECKED)
assert.ok(mismatched.sectors[0].dragons.every((cell) => cell.name === UNCHECKED))
assert.equal(mismatched.sentimentRows[0].statValue, UNCHECKED)
assert.equal(mismatched.numbers.find((item) => item.key === 'limitDown').value, UNCHECKED)
assert.ok(mismatched.unchecked.some((item) => item.item === '昨日破板今表现'))

const unusable = buildReviewFirstScreen({
  tradeDate: '2026-12-04',
  postClose: {
    tradeDate: '2026-12-04',
    dataQuality: { notes: ['焦点服饰、涨停 0 只，快照失真'] },
    mainlines: [{ name: '服饰', limitUpCount: 20, leaders: [{ name: '不该出现' }] }]
  },
  themeMainline: null,
  marketEffects: null
})
assert.equal(unusable.sectors.length, 0)
assert.equal(JSON.stringify(unusable.sectors).includes('服饰'), false)
assert.equal(JSON.stringify(unusable.sectors).includes('不该出现'), false)

const zeroBoard = buildReviewFirstScreen({
  tradeDate,
  postClose: postClose({
    mainlines: [{ name: '服饰', limitUpCount: 0 }],
    mainlineAnalysis: [],
    ladder: []
  }),
  themeMainline: theme({ themes: [{ name: '服饰', limitUpCount: 0, leaders: [] }], market: { ladderDetail: [] } }),
  marketEffects: effects()
})
assert.equal(zeroBoard.sectors.length, 0)
assert.equal(zeroBoard.sentimentRows[0].label, UNCHECKED)

const bse = buildReviewFirstScreen({
  tradeDate,
  postClose: postClose({
    ladder: [{ height: 1, count: 1, stocks: [{ name: '测试北', tsCode: 'DEMO03.BJ' }] }]
  }),
  themeMainline: theme({
    market: { ladderDetail: [{ height: 1, count: 1, stocks: [{ name: '测试北', tsCode: 'DEMO03.BJ' }] }] }
  }),
  marketEffects: effects()
})
assert.equal(bse.sentimentRows[0].label, '一板核心')
assert.equal(bse.sentimentRows[0].cells[0].note, '北交所')

console.log('review tier table checks passed')

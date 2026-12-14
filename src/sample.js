// Deterministic fictional sessions. No exchange calendar or market feed is used.
export function sampleSessions() {
  const groups = [
    ['智能制造', '星弧', '青岩', '镜海', '流光', '初岚', '晨风'],
    ['新型电力', '月港', '蓝泽', '原野', '林深', '长叶', '木棉'],
    ['算力网络', '云梯', '星屿', '桥湾', '雨池', '星河', '青木'],
    ['材料科学', '白帆', '微澜', '谷风', '秋原', '火石', '苍山']
  ]
  let seed = 17
  function random() {
    seed = (1664525 * seed + 1013904223) >>> 0
    return seed / 4294967296
  }
  const fixed = n => Number(n.toFixed(2))
  const sessions = []
  const boards = Array(24).fill(0)
  for (let t = Date.UTC(2025, 2, 3); sessions.length < 30; t += 86400000) {
    const day = new Date(t)
    if ([0, 6].includes(day.getUTCDay())) continue
    const date = day.toISOString().slice(0, 10)
    const i = sessions.length
    const stocks = boards.map((previous, k) => {
      const [sector, ...names] = groups[Math.floor(k / 6)]
      const goal = [5, 3, 2, 1, 1, 0, 4, 2, 1, 1, 0, 0, 3, 1, 1, 0, 0, 0, 2, 1, 1, 0, 0, 0][k]
      const hit = i >= 24 ? (goal > 29 - i) : random() < (previous ? 0.46 : 0.22)
      const board = hit ? previous + 1 : 0
      boards[k] = board
      const broken = !hit && random() < 0.28
      const limitDown = !hit && !broken && random() < 0.08
      const changePct = hit ? 10 : limitDown ? -10 : fixed(random() * 14 - 7)
      return {
        code: 'SIM' + String(k + 1).padStart(2, '0'), name: names[k % 6] + '样本', sector,
        changePct, board, broken, limitDown, newHigh: changePct > 0 && random() < 0.5,
        turnoverRate: fixed(random() * 25), amountYi: fixed(3 + random() * 42)
      }
    })
    sessions.push({ date, indexPct: fixed(random() * 4 - 2), netFlow: fixed(random() * 180 - 90), stocks })
  }
  return sessions
}

<script setup>
import { computed, ref, shallowRef, watch, defineAsyncComponent } from 'vue'
import { sampleSessions } from './sample.js'
import { charts, review, studies, study, validateSessions } from './replay.js'
import ReviewTierTables from './ReviewTierTables.vue'
const ReviewMarketCharts = defineAsyncComponent(() => import('./ReviewMarketCharts.vue'))

const days = shallowRef(sampleSessions())
const cursor = ref(days.value.length - 1)
const imported = ref(false)
const datasetId = ref(0)
const reading = ref(false)
const error = ref('')
const kind = ref('first')
const sector = ref('')
const code = ref('')
const query = ref('')
const note = ref('')
const notes = new Map()
const sampleList = ref(null)
const frame = computed(() => days.value.slice(0, cursor.value + 1))
const day = computed(() => frame.value.at(-1))
const summary = computed(() => review(frame.value))
const snapshot = computed(() => charts(frame.value))
const result = computed(() => study(frame.value, studies[kind.value].select))
const pct = n => n == null ? '—' : (n > 0 ? '+' : '') + n.toFixed(2) + '%'
const sign = n => n > 0 ? 'rise' : n < 0 ? 'fall' : ''
const metrics = computed(() => {
  const b = summary.value.breadth
  const seal = b.sealRate == null ? '—' : b.sealRate.toFixed(1) + '%'
  return [
    ['上涨', b.upCount, 'rise'], ['下跌', b.downCount, 'fall'],
    ['涨停', b.limitUpCount, 'rise'], ['跌停', b.limitDownCount, 'fall'],
    ['炸板', b.openBoardCount], ['封板率', seal], ['成交额 / 亿', b.totalAmountYi.toFixed(1)],
    ['百日新高', day.value.stocks.filter(s => s.newHigh).length]
  ]
})
const list = computed(() => {
  const search = query.value.trim().toUpperCase()
  return day.value.stocks.filter(s => (!sector.value || sector.value === s.sector) &&
    (!code.value || code.value === s.code) &&
    [s.code, s.sector, s.name].some(v => v.toUpperCase().includes(search)))
    .sort((a,b) => b.board - a.board || b.changePct - a.changePct)
})
const limit = ref(30)

function filter(bySector = '', byCode = '') {
  code.value = byCode
  sector.value = bySector
  query.value = ''
  limit.value = 30
  if (bySector || byCode) sampleList.value.scrollIntoView({ block: 'start' })
}
watch(cursor, () => { filter(); note.value = notes.get(day.value.date) || '' })
function load(data, local) {
  datasetId.value++
  days.value = data
  cursor.value = data.length - 1
  imported.value = local
  error.value = ''
  notes.clear()
  note.value = ''
  filter()
}
async function importFile(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file) return
  reading.value = true
  try {
    if (file.size > 10 * 1024 * 1024) throw Error('文件不能超过 10 MiB')
    load(validateSessions(JSON.parse(await file.text())), true)
  } catch (e) {
    error.value = e instanceof SyntaxError ? '文件不是有效的 JSON' : e.message
  } finally {
    reading.value = false
  }
}
function download(name, content) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
function exportReview() {
  const { view, postClose } = summary.value
  const r = result.value
  const lines = [
    'StockPilot · ' + day.value.date + (imported.value ? ' · 本地样本' : ' · 虚构样本'),
    '市场概况  ' + metrics.value.map(([k, v]) => k + ' ' + v).join('  '),
    '板块主线  ' + (view.sectors.map(s => s.name + ' ' + s.count).join('、') || '无涨停板块'),
    '涨停梯队  ' + ([...postClose.ladder].sort((a,b) => b.height - a.height).map(s => s.height + '板 ' + s.count + '只').join('、') || '无涨停'),
    '短线表现  ' + view.sentimentRows.filter(s => s.statLabel).map(s => s.statLabel + ' ' + s.statValue).join('  '),
    '历史观察  ' + studies[kind.value].name + ' 次期均值 ' + pct(r.average) + '  同期基准 ' + pct(r.baseline) + '  匹配 ' + r.matched + '/' + r.total,
    '复盘笔记  ' + (note.value || '未填写')
  ]
  download('review-' + day.value.date + '.txt', lines.join('\n'))
}
</script>

<template>
  <header>
    <nav>
      <a class="logo" href="#overview">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="#edba48"/>
          <path d="M7 23v-7m6 7V10m6 13V14m6 9V7" stroke="#152f35" stroke-width="3" />
        </svg>
        StockPilot
      </a>
      <div class="anchors">
        <a href="#overview">复盘</a><a href="#trends">资金与新高</a>
        <a href="#study">样本对比</a><a href="#rows">明细</a>
      </div>
      <button class="import" :disabled="reading" @click="$refs.file.click()">导入 JSON</button>
      <input ref="file" type="file" hidden accept=".json,application/json" @change="importFile">
    </nav>
  </header>
  <main id="overview">
    <div class="toolbar">
      <div class="inline"><h1>市场复盘</h1><span class="badge">{{ imported ? '本地数据' : '模拟数据' }}</span></div>
      <div class="inline controls">
        <button aria-label="上一期" :disabled="cursor === 0" @click="cursor--">‹</button>
        <select v-model="cursor" aria-label="复盘日期">
          <option v-for="(d, i) in days" :key="d.date" :value="i">{{ d.date }}</option>
        </select>
        <button aria-label="下一期" :disabled="cursor === days.length - 1" @click="cursor++">›</button>
        <button @click="exportReview">导出复盘</button>
      </div>
    </div>
    <p v-if="error" role="alert">{{ error }}，已保留原有数据。</p>
    <div class="overview">
      <div class="line"><strong>{{ day.stocks.length }} 只样本</strong>
        <span>指数 <b :class="sign(day.indexPct)">{{ pct(day.indexPct) }}</b></span>
        <span>资金净流入 <b :class="sign(day.netFlow)">{{ day.netFlow.toFixed(2) }} 亿</b></span>
        <span class="period">第 {{ cursor + 1 }} / {{ days.length }} 期</span>
      </div>
      <div class="stats">
        <div v-for="[label, value, tone] in metrics" :key="label">
          <span>{{ label }}</span><strong :class="tone">{{ value }}</strong>
        </div>
      </div>
      <div class="breadth" aria-hidden="true">
        <i :style="{ width: summary.breadth.upCount / day.stocks.length * 100 + '%' }"></i>
        <i :style="{ width: summary.breadth.downCount / day.stocks.length * 100 + '%' }"></i>
      </div>
    </div>
    <ReviewTierTables :view="summary.view" @open-plate="filter($event)" @open-stock="filter('', $event)" />
    <p class="hint">点击板块或标的查看明细。昨日样本缺失时显示「未核对」。</p>
    <h2 id="trends">资金与市场广度</h2>
    <ReviewMarketCharts :key="day.date + datasetId" :snapshot="snapshot" />
    <section id="study" class="panel">
      <div class="toolbar">
        <h2>历史样本对比</h2>
        <div class="inline switches">
          <button v-for="(item, id) in studies" :key="id" :aria-pressed="id === kind" @click="kind = id">{{ item.name }}</button>
        </div>
      </div>
      <div class="comparison">
        <div>样本次期均值<strong :class="sign(result.average)">{{ pct(result.average) }}</strong></div>
        <div>同期全样本<strong :class="sign(result.baseline)">{{ pct(result.baseline) }}</strong></div>
        <div>有效期数<strong>{{ result.periods }}</strong></div>
        <div>次期匹配<strong>{{ result.matched }} / {{ result.total }}</strong></div>
      </div>
      <p class="hint">逐期选取样本，再按代码匹配下一期涨跌幅。先按标的等权，再按期等权。缺失项不补零，未计交易成本与成交限制。</p>
    </section>
    <section id="rows" ref="sampleList" class="panel">
      <div class="toolbar">
        <h2>样本明细 · {{ list.length }}</h2>
        <div class="inline">
          <button v-if="sector || code || query" @click="filter()">{{ sector || code || '搜索' }} ×</button>
          <input v-model="query" type="search" placeholder="板块、名称或代码" aria-label="查找样本" @input="limit = 30">
        </div>
      </div>
      <table class="rows">
        <thead><tr><th>标的</th><th>板块</th><th>涨跌幅</th><th>换手率</th><th>成交额 / 亿</th><th>状态</th></tr></thead>
        <tbody>
          <tr v-for="s in list.slice(0, limit)" :key="s.code">
            <td>{{ s.name }}<small>{{ s.code }}</small></td><td>{{ s.sector }}</td>
            <td :class="sign(s.changePct)">{{ pct(s.changePct) }}</td>
            <td>{{ s.turnoverRate.toFixed(2) }}%</td><td>{{ s.amountYi.toFixed(2) }}</td>
            <td>{{ s.board ? s.board + '板' : s.broken ? '炸板' : s.limitDown ? '跌停' : '—' }}<small v-if="s.newHigh">新高</small></td>
          </tr>
          <tr v-if="!list.length"><td colspan="6">没有匹配的样本</td></tr>
        </tbody>
      </table>
      <button v-if="limit < list.length" @click="limit += 30">再显示 30 条</button>
    </section>
    <section class="panel">
      <h2>复盘笔记 · {{ day.date }}</h2>
      <textarea v-model="note" maxlength="5000" rows="3" aria-label="复盘笔记" placeholder="哪些判断得到验证？哪些信号需要复查？下一期观察什么？" @input="notes.set(day.date, $event.target.value)"></textarea>
      <div class="toolbar"><p class="hint">按日期暂存于本页。刷新或切换数据集前，请导出需要保留的笔记。</p><button @click="exportReview">导出当期复盘和笔记</button></div>
    </section>
    <footer>
      <p>仅用于研究与教学。导入数据仅在当前页面处理。</p>
      <button @click="download('sample.json', JSON.stringify(sampleSessions(), null, 2))">下载示例 JSON</button>
      <button v-if="imported" :disabled="reading" @click="load(sampleSessions(), false)">恢复模拟数据</button>
      <a href="#overview">返回顶部 ↑</a>
    </footer>
  </main>
</template>

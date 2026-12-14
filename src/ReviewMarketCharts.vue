<template>
  <div class="market-charts">
    <section>
      <h2>指数与资金</h2>
      <p v-if="capitalFlow.dataDate">截至 {{ capitalFlow.dataDate }} · 最近 {{ flow.length }} 期</p>
      <p v-if="capitalFlow.message">{{ capitalFlow.message }}</p>
      <div v-if="flow.length" ref="flowRef" class="chart" role="img" aria-label="指数涨幅和资金变化"></div>
      <p v-else>暂无指数与资金数据</p>
    </section>
    <section>
      <h2>新高扩散</h2>
      <p v-if="history.length">百日新高家数 · 按涨停数量最多的板块着色</p>
      <div v-if="history.length" ref="historyRef" class="chart" role="img" aria-label="百日新高家数"></div>
      <p v-else>暂无新高历史数据</p>
    </section>
    <section>
      <h2>成交额水位</h2>
      <p v-if="amountComparison">{{ amountComparison }}</p>
      <div v-if="amounts.length" ref="amountRef" class="chart" role="img" aria-label="日成交额和二十日均值"></div>
      <p v-else>暂无成交额历史数据</p>
    </section>
    <section>
      <h2>涨跌分布</h2>
      <div v-if="distribution.length" ref="distributionRef" class="chart" role="img" aria-label="各涨跌幅区间股票家数"></div>
      <p v-else>暂无涨跌分布数据</p>
    </section>
  </div>
</template>

<script setup>
import { onActivated, onBeforeUnmount, onMounted, ref } from 'vue'
import { init, use } from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

use([BarChart, LineChart, GridComponent, LegendComponent, TooltipComponent, CanvasRenderer])

const { snapshot } = defineProps({ snapshot: { type: Object, required: true } })
const distribution = snapshot.changeDistribution || []
const history = snapshot.marketHistory || []
const flow = (snapshot.marketIndexFlow || []).slice(-20)
const capitalFlow = snapshot.capitalFlow || {}
const amounts = (snapshot.marketBreadth || [])
  .map(item => ({ date: item.date, value: item.totalAmount / 100000 }))
const amountAverages = amounts.map((_, index) => {
  if (index < 19) return null
  return amounts.slice(index - 19, index + 1).reduce((sum, item) => sum + item.value, 0) / 20
})
const latestAverage = amountAverages.at(-1)
const change = latestAverage ? (amounts.at(-1).value / latestAverage - 1) * 100 : null
const amountComparison = change == null ? '' : `较 20 日均值 ${change >= 0 ? '+' : ''}${change.toFixed(1)}%`
const distributionRef = ref(null)
const historyRef = ref(null)
const flowRef = ref(null)
const amountRef = ref(null)
const charts = []
let observer

const line = (name, data, color, yAxisIndex = 0) => ({
  name, data, type: 'line', symbol: 'none', yAxisIndex, itemStyle: { color }
})

const bar = (name, data, color, yAxisIndex = 0) => ({
  name, data, type: 'bar', barMaxWidth: 18, yAxisIndex, itemStyle: { color }
})

function render(element, labels, axes, series) {
  if (!element) return
  const theme = getComputedStyle(document.documentElement)
  const color = theme.getPropertyValue('--text-secondary').trim()
  const chart = init(element)
  chart.setOption({
    tooltip: { trigger: 'axis', renderMode: 'richText', confine: true },
    legend: { type: 'scroll', textStyle: { color }, show: series.length > 1 },
    grid: { left: 54, right: axes.length > 1 ? 54 : 16, top: 55, bottom: 35 },
    xAxis: { type: 'category', data: labels, axisLabel: { color, hideOverlap: true } },
    yAxis: axes.map((name, index) => ({
      type: 'value', name, nameTextStyle: { color }, axisLabel: { color },
      splitLine: { show: index === 0, lineStyle: { color: theme.getPropertyValue('--panel-border').trim() } }
    })),
    animation: false,
    series
  })
  charts.push(chart)
  observer.observe(element)
}

onMounted(() => {
  observer = new ResizeObserver(() => charts.forEach(chart => chart.resize()))
  render(distributionRef.value, distribution.map(item => item.bucketLabel || item.bucketKey), ['家数'], [
    bar('股票数', distribution.map(item => {
      const key = String(item.bucketKey || '')
      const color = key.startsWith('up_') ? '#e5544b' : key.startsWith('down_') ? '#22a06b' : '#7b818b'
      return { value: item.stockCount, itemStyle: { color } }
    }), '#7b818b')
  ])
  const colors = ['#e6a23c', '#5a92e8', '#a78bfa', '#e5544b', '#22a06b', '#38bdf8']
  const leaders = [...new Set(history.map(item => item.leaderPlate).filter(Boolean))]
  render(historyRef.value, history.map(item => item.date?.slice(5)), ['家数'], [
    bar('百日新高', history.map(item => {
      const index = leaders.indexOf(item.leaderPlate)
      return { value: item.high100, itemStyle: { color: index < 0 ? '#7b818b' : colors[index % colors.length] } }
    }), '#5a92e8')
  ])
  render(amountRef.value, amounts.map(item => item.date?.slice(5)), ['亿元'], [
    line('日成交额', amounts.map(item => Math.round(item.value)), '#5a92e8'),
    line('20 日均值', amountAverages.map(value => value == null ? null : Math.round(value)), '#e6a23c')
  ])
  render(flowRef.value, flow.map(item => item.date?.slice(5)), ['涨幅 %', '净流入 / 亿'], [
    line('指数涨幅', flow.map(item => item.indexPct), '#c08415'),
    bar('资金净流入', flow.map(item => item.netFlow), '#448c97', 1)
  ])
})

onActivated(() => charts.forEach(chart => chart.resize()))
onBeforeUnmount(() => {
  observer?.disconnect()
  charts.forEach(chart => chart.dispose())
})
</script>

<style scoped>
.market-charts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
section { background: white; min-width: 0; padding: 14px; border: 1px solid var(--panel-border); border-radius: var(--radius-panel); }
h2 { margin: 0; font-size: 15px; }
p { margin: 5px 0 0; color: var(--text-secondary); font-size: 12px; }
.chart { height: 240px; }
@media (max-width: 680px) {
  .market-charts { grid-template-columns: minmax(0, 1fr); }
}
</style>

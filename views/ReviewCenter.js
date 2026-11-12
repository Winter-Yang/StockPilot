const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`

const formatScore = (value) => Number(value || 0).toFixed(0)

const formatSignedPercent = (value) => {
      const numeric = Number(value || 0)
      return `${numeric >= 0 ? '+' : ''}${numeric.toFixed(2)}%`
    }

const formatPrice = (value) => value == null || !Number.isFinite(Number(value)) ? '--' : Number(value).toFixed(2)

const formatAmountYi = (value) => {
      const numeric = Number(value || 0)
      if (!numeric) return '--'
      return `${(numeric / 100000).toFixed(0)} 亿`
    }

const changeToneClass = (value) => {
      const numeric = Number(value || 0)
      if (numeric > 0) return 'rise'
      if (numeric < 0) return 'fall'
      return ''
    }

const rankClass = (index) => {
      if (index === 0) return 'rank-top-1'
      if (index === 1) return 'rank-top-2'
      if (index === 2) return 'rank-top-3'
      return 'rank-normal'
    }

const formatAuctionAmount = (value) => {
      const numeric = Number(value)
      return Number.isFinite(numeric) ? numeric.toFixed(1) + ' 亿' : '--'
    }

const chartTheme = () => {
      const color = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim()
      return { textStyle: { color }, legend: { textStyle: { color } }, categoryAxis: { axisLabel: { color }, axisLine: { lineStyle: { color: 'rgba(148,163,184,.3)' } } }, valueAxis: { axisLabel: { color }, nameTextStyle: { color }, splitLine: { lineStyle: { color: 'rgba(148,163,184,.12)' } } } }
    }

const initTrendChart = async () => {
      await nextTick()
      if (!trendChartRef.value) return
      if (!trendChart) {
        trendChart = echarts.init(trendChartRef.value, chartTheme())
      }
      const history = effectiveMarketHistory.value
      const palette = ['#f56c6c', '#e6a23c', '#409eff', '#67c23a', '#9c27b0', '#00bcd4', '#ff9800', '#607d8b']
      const colorMap = new Map()
      let colorIndex = 0
      const colorOf = (plate) => {
        if (!plate) return 'rgba(148,163,184,.4)'
        if (!colorMap.has(plate)) {
          colorMap.set(plate, palette[colorIndex++ % palette.length])
        }
        return colorMap.get(plate)
      }
      trendChart.setOption({
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const index = params?.[0]?.dataIndex ?? 0
            const item = history[index] || {}
            const amount = (Number(item.amount || 0) / 100000).toFixed(0)
            return (item.date || '') + '<br/>百日新高：' + (item.high100 || 0) + ' 只<br/>新高榜首：' + (item.leaderPlate || '—') + '<br/>成交额：' + amount + ' 亿'
          }
        },
        legend: { data: ['百日新高家数', '日成交额(亿)'] },
        grid: { containLabel: true, left: '5%', right: '5%', top: 36, bottom: 24 },
        xAxis: { type: 'category', data: history.map((item) => item.date?.slice(5) || '') },
        yAxis: [
          { type: 'value', name: '家数', scale: true },
          { type: 'value', name: '亿元', splitLine: { show: false } }
        ],
        series: [
          {
            name: '百日新高家数',
            type: 'bar',
            barMaxWidth: 12,
            data: history.map((item) => ({ value: item.high100 || 0, itemStyle: { color: colorOf(item.leaderPlate), borderRadius: [2, 2, 0, 0] } }))
          },
          {
            name: '日成交额(亿)',
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            symbol: 'none',
            data: history.map((item) => (item.amount ? Math.round(Number(item.amount) / 100000) : null)),
            lineStyle: { color: '#e6a23c', width: 1.5 },
            itemStyle: { color: '#e6a23c' }
          }
        ]
      })
    }

const initMarketFlowChart = async () => {
      await nextTick()
      if (!marketFlowChartRef.value) return
      if (!marketFlowChart) {
        marketFlowChart = echarts.init(marketFlowChartRef.value, chartTheme())
      }
      const dates = effectiveMarketIndexFlow.value.map((item) => item.date?.slice(5) || '')
      marketFlowChart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          type: 'scroll',
          data: ['上证涨幅', '创业板涨幅', 'A50涨幅', '北向净流入', '主力净流入']
        },
        grid: {
          containLabel: true,
          left: '6%',
          right: '7%',
          top: 40,
          bottom: 28
        },
        xAxis: {
          type: 'category',
          data: dates
        },
        yAxis: [
          {
            type: 'value',
            name: '涨幅%',
            scale: true
          },
          {
            type: 'value',
            name: '资金（百万元）',
            scale: true
          }
        ],
        series: [
          {
            name: '上证涨幅',
            type: 'line',
            smooth: true,
            data: effectiveMarketIndexFlow.value.map((item) => item.shPctChg ?? null),
            lineStyle: { color: '#f97316' },
            itemStyle: { color: '#f97316' }
          },
          {
            name: '创业板涨幅',
            type: 'line',
            smooth: true,
            data: effectiveMarketIndexFlow.value.map((item) => item.cybPctChg ?? null),
            lineStyle: { color: '#38bdf8' },
            itemStyle: { color: '#38bdf8' }
          },
          {
            name: 'A50涨幅',
            type: 'line',
            smooth: true,
            data: effectiveMarketIndexFlow.value.map((item) => item.a50PctChg ?? null),
            lineStyle: { color: '#a78bfa' },
            itemStyle: { color: '#a78bfa' }
          },
          {
            name: '北向净流入',
            type: 'bar',
            yAxisIndex: 1,
            data: effectiveMarketIndexFlow.value.map((item) => item.northNetInflow ?? null),
            itemStyle: { color: 'rgba(34, 197, 94, 0.58)' }
          },
          {
            name: '主力净流入',
            type: 'bar',
            yAxisIndex: 1,
            data: effectiveMarketIndexFlow.value.map((item) => item.mainNetInflow ?? null),
            itemStyle: { color: 'rgba(244, 63, 94, 0.52)' }
          }
        ]
      })
    }

const initDistributionChart = async () => {
      await nextTick()
      if (!distributionChartRef.value) return
      if (!distributionChart) {
        distributionChart = echarts.init(distributionChartRef.value, chartTheme())
      }
      distributionChart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        grid: {
          containLabel: true,
          left: '6%',
          right: '4%',
          top: 16,
          bottom: 26
        },
        xAxis: {
          type: 'category',
          data: effectiveChangeDistribution.value.map((item) => item.bucketLabel || item.bucketKey)
        },
        yAxis: {
          type: 'value',
          minInterval: 1
        },
        series: [
          {
            name: '股票数',
            type: 'bar',
            barMaxWidth: 24,
            data: effectiveChangeDistribution.value.map((item) => ({
              value: item.stockCount || 0,
              itemStyle: {
                color: String(item.bucketKey || '').startsWith('up_')
                  ? 'rgba(229, 84, 75, 0.85)'
                  : String(item.bucketKey || '').startsWith('down_')
                    ? 'rgba(34, 160, 107, 0.8)'
                    : 'rgba(123, 129, 139, 0.6)'
              }
            }))
          }
        ]
      })
    }

const initAmountChart = async () => {
      await nextTick()
      if (!amountChartRef.value) return
      if (!amountChart) {
        amountChart = echarts.init(amountChartRef.value, chartTheme())
      }
      const history = amountHistory.value.slice(-120)
      const ma20 = history.map((item, index) => {
        const start = Math.max(0, index - 19)
        const slice = history.slice(start, index + 1)
        return Math.round(slice.reduce((sum, row) => sum + row.amount, 0) / slice.length)
      })
      amountChart.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['日成交额', '20日均值'] },
        grid: { containLabel: true, left: '5%', right: '4%', top: 30, bottom: 22 },
        xAxis: { type: 'category', data: history.map((item) => item.date?.slice(5) || '') },
        yAxis: { type: 'value', name: '亿元', scale: true },
        series: [
          {
            name: '日成交额',
            type: 'line',
            smooth: true,
            symbol: 'none',
            areaStyle: { opacity: 0.16 },
            data: history.map((item) => Math.round(item.amount)),
            lineStyle: { color: '#409eff' },
            itemStyle: { color: '#409eff' }
          },
          {
            name: '20日均值',
            type: 'line',
            smooth: true,
            symbol: 'none',
            data: ma20,
            lineStyle: { color: '#e6a23c', type: 'dashed' },
            itemStyle: { color: '#e6a23c' }
          }
        ]
      })
    }

const boardLabel = (value) => Number(value || 0) <= 1 ? '首板' : String(value) + '板'

const boardClass = (value) => { const n = Number(value || 0); if (n >= 5) return 'b5'; if (n === 4) return 'b4'; if (n === 3) return 'b3'; if (n === 2) return 'b2'; return 'b1' }

const formatPct = (value) => { const n = Number(value || 0); return (n >= 0 ? '+' : '') + n.toFixed(2) + '%' }

const pctClass = (value) => Number(value || 0) >= 0 ? 'up' : 'down'

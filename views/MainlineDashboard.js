const levelLabel = (level) => {
      if (level === '更高板') return '6板+'
      if (level === '首板') return '首板'
      if (typeof level === 'string' && level.includes('进')) return level.split('进')[1] + '板'
      return level || '--'
    }

const rankClass = (index) => (index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : 'rank-normal')

const trendClass = (label) => {
      if (label === '强势') return 'trend-strong'
      if (label === '走强') return 'trend-up'
      if (label === '企稳') return 'trend-hold'
      if (label === '转弱') return 'trend-down'
      return 'trend-flat'
    }

const formatRatio = (value) => {
      const numeric = Number(value)
      return Number.isFinite(numeric) && numeric > 0 ? numeric.toFixed(1) + '%' : '—'
    }

const formatRps = (value) => {
      const numeric = Number(value)
      return Number.isFinite(numeric) && numeric > 0 ? numeric.toFixed(1) : '—'
    }

const formatScore = (value) => {
      const numeric = Number(value)
      return Number.isFinite(numeric) ? numeric.toFixed(0) : '—'
    }

const renderChart = () => {
      if (!chartRef.value) return
      if (!chart) chart = echarts.init(chartRef.value)
      const items = props.mainlines.slice(0, 10).slice().reverse()
      const colorOf = (item) => {
        const status = String(item.status || '')
        if (status.includes('加强') || status === '主线') return '#f56c6c'
        if (status.includes('启动')) return '#e6a23c'
        if (status.includes('轮动')) return '#409eff'
        return '#7b818b'
      }
      chart.setOption({
        tooltip: {
          trigger: 'axis',
          formatter: (params) => {
            const idx = params?.[0]?.dataIndex
            const item = items[idx]
            if (!item) return ''
            return item.plateName + '<br/>热度 ' + formatScore(item.score) + ' · 涨停 ' + (item.limitUpCount || 0) + ' · 最高 ' + (item.highestBoard || 0) + ' 板'
          }
        },
        grid: { containLabel: true, left: 8, right: 40, top: 12, bottom: 8 },
        xAxis: { type: 'value', max: 100, axisLabel: { color: 'rgba(148,163,184,.7)' }, splitLine: { lineStyle: { color: 'rgba(148,163,184,.12)' } } },
        yAxis: { type: 'category', data: items.map((item) => item.plateName === '其他' ? '未分类' : item.plateName), axisLabel: { color: 'rgba(226,232,240,.9)', fontSize: 13, width: 120, overflow: 'truncate' }, axisLine: { show: false } },
        series: [
          {
            type: 'bar',
            barMaxWidth: 16,
            data: items.map((item) => ({ value: Number(item.score) || 0, itemStyle: { color: colorOf(item), borderRadius: [0, 4, 4, 0] } })),
            label: { show: true, position: 'right', color: '#cbd5e1', fontSize: 12, formatter: (params) => params.value.toFixed(0) }
          }
        ]
      })
    }

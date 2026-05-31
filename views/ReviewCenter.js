const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`

const formatSignedPercent = (value) => {
      const numeric = Number(value || 0)
      return `${numeric >= 0 ? '+' : ''}${numeric.toFixed(2)}%`
    }

const formatPrice = (value) => Number(value || 0).toFixed(2)

const rankClass = (index) => {
      if (index === 0) return 'rank-top-1'
      if (index === 1) return 'rank-top-2'
      if (index === 2) return 'rank-top-3'
      return 'rank-normal'
    }

const initTrendChart = async () => {
      await nextTick()
      if (!trendChartRef.value) return
      if (!trendChart) {
        trendChart = echarts.init(trendChartRef.value)
      }
      trendChart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['百日新高', '60日新高', '年内新高']
        },
        grid: {
          left: '5%',
          right: '4%',
          top: 36,
          bottom: 24
        },
        xAxis: {
          type: 'category',
          data: marketHistory.value.map((item) => item.date?.slice(5) || '')
        },
        yAxis: {
          type: 'value',
          scale: true
        },
        series: [
          {
            name: '百日新高',
            type: 'line',
            smooth: true,
            data: marketHistory.value.map((item) => item.high100 || 0),
            lineStyle: { color: '#f56c6c' },
            itemStyle: { color: '#f56c6c' }
          },
          {
            name: '60日新高',
            type: 'line',
            smooth: true,
            data: marketHistory.value.map((item) => item.high60 || 0),
            lineStyle: { color: '#e6a23c' },
            itemStyle: { color: '#e6a23c' }
          },
          {
            name: '年内新高',
            type: 'line',
            smooth: true,
            data: marketHistory.value.map((item) => item.high250 || 0),
            lineStyle: { color: '#409eff' },
            itemStyle: { color: '#409eff' }
          }
        ]
      })
    }

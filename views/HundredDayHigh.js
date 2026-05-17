const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`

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
          data: ['百日新高', '六十日新高', '二十日新高']
        },
        grid: {
          left: '6%',
          right: '4%',
          top: 40,
          bottom: 30
        },
        xAxis: {
          type: 'category',
          data: marketHistory.value.map((item) => item.date.slice(5))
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
            data: marketHistory.value.map((item) => item.high120),
            lineStyle: { color: '#f56c6c' },
            itemStyle: { color: '#f56c6c' }
          },
          {
            name: '六十日新高',
            type: 'line',
            smooth: true,
            data: marketHistory.value.map((item) => item.high60),
            lineStyle: { color: '#e6a23c' },
            itemStyle: { color: '#e6a23c' }
          },
          {
            name: '二十日新高',
            type: 'line',
            smooth: true,
            data: marketHistory.value.map((item) => item.high20),
            lineStyle: { color: '#409eff' },
            itemStyle: { color: '#409eff' }
          }
        ]
      })
    }

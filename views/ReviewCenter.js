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
      trendChart.setOption({
        tooltip: {
          trigger: 'axis'
        },
        legend: {
          data: ['百日新高', '60日新高', '年内新高']
        },
        grid: {
          containLabel: true,
          left: '5%',
          right: '4%',
          top: 36,
          bottom: 24
        },
        xAxis: {
          type: 'category',
          data: effectiveMarketHistory.value.map((item) => item.date?.slice(5) || '')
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
            data: effectiveMarketHistory.value.map((item) => item.high100 || 0),
            lineStyle: { color: '#f56c6c' },
            itemStyle: { color: '#f56c6c' }
          },
          {
            name: '60日新高',
            type: 'line',
            smooth: true,
            data: effectiveMarketHistory.value.map((item) => item.high60 || 0),
            lineStyle: { color: '#e6a23c' },
            itemStyle: { color: '#e6a23c' }
          },
          {
            name: '年内新高',
            type: 'line',
            smooth: true,
            data: effectiveMarketHistory.value.map((item) => item.high250 || 0),
            lineStyle: { color: '#409eff' },
            itemStyle: { color: '#409eff' }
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

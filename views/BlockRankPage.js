const formatDate = (dateStr) => {
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}-${date.getDate()}`
    }

const formatValue = (value) => {
      if (value === null || value === undefined) return '—'
      if (result.value.metric === 'heat_score') return `${value.toFixed(1)} 分`
      return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
    }

const getBlockClass = (blockName) => {
      const stats = blockStats.value[blockName] || { top3: 0, top5: 0 }
      if (stats.top3 >= 3) return 'block-persistent-top3'
      if (stats.top5 >= 5) return 'block-persistent-top5'
      if (stats.top3 > 0) return 'block-transient-top3'
      if (stats.top5 > 0) return 'block-transient-top5'
      return ''
    }

const getRankClass = (index) => {
      if (index === 0) return 'rank-1'
      if (index === 1) return 'rank-2'
      if (index === 2) return 'rank-3'
      return ''
    }

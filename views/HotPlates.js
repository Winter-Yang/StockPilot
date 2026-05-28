const formatScore = (value) => Number(value || 0).toFixed(1)

const formatPrice = (value) => Number(value || 0).toFixed(2)

const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`

const formatRankChange = (value) => {
      const numeric = Number(value || 0)
      if (numeric > 0) return `+${numeric}`
      if (numeric < 0) return `${numeric}`
      return '0'
    }

const rankChangeClass = (value) => {
      const numeric = Number(value || 0)
      if (numeric > 0) return 'rank-up'
      if (numeric < 0) return 'rank-down'
      return 'rank-flat'
    }

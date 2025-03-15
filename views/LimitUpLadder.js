const getStockNameClass = (stock) => {
      return {
        'failed': stock.failed && !stock.yesterdayFailed,
        'success': !stock.failed,
        'yesterday-failed': stock.yesterdayFailed
      }
    }

const getChangeClass = (change) => {
      return {
        'up': change > 0,
        'down': change < 0
      }
    }

const formatChange = (change) => {
      return `${(change * 100).toFixed(2)}%`
    }

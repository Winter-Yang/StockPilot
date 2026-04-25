const getGroupStyle = (colorIdx) => {
      const color = plateColors[colorIdx % plateColors.length]
      return { borderColor: hexToRgba(color, 0.6) }
    }

const getHeaderStyle = (colorIdx) => {
      const color = plateColors[colorIdx % plateColors.length]
      return { color }
    }

const getStockItemStyle = (colorIdx, stock) => {
      if (stock.change_percent * 100 > 15) {
        const color = plateColors[colorIdx % plateColors.length]
        return { backgroundColor: hexToRgba(color, 0.25) }
      }
      return {}
    }

const getStockNameClass = (stock) => {
      return {
        'failed': stock.failed && !stock.yesterdayFailed,
        'success': !stock.failed,
        'yesterday-failed': stock.yesterdayFailed
      }
    }

const formatChange = (change) => {
      return `${(change * 100).toFixed(2)}%`
    }

const formatVolume = (volume) => {
      return (volume / 100000000).toFixed(2)
    }

const formatTime = (timestamp) => {
      if (!timestamp) return '--'
      const date = new Date(timestamp)
      return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`
    }

const getBoardClass = (symbol) => {
      if (symbol?.startsWith('300') || symbol?.startsWith('301')) return 'board-chinext'
      if (symbol?.startsWith('688') || symbol?.startsWith('689')) return 'board-star'
      if (symbol?.startsWith('8') || symbol?.startsWith('4') || symbol?.startsWith('92')) return 'board-bj'
      return ''
    }

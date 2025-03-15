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

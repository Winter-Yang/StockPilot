const pctClass = (v) => (Number(v) >= 0 ? 'up' : 'down')

const formatPct = (v) => { const n = Number(v || 0); return (n >= 0 ? '+' : '') + n.toFixed(2) + '%' }

const formatPrice = (v) => Number(v || 0).toFixed(2)

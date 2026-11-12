const pctClass = (v) => (Number(v) >= 0 ? 'up' : 'down')

const formatPct = (v) => { const n = Number(v || 0); return (n >= 0 ? '+' : '') + n.toFixed(2) + '%' }

const formatPrice = (v) => Number(v || 0).toFixed(2)

const boardClass = (value) => { const n = Number(value || 0); if (n >= 5) return 'b5'; if (n === 4) return 'b4'; if (n === 3) return 'b3'; if (n === 2) return 'b2'; return 'b1' }

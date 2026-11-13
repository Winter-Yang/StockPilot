const pctClass = (v) => hasNumber(v) ? (Number(v) >= 0 ? 'up' : 'down') : ''

const formatPct = (v) => { if (!hasNumber(v)) return '—'; const n = Number(v); return (n >= 0 ? '+' : '') + n.toFixed(2) + '%' }

const formatPrice = (v) => hasNumber(v) ? Number(v).toFixed(2) : '—'

const formatTime = (v) => String(v || '').match(/\d{2}:\d{2}/)?.[0] || '—'

const promoText = (promotion) => { const row = (promotion || {})['1->2']; return row && Number(row.base) > 0 ? row.promoted + '/' + row.base : '—' }

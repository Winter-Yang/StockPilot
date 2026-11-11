function formatPct(value) { return value == null ? '--' : (Number(value) * 100).toFixed(1) + '%' }

function tone(value) { return (Number(value) || 0) >= 0 ? 'rise' : 'fall' }

function promoText(promotion) {
  const item = (promotion || {})['1->2']
  return item ? item.promoted + '/' + item.base : '—'
}

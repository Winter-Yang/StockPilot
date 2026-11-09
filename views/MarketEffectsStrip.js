const percent = (value, signed = true) => numberOrNull(value) == null ? '未提供' : `${signed && Number(value) > 0 ? '+' : ''}${displayNumber(value)}%`

const tone = value => numberOrNull(value) == null ? '' : Number(value) > 0 ? 'rise' : Number(value) < 0 ? 'fall' : ''

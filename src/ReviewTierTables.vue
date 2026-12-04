<template>
  <section class="tier-board" aria-label="板块涨停与市场情绪">
    <div class="tier-numbers">
      <span v-for="item in view.numbers" :key="item.key" class="tier-number">
        {{ item.label }}
        <b :class="item.tone">{{ item.value }}</b>
        <small v-if="item.unit && item.value !== unchecked">{{ item.unit }}</small>
      </span>
      <router-link class="tier-more" :to="{ name: 'PostCloseReview' }">完整复盘 →</router-link>
    </div>

    <table class="tier-table">
      <caption>板块涨停板复盘<span v-if="view.tradeDate">（{{ view.tradeDate }}）</span></caption>
      <thead>
        <tr>
          <th>板块</th>
          <th>涨停数量</th>
          <th>龙一</th>
          <th>龙二</th>
          <th>龙三</th>
          <th>日内龙头</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!view.sectors.length">
          <td>{{ unchecked }}</td>
          <td>{{ unchecked }}</td>
          <td>{{ unchecked }}</td>
          <td>{{ unchecked }}</td>
          <td>{{ unchecked }}</td>
          <td>{{ unchecked }}</td>
        </tr>
        <tr v-for="row in view.sectors" :key="row.name">
          <td>
            <button v-if="row.name !== unchecked" type="button" class="tier-link" @click="$emit('open-plate', row.name)">{{ row.name }}</button>
            <template v-else>{{ unchecked }}</template>
          </td>
          <td class="tier-count">{{ row.count }}</td>
          <td v-for="(cell, index) in row.dragons" :key="row.name + '-' + index">
            <button v-if="cell.code && !cell.unchecked" type="button" class="tier-link" @click="$emit('open-stock', cell.code)">{{ cell.name }}</button>
            <template v-else>{{ cell.name }}</template>
          </td>
        </tr>
      </tbody>
    </table>

    <table class="tier-table tier-sentiment">
      <caption>市场情绪</caption>
      <tbody>
        <tr v-for="(row, index) in view.sentimentRows" :key="row.label || 'stat-' + index">
          <th scope="row">{{ row.label }}</th>
          <td v-for="(cell, cellIndex) in row.cells" :key="(row.label || 'row') + '-' + cellIndex">
            <button v-if="cell.code && !cell.unchecked" type="button" class="tier-link" @click="$emit('open-stock', cell.code)">{{ cell.name }}</button>
            <template v-else>{{ cell.name }}</template>
            <small v-if="cell.note">（{{ cell.note }}）</small>
            <small v-if="cellIndex === 2 && row.extra">+{{ row.extra }}</small>
          </td>
          <th v-if="row.statLabel" scope="row" class="tier-stat">{{ row.statLabel }}</th>
          <td v-if="row.statLabel" class="tier-stat-value">{{ row.statValue }}</td>
          <td v-else class="tier-stat-gap" colspan="2"></td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script>
import { computed } from 'vue'
import { UNCHECKED, buildReviewFirstScreen } from './reviewTierTables.js'

export default {
  name: 'ReviewTierTables',
  props: {
    tradeDate: { type: String, default: '' },
    postClose: { type: Object, default: null },
    themeMainline: { type: Object, default: null },
    marketEffects: { type: Object, default: null },
    reviewBreadth: { type: Object, default: null },
    reviewEmotion: { type: [Number, String], default: null }
  },
  emits: ['open-stock', 'open-plate'],
  setup(props) {
    const view = computed(() => buildReviewFirstScreen({
      tradeDate: props.tradeDate,
      postClose: props.postClose,
      themeMainline: props.themeMainline,
      marketEffects: props.marketEffects,
      reviewBreadth: props.reviewBreadth,
      reviewEmotion: props.reviewEmotion
    }))
    return { view, unchecked: UNCHECKED }
  }
}
</script>

<style scoped>
.tier-board {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}

.tier-numbers {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 14px;
  font-size: 12px;
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
}

.tier-number b {
  margin-left: 3px;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 650;
}

.tier-number small {
  margin-left: 2px;
  color: var(--text-tertiary);
  font-size: 12px;
}

.tier-number b.rise { color: var(--market-up); }
.tier-number b.fall { color: var(--market-down, #3d9a62); }

.tier-more {
  margin-left: auto;
  color: var(--accent-primary);
  font-size: 12px;
  text-decoration: none;
}

.tier-table {
  width: 100%;
  border-collapse: collapse;
  background: #fffdf8;
  color: #24190f;
  font-size: 14px;
  table-layout: fixed;
}

.tier-table caption {
  caption-side: top;
  padding: 8px 10px 6px;
  background: #e3b23c;
  color: #1c1408;
  font-size: 16px;
  font-weight: 750;
  letter-spacing: 0.02em;
  text-align: center;
}

.tier-table th,
.tier-table td {
  border: 1px solid #ead9a4;
  padding: 8px 6px;
  text-align: center;
  vertical-align: middle;
  background: #fffdf8;
}

.tier-table thead th,
.tier-sentiment tbody th {
  background: #f8edd0;
  color: #c2410c;
  font-weight: 700;
  font-size: 13px;
}

.tier-count,
.tier-stat-value {
  font-variant-numeric: tabular-nums;
  font-weight: 650;
}

.tier-link {
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.tier-link:hover { text-decoration: underline; }
.tier-link:focus-visible { outline: 2px solid #c2410c; outline-offset: 2px; }

.tier-table small {
  display: block;
  margin-top: 2px;
  color: #c2410c;
  font-size: 11px;
  line-height: 1.2;
}

.tier-stat-gap { background: #fffdf8; }

@media (max-width: 800px) {
  .tier-board { overflow-x: auto; }
  .tier-table { min-width: 720px; }
  .tier-numbers { min-width: 0; }
}
</style>

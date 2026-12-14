<template>
  <section class="tier-board" aria-label="板块涨停与市场情绪">
    <table class="tier-table">
      <caption>板块涨停复盘<span v-if="view.tradeDate">（{{ view.tradeDate }}）</span></caption>
      <thead>
        <tr>
          <th>板块</th>
          <th>涨停数量</th>
          <th>龙一</th>
          <th>龙二</th>
          <th>龙三</th>
          <th>中军</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!view.sectors.length">
          <td colspan="6">当期无涨停板块</td>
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
      <caption>涨停梯队 · 市场情绪</caption>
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

<script setup>
import { UNCHECKED as unchecked } from './reviewTierTables.js'

defineProps({ view: { type: Object, required: true } })
defineEmits(['open-stock', 'open-plate'])
</script>

<style scoped>
.tier-board {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 12px;
}

.tier-table {
  width: 100%;
  border-collapse: collapse;
  background: #fffdf8;
  color: #24190f;
  font-size: 14px;
  table-layout: fixed;
  overflow-wrap: anywhere;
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

.tier-stat-value { white-space: nowrap; }
.tier-stat-gap { background: #fffdf8; }

@media (max-width: 800px) {
  .tier-table { font-size: 12px; }
  .tier-stat-value { font-size: clamp(9px, 2.7vw, 12px); white-space: normal; }
  .tier-table caption { font-size: 14px; }
  .tier-table th, .tier-table td { padding: 6px 3px; overflow-wrap: anywhere; }
  .tier-table thead th, .tier-sentiment tbody th { font-size: 11px; }
}
</style>

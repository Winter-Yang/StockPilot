# Session format / 数据约定

Download the synthetic fixture from **下载示例 JSON** in the footer. Import a UTF-8 JSON array with **导入 JSON**. The file size limit is 10 MiB. Use 1–250 entries ordered by unique ISO date, earliest first, with 1–8,000 symbols per session.

```json
[
  {
    "date": "2025-03-03",
    "indexPct": 0.6,
    "netFlow": 4.8,
    "stocks": [
      {
        "code": "SIM01",
        "name": "星弧样本",
        "sector": "智能制造",
        "changePct": 10,
        "turnoverRate": 8.5,
        "amountYi": 12.4,
        "board": 1,
        "broken": false,
        "limitDown": false,
        "newHigh": true
      }
    ]
  }
]
```

| Field | Meaning | 中文 |
| --- | --- | --- |
| date | ISO calendar date | 日期，按升序排列 |
| indexPct, changePct | Benchmark and symbol changes in percentage points | 指数与个股涨跌幅，1 表示 1% |
| netFlow, amountYi | Signed net flow and nonnegative symbol turnover in CNY 100 million | 净流入和成交额，单位为亿元 |
| code | Unique per session, stable across sessions, 1–20 uppercase letters, digits, dots, hyphens or underscores | 标的唯一代码，跨日期保持一致 |
| name, sector | Display name and primary sector, 1–24 characters | 名称与唯一所属板块 |
| turnoverRate | Nonnegative percentage | 换手率，1 表示 1% |
| board | Consecutive closing limit-ups, zero otherwise | 连续收盘涨停天数，首板填 1，未涨停填 0 |
| broken | Touched the upper limit and closed below it | 当期炸板 |
| limitDown | Closed at the lower limit | 收盘跌停 |
| newHigh | Supplier flag for a 100-session high | 数据提供方计算的百日新高标记 |

Supply numbers as numbers and flags as JSON booleans. All listed fields are required. An invalid file leaves the current dataset intact. The app validates structure and some contradictions. It does not infer exchange calendars, historical limit rules or 100-day highs from a short input. Adjacent rows are treated as successive sessions. If you skip dates, the result spans those gaps.

数据文件要覆盖连续的交易期，日期间断时会直接对比相邻两期。系统不会按统一涨幅推算涨停，也不会使用短期窗口猜测百日新高。中军取板块涨停标的中排除龙一后换手率最高者，可能同时是龙二或龙三。板块前三名依次按连板高度、涨幅、换手率降序排列，最后按代码排序。黄表昨日样本表现要求全量匹配，否则显示「未核对」。历史样本对比允许部分匹配，并显示匹配数量。

For an additional cohort, add a named predicate to `studies` in [replay.js](../src/replay.js) using only fields available at selection time. Add a two-session example and a missing-symbol case in [the test suite](../tests/replay.test.js).

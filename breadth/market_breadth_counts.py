# -*- coding: utf-8 -*-
"""Shared limit-up/limit-down scope labels for market summaries.

`daily_breadth` and `symbol_snapshots` do not cover the same
universe.  The daily official pool is exchange-wide and includes BSE, while
the per-stock snapshot excludes BSE.  API payloads must state which count is
the primary market total instead of silently mixing the two.
"""
from __future__ import annotations

LIMIT_UP_POOL_SCOPE = "全市场（东财涨停池，不含ST，含科创/北交）"
SNAPSHOT_SCOPE = "逐票快照（不含ST/北交，含科创）"
ESTIMATE_SCOPE = "日线估算（含ST/北交，非正式涨停池）"
UNKNOWN_SCOPE = "全市场（口径来源未标注）"


def scope_label(source: str | None) -> str:
    text = str(source or "").strip()
    if "estimate" in text:
        return ESTIMATE_SCOPE
    if "eastmoney" in text:
        return LIMIT_UP_POOL_SCOPE
    return UNKNOWN_SCOPE


def primary_breadth_counts(
    breadth: dict | None,
    *,
    snapshot_limit_up: int = 0,
    snapshot_open_board: int = 0,
    snapshot_seal_rate: float = 0.0,
) -> dict:
    """Return primary market counts, falling back to the snapshot universe.

    `sealRate` stays a ratio (0-1) here because the theme payload consumes it
    that way.  Callers that display percentages convert it at the edge.
    """
    row = breadth or {}
    limit_up = int(row.get("limit_up_count") or 0)
    if limit_up > 0:
        open_board = int(row.get("open_board_count") or 0)
        source = str(row.get("source") or "")
        return {
            "limitUpCount": limit_up,
            "limitUpScope": scope_label(source),
            "limitUpSource": source,
            "snapshotLimitUpCount": int(snapshot_limit_up or 0),
            "snapshotScope": SNAPSHOT_SCOPE,
            "limitDownCount": int(row.get("limit_down_count") or 0),
            "openBoardCount": open_board,
            "touchedCount": limit_up + open_board,
            "friedCount": open_board,
            "sealRate": round(float(row.get("seal_rate") or 0) / 100, 4),
        }
    open_board = int(snapshot_open_board or 0)
    return {
        "limitUpCount": int(snapshot_limit_up or 0),
        "limitUpScope": SNAPSHOT_SCOPE if snapshot_limit_up else UNKNOWN_SCOPE,
        "limitUpSource": "symbol_snapshots" if snapshot_limit_up else "",
        "snapshotLimitUpCount": int(snapshot_limit_up or 0),
        "snapshotScope": SNAPSHOT_SCOPE,
        "limitDownCount": 0,
        "openBoardCount": open_board,
        "touchedCount": int(snapshot_limit_up or 0) + open_board,
        "friedCount": open_board,
        "sealRate": round(float(snapshot_seal_rate or 0), 4),
    }

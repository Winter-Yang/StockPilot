import unittest

from market_breadth_counts import (
    ESTIMATE_SCOPE,
    LIMIT_UP_POOL_SCOPE,
    SNAPSHOT_SCOPE,
    primary_breadth_counts,
    scope_label,
)


class MarketBreadthCountsTest(unittest.TestCase):
    def test_official_pool_is_primary_and_snapshot_is_separate(self):
        result = primary_breadth_counts(
            {
                "limit_up_count": 417,
                "limit_down_count": 0,
                "open_board_count": 42,
                "seal_rate": 90.8497,
                "source": "stock_daily+eastmoney_zt_pool",
            },
            snapshot_limit_up=413,
            snapshot_open_board=66,
            snapshot_seal_rate=0.8446,
        )
        self.assertEqual(result["limitUpCount"], 417)
        self.assertEqual(result["limitDownCount"], 0)
        self.assertEqual(result["openBoardCount"], 42)
        self.assertEqual(result["friedCount"], 42)
        self.assertEqual(result["touchedCount"], 459)
        self.assertEqual(result["sealRate"], 0.9085)
        self.assertEqual(result["limitUpScope"], LIMIT_UP_POOL_SCOPE)
        self.assertEqual(result["snapshotLimitUpCount"], 413)
        self.assertEqual(result["snapshotScope"], SNAPSHOT_SCOPE)

    def test_missing_breadth_falls_back_to_labeled_snapshot(self):
        result = primary_breadth_counts(
            None,
            snapshot_limit_up=413,
            snapshot_open_board=66,
            snapshot_seal_rate=0.8446,
        )
        self.assertEqual(result["limitUpCount"], 413)
        self.assertEqual(result["limitUpScope"], SNAPSHOT_SCOPE)
        self.assertEqual(result["limitUpSource"], "symbol_snapshots")
        self.assertEqual(result["touchedCount"], 479)

    def test_estimate_is_not_labelled_as_official_pool(self):
        self.assertEqual(scope_label("stock_daily_estimate"), ESTIMATE_SCOPE)
        self.assertEqual(scope_label("stock_daily+eastmoney_zt_pool"), LIMIT_UP_POOL_SCOPE)


if __name__ == "__main__":
    unittest.main()

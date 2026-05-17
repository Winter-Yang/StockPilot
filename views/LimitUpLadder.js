const getGroupStyle = (colorIdx) => {
      const color = plateColors[colorIdx % plateColors.length];
      return {
        background: `linear-gradient(180deg, ${hexToRgba(color, 0.14)}, ${hexToRgba(
          color,
          0.05
        )})`,
      };
    };

const getHeaderStyle = (colorIdx) => {
      const color = plateColors[colorIdx % plateColors.length];
      return {
        color,
        background: `linear-gradient(90deg, ${hexToRgba(color, 0.2)}, transparent)`,
      };
    };

const getStockItemStyle = (colorIdx, stock) => {
      const color = plateColors[colorIdx % plateColors.length];
      const changePercent = Number(stock.change_percent || 0) * 100;
      const alpha = changePercent > 15 ? 0.26 : 0.16;
      return {
        background: `linear-gradient(180deg, ${hexToRgba(color, alpha)}, ${hexToRgba(
          color,
          alpha * 0.62
        )})`,
      };
    };

const formatChangePercent = (changePercent) => {
      const value = Number(changePercent || 0) * 100;
      return `+${value.toFixed(2)}%`;
    };

const getStockNameClass = (stock) => {
      return {
        failed: stock.failed && !stock.yesterdayFailed,
        success: !stock.failed,
        "yesterday-failed": stock.yesterdayFailed,
        "board-chinext": stock.symbol?.startsWith("SZ300") || stock.symbol?.startsWith("SZ301"),
        "board-star": stock.symbol?.startsWith("SH688") || stock.symbol?.startsWith("SH689"),
        "board-bj": stock.symbol?.startsWith("BJ"),
      };
    };

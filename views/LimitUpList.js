const groupStyle = (idx) => {
      const color = colorOf(idx);
      return {
        background: `linear-gradient(180deg, ${hexToRgba(color, 0.12)}, ${hexToRgba(
          color,
          0.04
        )})`,
      };
    };

const headerStyle = (idx) => {
      const color = colorOf(idx);
      return {
        color,
        background: `linear-gradient(90deg, ${hexToRgba(color, 0.2)}, transparent)`,
      };
    };

const chipStyle = (idx, stock) => {
      const color = colorOf(idx);
      const pct = Number(stock.change_percent || 0) * 100;
      const alpha = pct > 15 ? 0.26 : 0.16;
      return {
        background: `linear-gradient(180deg, ${hexToRgba(color, alpha)}, ${hexToRgba(
          color,
          alpha * 0.6
        )})`,
      };
    };

const plateColorFor = (name) => {
      if (!(name in plateColorMap)) {
        plateColorMap[name] = colorIndex++;
      }
      return plateColorMap[name];
    };

const getStockNameClass = (stock) => ({
      "board-chinext":
        stock.symbol?.startsWith("SZ300") || stock.symbol?.startsWith("SZ301"),
      "board-star":
        stock.symbol?.startsWith("SH688") || stock.symbol?.startsWith("SH689"),
      "board-bj": stock.symbol?.startsWith("BJ"),
    });

const formatChange = (p) => `+${(Number(p || 0) * 100).toFixed(2)}%`;

const boardLabel = (d) => (d === 1 ? "首板" : `${d}连板`);

const groupStyle = (idx) => {
      const color = colorOf(idx);
      return {
        background: `linear-gradient(180deg, ${hexToRgba(color, 0.07)}, ${hexToRgba(
          color,
          0.02
        )})`,
        border: `1px solid ${hexToRgba(color, 0.14)}`,
      };
    };

const headerStyle = (idx) => {
      const color = colorOf(idx);
      return {
        color,
        background: `linear-gradient(90deg, ${hexToRgba(color, 0.12)}, transparent)`,
      };
    };

const chipStyle = (idx, stock) => {
      const color = colorOf(idx);
      const pct = Number(stock.change_percent || 0) * 100;
      const alpha = pct > 15 ? 0.17 : 0.1;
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

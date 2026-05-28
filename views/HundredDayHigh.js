const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;

const buildTrendColor = (index) => {
      const colors = [
        "#f56c6c",
        "#409eff",
        "#e6a23c",
        "#67c23a",
        "#00c2ff",
        "#facc15",
        "#c084fc",
        "#fb7185",
        "#34d399",
        "#f97316",
      ];
      return colors[index % colors.length];
    };

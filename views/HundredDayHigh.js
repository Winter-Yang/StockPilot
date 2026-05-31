const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;

const initTrendChart = async () => {
      await nextTick();
      if (!trendChartRef.value) return;

      if (!trendChart) {
        trendChart = echarts.init(trendChartRef.value);
      }

      trendChart.setOption({
        tooltip: { trigger: "axis" },
        legend: { data: ["百日新高", "60日新高", "1年新高"] },
        grid: { left: "6%", right: "4%", top: 40, bottom: 30 },
        xAxis: {
          type: "category",
          data: marketHistory.value.map((item) => item.date.slice(5)),
        },
        yAxis: {
          type: "value",
          scale: true,
        },
        series: [
          {
            name: "百日新高",
            type: "line",
            smooth: true,
            data: marketHistory.value.map((item) => item.high100),
            lineStyle: { color: "#f56c6c" },
            itemStyle: { color: "#f56c6c" },
          },
          {
            name: "60日新高",
            type: "line",
            smooth: true,
            data: marketHistory.value.map((item) => item.high60),
            lineStyle: { color: "#e6a23c" },
            itemStyle: { color: "#e6a23c" },
          },
          {
            name: "1年新高",
            type: "line",
            smooth: true,
            data: marketHistory.value.map((item) => item.high250),
            lineStyle: { color: "#409eff" },
            itemStyle: { color: "#409eff" },
          },
        ],
      });
      scheduleChartResize();
    };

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

const initPlateTrendChart = async () => {
      await nextTick();
      if (!plateTrendChartRef.value) return;

      if (!plateTrendChart) {
        plateTrendChart = echarts.init(plateTrendChartRef.value);
      }

      const emphasizedPlate =
        activePlateName.value || plateTrendSeries.value[0]?.plateName || "";

      plateTrendChart.setOption({
        tooltip: { trigger: "axis" },
        legend: {
          type: "scroll",
          top: 4,
          data: plateTrendSeries.value.map((item) => item.plateName),
        },
        grid: { left: "6%", right: "4%", top: 48, bottom: 36 },
        xAxis: {
          type: "category",
          data: plateTrendDates.value.map((item) => item.slice(5)),
        },
        yAxis: {
          type: "value",
          name: "百日新高个数",
          minInterval: 1,
        },
        series: plateTrendSeries.value.map((item, index) => {
          const active = !emphasizedPlate || emphasizedPlate === item.plateName;
          const color = buildTrendColor(index);
          return {
            name: item.plateName,
            type: "line",
            smooth: true,
            data: item.values || [],
            lineStyle: {
              color,
              width: active ? 3 : 1.5,
              opacity: active ? 1 : 0.22,
            },
            itemStyle: {
              color,
              opacity: active ? 1 : 0.4,
            },
            emphasis: {
              focus: "series",
            },
          };
        }),
      });
      scheduleChartResize();
    };

const scheduleChartResize = () => {
      if (resizeTimer) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        handleResize();
      }, 120);
    };

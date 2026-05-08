(function () {
  const palette = ["#22d3ee", "#8b5cf6", "#fb7185", "#34d399", "#fbbf24", "#0ea5e9"];
  const chartInstances = new Map();

  function renderChart(canvas, block) {
    if (!canvas || !window.Chart) return;
    const key = canvas.id || crypto.randomUUID();
    canvas.id = key;
    if (chartInstances.has(key)) {
      chartInstances.get(key).destroy();
    }

    const type = block.chartType === "pie" ? "doughnut" : block.chartType || "bar";
    const chart = new Chart(canvas, {
      type,
      data: {
        labels: block.labels || ["Q1", "Q2", "Q3", "Q4"],
        datasets: [
          {
            label: block.heading || "AI analytics",
            data: block.data || [22, 41, 64, 82],
            backgroundColor: type === "doughnut" ? palette : "rgba(34, 211, 238, 0.34)",
            borderColor: type === "doughnut" ? "#0f172a" : "#22d3ee",
            borderWidth: 2,
            tension: 0.42,
            fill: type === "line",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#cbd5e1", boxWidth: 12 },
          },
        },
        scales: type === "doughnut" ? {} : {
          x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
          y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
        },
      },
    });
    chartInstances.set(key, chart);
  }

  function renderHomePreviewChart() {
    const canvas = document.querySelector("#homePreviewChart");
    renderChart(canvas, {
      chartType: "line",
      heading: "Workspace maturity",
      labels: ["Draft", "Design", "Review", "Export"],
      data: [24, 38, 66, 84],
    });
  }

  document.addEventListener("DOMContentLoaded", renderHomePreviewChart);
  window.AIWorkspaceCharts = { renderChart, renderHomePreviewChart };
})();

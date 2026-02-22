function drawKPITrends(data, selectedYearRange) {
  const regions = ["NA_Sales", "EU_Sales", "Global_Sales", "JP_Sales", "Other_Sales"];

  regions.forEach(region => {
    const container = d3.select(`.kpi-trend-card[data-region="${region}"] .kpi-sparkline`);
    container.selectAll("*").remove();

    const width = container.node().clientWidth;   
    const height = container.node().clientHeight;

    container
      .attr("width", width)
      .attr("height", height);

    const svg = container;

    const yearlySales = d3.rollups(
      data.filter(d => d.Year >= selectedYearRange.min && d.Year <= selectedYearRange.max),
      v => d3.sum(v, d => +d[region]),
      d => d.Year
    ).map(([year, value]) => ({ year: +year, value }));

    yearlySales.sort((a, b) => a.year - b.year);

    const x = d3.scaleLinear()
      .domain(d3.extent(yearlySales, d => d.year))
      .range([5, width - 5]);

    const y = d3.scaleLinear()
      .domain([0, d3.max(yearlySales, d => d.value) || 1])
      .range([height - 5, 5]);

    const line = d3.line()
      .x(d => x(d.year))
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX);

    svg.append("path")
      .datum(yearlySales)
      .attr("d", line)
      .attr("fill", "none")
      .attr("stroke", "#66f")
      .attr("stroke-width", 2);
  });
}

function drawKPIs(data) {
  const format = d3.format(",.2f");
  d3.select("#kpi-na").text(format(d3.sum(data, d => d.NA_Sales)) + "M");
  d3.select("#kpi-eu").text(format(d3.sum(data, d => d.EU_Sales)) + "M");
  d3.select("#kpi-jp").text(format(d3.sum(data, d => d.JP_Sales)) + "M");
  d3.select("#kpi-other").text(format(d3.sum(data, d => d.Other_Sales)) + "M");
}

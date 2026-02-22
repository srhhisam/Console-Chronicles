function drawMarketShare(data, region = "Global_Sales", selectedGenres = null, genreColor) {
  const container = d3.select("#market-share");
  container.selectAll("*").remove();

  const svg = container.append("svg");
  const width = container.node().clientWidth;
  const height = container.node().clientHeight;
  const radius = Math.min(width, height) / 2 - 50;

  const g = svg.append("g").attr("transform", `translate(${width / 2},${height / 2})`);
  const tooltip = d3.select("#tooltip");

  let filtered = data;
  if (selectedGenres && selectedGenres.size > 0) {
    filtered = data.filter(d => selectedGenres.has(d.Genre));
  }

  const genreSales = Array.from(
    d3.rollup(filtered, v => d3.sum(v, d => +d[region]), d => d.Genre)
  ).sort((a, b) => d3.descending(a[1], b[1]));

  const topGenres = genreSales.slice(0, 6);
  const total = d3.sum(topGenres, d => d[1]);

  const pie = d3.pie().value(d => d[1]);
  const arc = d3.arc().innerRadius(radius * 0.5).outerRadius(radius);
  const labelArc = d3.arc().innerRadius(radius * 1.1).outerRadius(radius * 1.1);

  g.selectAll("path")
    .data(pie(topGenres))
    .enter()
    .append("path")
    .attr("d", arc)
    .attr("fill", d => genreColor(d.data[0])) 
    .on("mouseover", (event, d) => {
      const percent = ((d.data[1] / total) * 100).toFixed(1);
      tooltip.style("display", "block")
        .html(`<strong>Genre:</strong> ${d.data[0]}<br><strong>Market Share:</strong> ${percent}%`);
    })
    .on("mousemove", event => {
      tooltip.style("top", (event.pageY + 10) + "px").style("left", (event.pageX + 10) + "px");
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  g.selectAll("text")
    .data(pie(topGenres))
    .enter()
    .append("text")
    .attr("transform", d => `translate(${labelArc.centroid(d)})`)
    .attr("dy", "0.35em")
    .style("text-anchor", "middle")
    .style("font-size", "12px")
    .style("fill", "white")
    .text(d => d.data[0]);

  svg.attr("width", width).attr("height", height);
}

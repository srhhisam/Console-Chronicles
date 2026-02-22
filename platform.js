function drawPlatformTreemap(data, region = "Global_Sales") {
  const container = d3.select("#platform-distribution");
  container.selectAll("*").remove();

  const width = container.node().clientWidth;
  const height = container.node().clientHeight;
  
  const tooltip = d3.select("#tooltip");

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height)
    .call(
      d3.zoom()
        .scaleExtent([1, 5])
        .translateExtent([[0, 0], [width, height]])
        .on("zoom", (event) => {
          g.attr("transform", event.transform);

          const scale = event.transform.k;

          g.selectAll("text")
            .style("font-size", `${12 / scale}px`) 
            .style("display", scale < 1.2 ? "none" : "block"); 
        })

    );

  const g = svg.append("g");

  const platformData = d3.rollups(
    data,
    v => d3.sum(v, d => +d[region]),
    d => d.Platform
  ).map(([name, value]) => ({ name, value }));

  const root = d3.hierarchy({ children: platformData }).sum(d => d.value);
  d3.treemap().size([width, height]).padding(0)(root);

  const platforms = platformData.map(d => d.name);
  const color = d3.scaleOrdinal()
    .domain(platforms)
    .range(d3.schemePaired);

  const nodes = g.selectAll("g")
    .data(root.leaves())
    .join("g")
    .attr("transform", d => `translate(${d.x0},${d.y0})`);

  nodes.append("rect")
    .attr("width", d => d.x1 - d.x0)
    .attr("height", d => d.y1 - d.y0)
    .attr("fill", d => color(d.data.name))
    .style("stroke", "none")
    .on("mouseover", (event, d) => {
      tooltip.style("display", "block").html(`<strong>${d.data.name}</strong><br/>Sales: ${d.data.value.toFixed(2)}M`);
    })
    .on("mousemove", event => {
      tooltip.style("top", (event.pageY + 10) + "px").style("left", (event.pageX + 10) + "px");
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  nodes.append("text")
    .attr("x", 4)
    .attr("y", 14)
    .style("fill", "#fff")
    .style("font-size", "12px")
    .text(d => d.data.name);
}

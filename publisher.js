function drawTopPublishers(data, region = "Global_Sales") {
  const container = d3.select("#top-publishers");
  container.selectAll("*").remove();

  const svg = container.append("svg");
  const margin = { top: 30, right: 30, bottom: 60, left: 150 };
  const width = container.node().clientWidth;
  const height = 320 - margin.top - margin.bottom;
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const tooltip = d3.select("#tooltip");

  const publisherSales = Array.from(d3.rollup(
    data,
    v => d3.sum(v, d => +d[region]),
    d => d.Publisher
  ), ([publisher, sales]) => ({ publisher, sales }))
    .sort((a, b) => d3.descending(a.sales, b.sales))
    .slice(0, 10);

  const x = d3.scaleLinear()
    .domain([0, d3.max(publisherSales, d => d.sales)])
    .range([0, width]);

  const y = d3.scaleBand()
    .domain(publisherSales.map(d => d.publisher))
    .range([0, height])
    .padding(0.1);

  const color = d3.scaleOrdinal(d3.schemePaired);

  g.selectAll("rect")
    .data(publisherSales)
    .enter()
    .append("rect")
    .attr("x", 0)
    .attr("y", d => y(d.publisher))
    .attr("width", d => x(d.sales))
    .attr("height", y.bandwidth())
    .attr("fill", (d, i) => color(i))
    .on("mouseover", (event, d) => {
      tooltip.style("display", "block")
        .html(`<strong>Publisher:</strong> ${d.publisher}<br><strong>Sales:</strong> ${d.sales.toFixed(2)}M`);
    })
    .on("mousemove", event => {
      tooltip.style("top", (event.pageY + 10) + "px")
        .style("left", (event.pageX + 10) + "px");
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  g.append("g").call(d3.axisLeft(y));
  g.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).ticks(5));

  svg.attr("width", 520).attr("height", 320);
}

function drawTopGames(data, region = "Global_Sales", selectedGenres = null, genreColor) {
  const container = d3.select("#top-games");
  container.selectAll("*").remove();

  const svg = container.append("svg");
  const { width, height } = container.node().getBoundingClientRect();
  svg.attr("width", width).attr("height", height);

  const margin = { top: 20, right: 10, bottom: 50, left: 100 };

  if (data.length === 0) return;

  const top10 = [...data]
    .sort((a, b) => +b[region] - +a[region])
    .slice(0, 10);

  const x = d3.scaleLinear()
    .domain([0, d3.max(top10, d => +d[region]) || 1])
    .range([0, width - margin.left - margin.right])
    .nice();

  const y = d3.scaleBand()
    .domain(top10.map(d => d.Name))
    .range([0, height - margin.top - margin.bottom])
    .padding(0.1);

  const tooltip = d3.select("#tooltip");

  svg.attr("viewBox", `0 0 ${width} ${height}`);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  g.selectAll("rect")
    .data(top10)
    .join("rect")
    .attr("x", 0)
    .attr("y", d => y(d.Name))
    .attr("width", d => x(+d[region]))
    .attr("height", y.bandwidth())
    .attr("fill", d => genreColor(d.Genre))
    .on("mouseover", (event, d) => {
      tooltip.style("display", "block")
        .html(`<strong>${d.Name}</strong><br/>Genre: ${d.Genre}<br/>Sales: ${(+d[region]).toFixed(2)}M`);
    })
    .on("mousemove", event => {
      tooltip.style("top", (event.pageY + 10) + "px").style("left", (event.pageX + 10) + "px");
    })
    .on("mouseout", () => tooltip.style("display", "none"));

  g.append("g")
    .call(d3.axisLeft(y))
    .selectAll("text")
    .style("font-size", "10px")
    .attr("fill", "white");

  g.append("g")
    .attr("transform", `translate(0,${height - margin.top - margin.bottom})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .style("font-size", "10px")
    .attr("fill", "white");

  g.append("text")
    .attr("x", (width - margin.left - margin.right) / 2)
    .attr("y", height - margin.top - margin.bottom + 40)
    .attr("text-anchor", "middle")
    .attr("fill", "white")
    .style("font-size", "13px")
    .text("Sales (Million)");
}

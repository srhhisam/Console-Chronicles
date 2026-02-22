function drawGenreTrend(data, region = "Global_Sales", selectedGenres = new Set(), genreColor) {
  const valid = data.filter(d =>
    d.Year && d.Genre && !isNaN(d.Year) && selectedGenres.has(d.Genre)
  );
  const container = d3.select("#genre-trend");
  container.selectAll("*").remove();
  const genres = Array.from(new Set(valid.map(d => d.Genre)));

  const yearGenreMap = d3.rollup(
    valid,
    v => d3.sum(v, d => +d[region]),
    d => d.Year,
    d => d.Genre
  );

  const chartData = Array.from(yearGenreMap, ([year, genreMap]) => {
    const obj = { Year: year };
    genres.forEach(genre => {
      obj[genre] = genreMap.get(genre) || 0;
    });
    return obj;
  }).sort((a, b) => a.Year - b.Year);

  const stack = d3.stack().keys(genres).offset(d3.stackOffsetNone);
  const series = stack(chartData);

  const width = container.node().clientWidth;
  const height = 380;
  const margin = { top: 30, right: 60, bottom: 120, left: 50 };

  const svg = container.append("svg")
    .attr("width", width)
    .attr("height", height - 90);

  const x = d3.scaleLinear()
    .domain(d3.extent(chartData, d => d.Year))
    .range([margin.left, width - margin.right]);

  const y = d3.scaleLinear()
    .domain([0, d3.max(series, s => d3.max(s, d => d[1]))])
    .range([height - margin.bottom, margin.top]);

  const areaGenerator = d3.area()
    .x(d => x(d.data.Year))
    .y0(d => y(d[0]))
    .y1(d => y(d[1]))
    .curve(d3.curveCatmullRom.alpha(0.5));

  svg.append("defs")
    .append("clipPath")
    .attr("id", "clip")
    .append("rect")
    .attr("x", margin.left)
    .attr("y", margin.top)
    .attr("width", width - margin.left - margin.right)
    .attr("height", height - margin.top - margin.bottom);

  svg.selectAll("path")
    .data(series)
    .join("path")
    .attr("fill", d => genreColor(d.key)) 
    .attr("clip-path", "url(#clip)")
    .attr("d", areaGenerator)
    .attr("cursor", "pointer")
    .on("mousemove", function(event, d) {
      const [xPos] = d3.pointer(event);
      const yearScale = Math.round(x.invert(xPos));
      const genre = d.key;
      const sales = d.find(p => p.data.Year === yearScale)?.data[genre] || 0;

      d3.select("#tooltip")
        .style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 28) + "px")
        .style("display", "block")
        .html(`<strong>Genre:</strong> ${genre}<br><strong>Year:</strong> ${yearScale}<br><strong>Sales:</strong> ${sales.toFixed(2)}M`);
    })
    .on("mouseleave", () => {
      d3.select("#tooltip").style("display", "none");
    });

  svg.append("g")
    .attr("class", "x-axis axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(d3.axisBottom(x).ticks(10).tickFormat(d3.format("d")));

  svg.append("text")
    .attr("x", width / 2)
    .attr("y", height - 80)
    .attr("text-anchor", "middle")
    .style("fill", "white")
    .style("font-size", "14px")
    .text("Year");

  svg.append("g")
    .attr("class", "y-axis axis")
    .attr("transform", `translate(${margin.left}, 0)`)
    .call(d3.axisLeft(y).ticks(6));

  svg.append("text")
    .attr("transform", "rotate(-90)")
    .attr("x", -height / 2)
    .attr("y", 15)
    .attr("text-anchor", "middle")
    .style("fill", "white")
    .style("font-size", "14px")
    .text("Sales (Millions)");
}

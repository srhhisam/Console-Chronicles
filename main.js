alert("Group 50 TT3L TC1L (˶˃ ᵕ ˂˶) .ᐟ.ᐟ");

let selectedYearRange = { min: 1980, max: 2020 };
let selectedRegion = "Global_Sales";
let selectedGenres = new Set();
let genreColor; 
let summaryView = false;

d3.csv("data/videogames.csv").then(data => {
  data.forEach(d => {
    d.NA_Sales = +d.NA_Sales;
    d.EU_Sales = +d.EU_Sales;
    d.JP_Sales = +d.JP_Sales;
    d.Other_Sales = +d.Other_Sales;
    d.Global_Sales = +d.Global_Sales;
    d.Year = +d.Year;
  });

  const years = data.filter(d => !isNaN(d.Year)).map(d => d.Year);
  const minYear = d3.min(years);
  const maxYear = d3.max(years);
  selectedYearRange = { min: minYear, max: maxYear };

  const allGenres = Array.from(new Set(data.map(d => d.Genre))).sort();
  selectedGenres = new Set(allGenres);

  genreColor = d3.scaleOrdinal()
    .domain(allGenres)
    .range(d3.schemePaired);

  selectedGenres = new Set(allGenres);

  function updateGenreButtonStyles() {
    d3.selectAll(".genre-buttons button").each(function () {
      const btn = d3.select(this);
      const genre = btn.attr("data-genre");

      if (selectedGenres.has(genre)) {
        btn.style("background-color", genreColor(genre));
        btn.style("color", "white");
      } else {
        btn.style("background-color", "#444");
        btn.style("color", "white");
      }
    });
  }

  const genreContainer = d3.select(".genre-buttons");

  d3.select("#selectAllGenres").on("click", () => {
    selectedGenres = new Set(allGenres);
    genreContainer.selectAll("button[data-genre]").classed("active", true);
    updateGenreButtonStyles(); 
    redrawAll();
  });

  d3.select("#clearAllGenres").on("click", () => {
    selectedGenres.clear();
    genreContainer.selectAll("button[data-genre]").classed("active", false);
    updateGenreButtonStyles();
    redrawAll();
  });

  allGenres.forEach(genre => {
    genreContainer.append("button")
      .attr("data-genre", genre)
      .text(genre)
      .classed("active", true)
      .on("click", function () {
        const btn = d3.select(this);
        const g = btn.attr("data-genre");
        if (selectedGenres.has(g)) {
          selectedGenres.delete(g);
          btn.classed("active", false);
        } else {
          selectedGenres.add(g);
          btn.classed("active", true);
        }

        updateGenreButtonStyles(); 
        redrawAll();
      });
  });

  updateGenreButtonStyles();

  d3.select("#yearRangeMin")
    .attr("min", minYear)
    .attr("max", maxYear)
    .attr("value", minYear)
    .on("input", function () {
      let val = +this.value;
      if (val > selectedYearRange.max) val = selectedYearRange.max;
      selectedYearRange.min = val;
      d3.select("#yearMinLabel").text(val);
      redrawAll();
    });

  d3.select("#yearRangeMax")
    .attr("min", minYear)
    .attr("max", maxYear)
    .attr("value", maxYear)
    .on("input", function () {
      let val = +this.value;
      if (val < selectedYearRange.min) val = selectedYearRange.min;
      selectedYearRange.max = val;
      d3.select("#yearMaxLabel").text(val);
      redrawAll();
    });

  d3.select("#yearMinLabel").text(minYear);
  d3.select("#yearMaxLabel").text(maxYear);

  d3.selectAll("#region-filter button").on("click", function () {
    selectedRegion = d3.select(this).attr("data-region");
    d3.selectAll("#region-filter button").classed("active", false);
    d3.select(this).classed("active", true);
    redrawAll();
  });

  d3.selectAll(".kpi-trend-card").on("click", function () {
    selectedRegion = d3.select(this).attr("data-region");
    d3.selectAll(".kpi-trend-card").classed("active", false);
    d3.select(this).classed("active", true);
    redrawAll();
  });

  d3.select('.kpi-trend-card[data-region="Global_Sales"]').classed("active", true);

  d3.select("#ssummary").on("click", () => {
    summaryView = !summaryView;

    d3.select("#main-screen").style("display", summaryView ? "none" : "flex");
    d3.select("#sales-summary-view").style("display", summaryView ? "block" : "none");
    d3.select("#ssummary").text(summaryView ? "Back" : "Sales Summary");

    if (summaryView) {
      const filtered = data.filter(d =>
        !isNaN(d.Year) &&
        d.Year >= selectedYearRange.min &&
        d.Year <= selectedYearRange.max &&
        (selectedGenres.size === 0 || selectedGenres.has(d.Genre))
      );
      drawKPIs(filtered); 
    }
    redrawAll();
  });

  function redrawAll() {
    const filtered = data.filter(d =>
      !isNaN(d.Year) &&
      d.Year >= selectedYearRange.min &&
      d.Year <= selectedYearRange.max &&
      (selectedGenres.size === 0 || selectedGenres.has(d.Genre))
    );

    if (summaryView) {
      drawKPIs(filtered);
    } else {
      drawKPITrends(filtered, selectedYearRange);
      drawGenreTrend(filtered, selectedRegion, selectedGenres, genreColor);
      drawTopPublishers(filtered, selectedRegion, selectedGenres);
      drawMarketShare(filtered, selectedRegion, selectedGenres, genreColor);
      drawPlatformTreemap(filtered, selectedRegion, selectedGenres, genreColor);
      drawTopGames(filtered, selectedRegion, selectedGenres, genreColor);
    }
  }

  redrawAll();
});
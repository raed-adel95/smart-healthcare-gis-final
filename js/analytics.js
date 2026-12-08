
var facilities = {};
var governorateStats = [];
var populationCells = [];
var coverageCache = {};
var priorityChart;
var analyticsReady = false;

var governorateSelect = document.getElementById("governorateSelect");
var distanceSelect = document.getElementById("distanceSelect");
var facilityType = document.getElementById("facilityType");

var facilityLabels = {
    hospital: "hospitals",
    clinic: "clinics",
    pharmacy: "pharmacies"
};

function loadData(file) {
    return fetch("data/" + file).then(function(response) {
        if (!response.ok) throw new Error(file);
        return response.json();
    });
}

function setResult(id, value) {
    document.getElementById(id).textContent = value;
}

function formatNumber(value) {
    return Math.round(value).toLocaleString();
}

// Find the governorate containing a point

function findGovernorate(point) {
    var [x, y] = point.geometry.coordinates;

    return governorateStats.findIndex(function(item) {
        var [minX, minY, maxX, maxY] = item.bounds;

        return x >= minX && x <= maxX &&
               y >= minY && y <= maxY &&
               turf.booleanPointInPolygon(point, item.boundary);
    });
}

// Prepare geographic statistics

function prepareData(data) {
    facilities = {
        hospital: data[0].features,
        clinic: data[1].features,
        pharmacy: data[2].features
    };

    governorateStats = data[3].features.map(function(feature, index) {
        var option = document.createElement("option");

        option.value = index;
        option.textContent = feature.properties.shapeName;
        governorateSelect.appendChild(option);

        return {
            name: feature.properties.shapeName,
            boundary: feature,
            bounds: turf.bbox(feature),
            hospital: 0,
            clinic: 0,
            pharmacy: 0,
            population: 0,
            covered: 0
        };
    });

    Object.keys(facilities).forEach(function(type) {
        facilities[type].forEach(function(feature) {
            var index = findGovernorate(feature);

            if (index !== -1) {
                governorateStats[index][type]++;
            }
        });
    });

    data[4].features.forEach(function(feature) {
        var population = Number(feature.properties.population);

        if (!Number.isFinite(population) || population <= 0) return;

        var center = turf.centroid(feature);
        var index = findGovernorate(center);

        if (index !== -1) {
            governorateStats[index].population += population;
        }

        populationCells.push({
            center: center,
            population: population,
            governorate: index
        });
    });
}

// Calculate geographic coverage

function isCovered(point, items, distance) {
    var a = point.geometry.coordinates;

    return items.some(function(feature) {
        var b = feature.geometry.coordinates;

        if (Math.abs(a[1] - b[1]) > distance / 110 ||
            Math.abs(a[0] - b[0]) > distance / 85) {
            return false;
        }

        return turf.distance(point, feature, {
            units: "kilometers"
        }) <= distance;
    });
}

function calculateCoverage(type, distance) {
    var key = type + "-" + distance;

    if (coverageCache[key]) return coverageCache[key];

    var result = {
        population: 0,
        covered: 0,
        values: governorateStats.map(() => 0)
    };

    populationCells.forEach(function(cell) {
        result.population += cell.population;

        if (isCovered(cell.center, facilities[type], distance)) {
            result.covered += cell.population;

            if (cell.governorate !== -1) {
                result.values[cell.governorate] += cell.population;
            }
        }
    });

    coverageCache[key] = result;
    return result;
}

function coverageRate(item) {
    return item.population > 0
        ? item.covered / item.population * 100
        : 0;
}

// Update summary cards

function updateCards(item) {
    setResult("coverageRate", coverageRate(item).toFixed(2) + "%");
    setResult("coveredCount", formatNumber(item.covered));
    setResult("uncoveredCount", formatNumber(
        Math.max(0, item.population - item.covered)
    ));
}

// Draw priority governorates

function drawPriorityChart() {
    var items = governorateStats.slice()
        .sort((a, b) =>
            (b.population - b.covered) -
            (a.population - a.covered)
        )
        .slice(0, 10);

    if (priorityChart) priorityChart.destroy();

    priorityChart = new Chart(
        document.getElementById("priorityChart"), {
            type: "bar",
            data: {
                labels: items.map(item => item.name),
                datasets: [{
                    label: translate("uncoveredPopulation"),
                    data: items.map(item =>
                        Math.round(Math.max(0, item.population - item.covered))
                    ),
                    backgroundColor: "#ef4444",
                    borderRadius: 5
                }]
            },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                animation: false,
                scales: {
                    x: { beginAtZero: true }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        }
    );
}

// Show statistics table

function showTable(items, type) {
    var table = document.getElementById("governorateTable");
    var heading = document.getElementById("facilityColumn");

    heading.setAttribute("data-lang", facilityLabels[type]);
    heading.textContent = translate(facilityLabels[type]);

    table.innerHTML = "";

    items.forEach(function(item) {
        var row = document.createElement("tr");
        var rate = coverageRate(item);

        var values = [
            item.name,
            formatNumber(item.population),
            formatNumber(item[type]),
            item.population > 0 ? rate.toFixed(2) + "%" : "--"
        ];

        values.forEach(function(value, index) {
            var cell = document.createElement("td");
            cell.textContent = value;

            if (index === 3 && item.population > 0) {
                cell.className = rate >= 75
                    ? "high-coverage"
                    : rate >= 50
                    ? "medium-coverage"
                    : "low-coverage";
            }

            row.appendChild(cell);
        });

        table.appendChild(row);
    });
}

// Run analysis automatically

function runAnalytics() {
    if (!analyticsReady) return;

    var controls = [governorateSelect, distanceSelect, facilityType];

    controls.forEach(control => control.disabled = true);

    setResult("analyticsStatus", translate("loading"));

    setTimeout(function() {
        try {
            var type = facilityType.value;
            var distance = Number(distanceSelect.value);
            var selected = governorateSelect.value;

            var result = calculateCoverage(type, distance);

            governorateStats.forEach(function(item, index) {
                item.covered = result.values[index];
            });

            var items = selected === "all"
                ? governorateStats
                : [governorateStats[Number(selected)]];

            updateCards(
                selected === "all" ? result : items[0]
            );

            drawPriorityChart();
            showTable(items, type);

            setResult("analyticsStatus", translate("analysisComplete"));

        } catch (error) {
            console.error(error);
            setResult("analyticsStatus", translate("error"));
        } finally {
            controls.forEach(control => control.disabled = false);
        }
    }, 50);
}

// Initialize dashboard

[governorateSelect, distanceSelect, facilityType].forEach(function(control) {
    control.disabled = true;
    control.addEventListener("change", runAnalytics);
});

setResult("analyticsStatus", translate("loading"));

Promise.all([
    loadData("hospitals.geojson"),
    loadData("clinics.geojson"),
    loadData("pharmacies.geojson"),
    loadData("governorates.geojson"),
    loadData("population-density.geojson")
]).then(function(data) {
    prepareData(data);
    analyticsReady = true;
    runAnalytics();
}).catch(function(error) {
    console.error(error);
    setResult("analyticsStatus", translate("error"));
});

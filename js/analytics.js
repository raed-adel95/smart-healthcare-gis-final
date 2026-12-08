
var hospitals = [];
var clinics = [];
var pharmacies = [];
var governorates = [];
var populationData = [];

var governorateStats = [];
var populationCells = [];
var charts = {};
var coverageCache = {};

var analyticsReady = false;

var runButton = document.getElementById("runAnalytics");
var exportButton = document.getElementById("exportCSV");
var governorateSelect = document.getElementById("governorateSelect");

runButton.disabled = true;
exportButton.disabled = true;

function loadData(file) {
    return fetch("data/" + file).then(function(response) {
        if (!response.ok) {
            throw new Error(file);
        }

        return response.json();
    });
}

function setResult(id, value) {
    document.getElementById(id).textContent = value;
}

function formatNumber(value) {
    return Math.round(value).toLocaleString();
}

function getDistance() {
    return Number(document.getElementById("distanceSelect").value);
}

function getFacilityType() {
    return document.getElementById("facilityType").value;
}

function getFacilities() {
    var type = getFacilityType();

    if (type == "hospital") {
        return hospitals;
    } else if (type == "clinic") {
        return clinics;
    } else {
        return pharmacies;
    }
}

function fillGovernorates() {
    for (var i = 0; i < governorates.length; i++) {
        var option = document.createElement("option");

        option.value = i;
        option.textContent = governorates[i].properties.shapeName;

        governorateSelect.appendChild(option);
    }
}

function initializeStatistics() {
    governorateStats = [];

    for (var i = 0; i < governorates.length; i++) {
        governorateStats.push({
            id: i,
            name: governorates[i].properties.shapeName,
            boundary: governorates[i],
            bounds: turf.bbox(governorates[i]),
            hospitals: 0,
            clinics: 0,
            pharmacies: 0,
            population: 0,
            covered: 0,
            uncovered: 0,
            coverage: 0,
            ratio: 0
        });
    }
}

function findGovernorate(point) {
    var coordinates = point.geometry.coordinates;

    for (var i = 0; i < governorateStats.length; i++) {
        var item = governorateStats[i];
        var bounds = item.bounds;

        if (coordinates[0] < bounds[0] ||
            coordinates[1] < bounds[1] ||
            coordinates[0] > bounds[2] ||
            coordinates[1] > bounds[3]) {
            continue;
        }

        if (turf.booleanPointInPolygon(point, item.boundary)) {
            return i;
        }
    }

    return -1;
}

function countFacilities(facilities, type) {
    for (var i = 0; i < facilities.length; i++) {
        var index = findGovernorate(facilities[i]);

        if (index != -1) {
            governorateStats[index][type]++;
        }
    }
}

function preparePopulation() {
    populationCells = [];

    for (var i = 0; i < populationData.length; i++) {
        var feature = populationData[i];
        var center = turf.centroid(feature);
        var population = Number(feature.properties.population);

        if (population <= 0) {
            continue;
        }

        var index = findGovernorate(center);

        if (index != -1) {
            governorateStats[index].population += population;
        }

        populationCells.push({
            center: center,
            population: population,
            governorate: index
        });
    }
}

function calculateHospitalRatios() {
    for (var i = 0; i < governorateStats.length; i++) {
        var item = governorateStats[i];

        if (item.population > 0) {
            item.ratio =
                item.hospitals / item.population * 100000;
        }
    }
}

function withinDistance(first, second, distance) {
    var a = first.geometry.coordinates;
    var b = second.geometry.coordinates;

    if (Math.abs(a[1] - b[1]) > distance / 110) {
        return false;
    }

    if (Math.abs(a[0] - b[0]) > distance / 85) {
        return false;
    }

    return turf.distance(first, second, {
        units: "kilometers"
    }) <= distance;
}

function isCovered(point, facilities, distance) {
    for (var i = 0; i < facilities.length; i++) {
        if (withinDistance(point, facilities[i], distance)) {
            return true;
        }
    }

    return false;
}

function calculateCoverage() {
    var distance = getDistance();
    var facilities = getFacilities();
    var key = getFacilityType() + "-" + distance;

    if (coverageCache[key]) {
        return coverageCache[key];
    }

    var coveredValues = [];
    var nationalPopulation = 0;
    var nationalCovered = 0;

    for (var i = 0; i < governorateStats.length; i++) {
        coveredValues.push(0);
    }

    for (var i = 0; i < populationCells.length; i++) {
        var cell = populationCells[i];

        nationalPopulation += cell.population;

        if (isCovered(cell.center, facilities, distance)) {
            nationalCovered += cell.population;

            if (cell.governorate != -1) {
                coveredValues[cell.governorate] += cell.population;
            }
        }
    }

    var result = {
        coveredValues: coveredValues,
        population: nationalPopulation,
        covered: nationalCovered
    };

    coverageCache[key] = result;

    return result;
}

function updateCoverageStatistics(result) {
    for (var i = 0; i < governorateStats.length; i++) {
        var item = governorateStats[i];

        item.covered = result.coveredValues[i];

        item.uncovered = Math.max(
            0,
            item.population - item.covered
        );

        item.coverage = 0;

        if (item.population > 0) {
            item.coverage =
                item.covered / item.population * 100;
        }
    }
}

function getSelectedStatistics(result) {
    var selected = governorateSelect.value;

    if (selected != "all") {
        return governorateStats[selected];
    }

    var coverage = 0;
    var ratio = 0;

    if (result.population > 0) {
        coverage =
            result.covered / result.population * 100;

        ratio =
            hospitals.length / result.population * 100000;
    }

    return {
        name: translate("egypt"),
        hospitals: hospitals.length,
        clinics: clinics.length,
        pharmacies: pharmacies.length,
        population: result.population,
        covered: result.covered,
        uncovered: Math.max(
            0,
            result.population - result.covered
        ),
        coverage: coverage,
        ratio: ratio
    };
}

function updateCards(item) {
    setResult("hospitalCount", formatNumber(item.hospitals));

    setResult("clinicCount", formatNumber(item.clinics));

    setResult("pharmacyCount", formatNumber(item.pharmacies));

    setResult("populationCount", formatNumber(item.population));

    setResult("coverageRate", item.coverage.toFixed(2) + "%");

    setResult("hospitalRatio", item.ratio.toFixed(2));
}

function createChart(id, configuration) {
    if (charts[id]) {
        charts[id].destroy();
    }

    charts[id] = new Chart(
        document.getElementById(id),
        configuration
    );
}

function drawFacilityChart(item) {
    createChart("facilityChart", {
        type: "doughnut",

        data: {
            labels: [
                translate("hospitals"),
                translate("clinics"),
                translate("pharmacies")
            ],

            datasets: [{
                data: [
                    item.hospitals,
                    item.clinics,
                    item.pharmacies
                ],

                backgroundColor: [
                    "#0d9488",
                    "#2563eb",
                    "#7c3aed"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function drawCoverageChart(item) {
    createChart("coverageChart", {
        type: "doughnut",

        data: {
            labels: [
                translate("coveredPopulation"),
                translate("uncoveredPopulation")
            ],

            datasets: [{
                data: [
                    Math.round(item.covered),
                    Math.round(item.uncovered)
                ],

                backgroundColor: [
                    "#22c55e",
                    "#ef4444"
                ],

                borderWidth: 2
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function drawGovernorateChart() {
    var labels = [];
    var hospitalValues = [];
    var clinicValues = [];
    var pharmacyValues = [];

    for (var i = 0; i < governorateStats.length; i++) {
        var item = governorateStats[i];

        labels.push(item.name);
        hospitalValues.push(item.hospitals);
        clinicValues.push(item.clinics);
        pharmacyValues.push(item.pharmacies);
    }

    createChart("governorateChart", {
        type: "bar",

        data: {
            labels: labels,

            datasets: [
                {
                    label: translate("hospitals"),
                    data: hospitalValues,
                    backgroundColor: "#0d9488",
                    borderRadius: 3
                },
                {
                    label: translate("clinics"),
                    data: clinicValues,
                    backgroundColor: "#2563eb",
                    borderRadius: 3
                },
                {
                    label: translate("pharmacies"),
                    data: pharmacyValues,
                    backgroundColor: "#7c3aed",
                    borderRadius: 3
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true
                },

                x: {
                    ticks: {
                        autoSkip: false,
                        maxRotation: 90,
                        minRotation: 45
                    }
                }
            },

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function drawGovernorateCoverageChart() {
    var labels = [];
    var coveredValues = [];
    var uncoveredValues = [];

    for (var i = 0; i < governorateStats.length; i++) {
        var item = governorateStats[i];

        labels.push(item.name);

        coveredValues.push(
            Number(item.coverage.toFixed(2))
        );

        if (item.population > 0) {
            uncoveredValues.push(
                Number((100 - item.coverage).toFixed(2))
            );
        } else {
            uncoveredValues.push(0);
        }
    }

    createChart("governorateCoverageChart", {
        type: "bar",

        data: {
            labels: labels,

            datasets: [
                {
                    label: translate("coveredPopulation"),
                    data: coveredValues,
                    backgroundColor: "#22c55e"
                },
                {
                    label: translate("uncoveredPopulation"),
                    data: uncoveredValues,
                    backgroundColor: "#ef4444"
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    stacked: true,

                    ticks: {
                        autoSkip: false,
                        maxRotation: 90,
                        minRotation: 45
                    }
                },

                y: {
                    stacked: true,
                    beginAtZero: true,
                    max: 100,

                    ticks: {
                        callback: function(value) {
                            return value + "%";
                        }
                    }
                }
            },

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

function drawHospitalRatioChart() {
    var items = governorateStats.filter(function(item) {
        return item.population > 0;
    });

    items.sort(function(a, b) {
        return b.ratio - a.ratio;
    });

    var labels = [];
    var values = [];

    var maximum = Math.min(items.length, 10);

    for (var i = 0; i < maximum; i++) {
        labels.push(items[i].name);

        values.push(
            Number(items[i].ratio.toFixed(2))
        );
    }

    createChart("hospitalRatioChart", {
        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: translate("hospitalsPer100k"),
                data: values,
                backgroundColor: "#0d9488",
                borderRadius: 5
            }]
        },

        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    beginAtZero: true
                }
            },

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function drawPriorityChart() {
    var items = governorateStats.slice();

    items.sort(function(a, b) {
        return b.uncovered - a.uncovered;
    });

    var labels = [];
    var values = [];

    var maximum = Math.min(items.length, 10);

    for (var i = 0; i < maximum; i++) {
        labels.push(items[i].name);

        values.push(
            Math.round(items[i].uncovered)
        );
    }

    createChart("priorityChart", {
        type: "bar",

        data: {
            labels: labels,

            datasets: [{
                label: translate("uncoveredPopulation"),
                data: values,
                backgroundColor: "#ef4444",
                borderRadius: 5
            }]
        },

        options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                x: {
                    beginAtZero: true
                }
            },

            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function getTableData() {
    var items = governorateStats.slice();

    var search = document
        .getElementById("searchGovernorate")
        .value.toLowerCase().trim();

    var sort = document.getElementById("sortSelect").value;

    if (search != "") {
        items = items.filter(function(item) {
            return item.name.toLowerCase().includes(search);
        });
    }

    items.sort(function(a, b) {
        if (sort == "name") {
            return a.name.localeCompare(b.name);
        } else {
            return b[sort] - a[sort];
        }
    });

    return items;
}

function addTableCell(row, value) {
    var cell = document.createElement("td");

    cell.textContent = value;

    row.appendChild(cell);

    return cell;
}

function showGovernorateTable() {
    var table = document.getElementById("governorateTable");

    table.innerHTML = "";

    var items = getTableData();

    for (var i = 0; i < items.length; i++) {
        var item = items[i];

        var row = document.createElement("tr");

        addTableCell(row, item.name);

        addTableCell(row, formatNumber(item.population));

        addTableCell(row, formatNumber(item.hospitals));

        addTableCell(row, formatNumber(item.clinics));

        addTableCell(row, formatNumber(item.pharmacies));

        addTableCell(
            row,
            item.population > 0 ? item.ratio.toFixed(2) : "--"
        );

        addTableCell(row, formatNumber(item.covered));

        addTableCell(row, formatNumber(item.uncovered));

        var coverageCell = addTableCell(
            row,
            item.population > 0
                ? item.coverage.toFixed(2) + "%"
                : "--"
        );

        if (item.population > 0) {
            if (item.coverage >= 75) {
                coverageCell.className = "high-coverage";
            } else if (item.coverage >= 50) {
                coverageCell.className = "medium-coverage";
            } else {
                coverageCell.className = "low-coverage";
            }
        }

        table.appendChild(row);
    }
}

function runAnalytics() {
    runButton.disabled = true;
    exportButton.disabled = true;
    analyticsReady = false;

    setResult("analyticsStatus", translate("loading"));

    setTimeout(function() {
        try {
            var result = calculateCoverage();

            updateCoverageStatistics(result);

            var selected = getSelectedStatistics(result);

            updateCards(selected);

            drawFacilityChart(selected);

            drawCoverageChart(selected);

            drawGovernorateChart();

            drawGovernorateCoverageChart();

            drawHospitalRatioChart();

            drawPriorityChart();

            showGovernorateTable();

            analyticsReady = true;

            exportButton.disabled = false;

            setResult(
                "analyticsStatus",
                translate("analysisComplete")
            );
        } catch (error) {
            console.log(error);

            setResult("analyticsStatus", translate("error"));
        }

        runButton.disabled = false;
    }, 100);
}

function escapeCSV(value) {
    var text = String(value);

    return '"' + text.replace(/"/g, '""') + '"';
}

function exportCSV() {
    if (!analyticsReady) {
        return;
    }

    var items = getTableData();

    var rows = [
        [
            "Governorate",
            "Estimated Population",
            "Hospitals",
            "Clinics",
            "Pharmacies",
            "Hospitals per 100000",
            "Covered Population",
            "Uncovered Population",
            "Coverage Rate",
            "Facility Type",
            "Coverage Distance km"
        ]
    ];

    for (var i = 0; i < items.length; i++) {
        var item = items[i];

        rows.push([
            item.name,
            Math.round(item.population),
            item.hospitals,
            item.clinics,
            item.pharmacies,
            item.population > 0 ? item.ratio.toFixed(2) : "",
            Math.round(item.covered),
            Math.round(item.uncovered),
            item.population > 0 ? item.coverage.toFixed(2) : "",
            getFacilityType(),
            getDistance()
        ]);
    }

    var csv = "";

    for (var i = 0; i < rows.length; i++) {
        var values = [];

        for (var j = 0; j < rows[i].length; j++) {
            values.push(escapeCSV(rows[i][j]));
        }

        csv += values.join(",") + "\n";
    }

    var blob = new Blob(
        ["\uFEFF" + csv],
        {
            type: "text/csv;charset=utf-8;"
        }
    );

    var url = URL.createObjectURL(blob);

    var link = document.createElement("a");

    link.href = url;

    link.download =
        "healthcare-analytics-" +
        getFacilityType() +
        "-" +
        getDistance() +
        "km.csv";

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    setTimeout(function() {
        URL.revokeObjectURL(url);
    }, 1000);
}

function invalidateAnalytics() {
    analyticsReady = false;
    exportButton.disabled = true;

    setResult("analyticsStatus", translate("runAnalysis"));
}

runButton.addEventListener("click", runAnalytics);

exportButton.addEventListener("click", exportCSV);

governorateSelect.addEventListener("change", function() {
    if (analyticsReady) {
        runAnalytics();
    }
});

document.getElementById("distanceSelect").addEventListener(
    "change",
    invalidateAnalytics
);

document.getElementById("facilityType").addEventListener(
    "change",
    invalidateAnalytics
);

document.getElementById("searchGovernorate").addEventListener(
    "input",
    function() {
        if (analyticsReady) {
            showGovernorateTable();
        }
    }
);

document.getElementById("sortSelect").addEventListener(
    "change",
    function() {
        if (analyticsReady) {
            showGovernorateTable();
        }
    }
);

setResult("analyticsStatus", translate("loading"));

Promise.all([
    loadData("hospitals.geojson"),
    loadData("clinics.geojson"),
    loadData("pharmacies.geojson"),
    loadData("governorates.geojson"),
    loadData("population-density.geojson")
]).then(function(data) {
    hospitals = data[0].features;
    clinics = data[1].features;
    pharmacies = data[2].features;
    governorates = data[3].features;
    populationData = data[4].features;

    initializeStatistics();

    fillGovernorates();

    countFacilities(hospitals, "hospitals");

    countFacilities(clinics, "clinics");

    countFacilities(pharmacies, "pharmacies");

    preparePopulation();

    calculateHospitalRatios();

    runAnalytics();
}).catch(function(error) {
    console.log(error);

    setResult("analyticsStatus", translate("error"));
});

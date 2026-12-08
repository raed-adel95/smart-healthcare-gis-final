
var map = L.map("map").setView([26.8, 30.8], 6);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
}).addTo(map);

var hospitals = [];
var clinics = [];
var pharmacies = [];
var governorates = [];
var districts = [];
var populationData = [];

var facilityGroup = L.layerGroup().addTo(map);
var bufferGroup = L.layerGroup().addTo(map);
var coveredGroup = L.layerGroup().addTo(map);
var uncoveredGroup = L.layerGroup().addTo(map);
var boundaryGroup = L.layerGroup().addTo(map);

var renderer = L.canvas();
var coverageChart = null;

var governorateSelect = document.getElementById("governorateSelect");
var districtSelect = document.getElementById("districtSelect");
var runButton = document.getElementById("runAnalysis");

runButton.disabled = true;

function loadData(file) {
    return fetch("data/" + file).then(function(response) {
        if (!response.ok) {
            throw new Error(file);
        }

        return response.json();
    });
}

function addOption(select, value, name) {
    var option = document.createElement("option");

    option.value = value;
    option.textContent = name;

    select.appendChild(option);
}

function fillGovernorates() {
    for (var i = 0; i < governorates.length; i++) {
        addOption(governorateSelect, i, governorates[i].properties.shapeName);
    }
}

function fillDistricts() {
    districtSelect.innerHTML = "";

    addOption(districtSelect, "all", translate("allDistricts"));

    districtSelect.options[0].setAttribute("data-lang", "allDistricts");

    var selected = governorateSelect.value;

    for (var i = 0; i < districts.length; i++) {
        var district = districts[i];

        if (selected == "all") {
            addOption(districtSelect, i, district.properties.shapeName);
        } else {
            var center = turf.pointOnFeature(district);

            if (turf.booleanPointInPolygon(center, governorates[selected])) {
                addOption(districtSelect, i, district.properties.shapeName);
            }
        }
    }
}

function getBoundary() {
    if (districtSelect.value != "all") {
        return districts[districtSelect.value];
    }

    if (governorateSelect.value != "all") {
        return governorates[governorateSelect.value];
    }

    return null;
}

function getFacilities() {
    var type = document.getElementById("facilityType").value;

    if (type == "hospital") {
        return hospitals;
    } else if (type == "clinic") {
        return clinics;
    } else {
        return pharmacies;
    }
}

function getDistance() {
    return Number(document.getElementById("distanceSelect").value);
}

function setResult(id, value) {
    document.getElementById(id).textContent = value;
}

function formatNumber(value) {
    return Math.round(value).toLocaleString();
}

function showBoundary(boundary) {
    boundaryGroup.clearLayers();

    if (boundary) {
        var layer = L.geoJSON(boundary, {
            style: {
                color: "#064e4b",
                weight: 2,
                fillOpacity: 0
            }
        }).addTo(boundaryGroup);

        map.fitBounds(layer.getBounds());
    } else {
        L.geoJSON(governorates, {
            style: {
                color: "#064e4b",
                weight: 1,
                fillOpacity: 0
            }
        }).addTo(boundaryGroup);

        resetMap();
    }
}

function showFacilities(facilities, distance) {
    facilityGroup.clearLayers();
    bufferGroup.clearLayers();

    for (var i = 0; i < facilities.length; i++) {
        var feature = facilities[i];
        var coordinates = feature.geometry.coordinates;

        var location = [coordinates[1], coordinates[0]];

        var marker = L.circleMarker(location, {
            radius: 5,
            color: "#ffffff",
            weight: 1,
            fillColor: "#064e4b",
            fillOpacity: 1,
            renderer: renderer
        });

        var name = document.createElement("span");

        name.textContent = feature.properties.name || translate("unnamed");

        marker.bindPopup(name);
        marker.addTo(facilityGroup);

        L.circle(location, {
            radius: distance * 1000,
            color: "#0d9488",
            weight: 1,
            fillOpacity: 0.05,
            interactive: false,
            renderer: renderer
        }).addTo(bufferGroup);
    }
}

function isCovered(center, facilities, distance) {
    var coordinates = center.geometry.coordinates;

    for (var i = 0; i < facilities.length; i++) {
        var facility = facilities[i];
        var location = facility.geometry.coordinates;

        if (Math.abs(coordinates[1] - location[1]) > distance / 110) {
            continue;
        }

        if (Math.abs(coordinates[0] - location[0]) > distance / 90) {
            continue;
        }

        var result = turf.distance(center, facility, {
            units: "kilometers"
        });

        if (result <= distance) {
            return true;
        }
    }

    return false;
}

function showCells(cells, group, color) {
    group.clearLayers();

    L.geoJSON(cells, {
        style: {
            color: color,
            weight: 0,
            fillColor: color,
            fillOpacity: 0.6
        },
        renderer: renderer,
        interactive: false
    }).addTo(group);
}

function runAnalysis() {
    runButton.disabled = true;

    setResult("analysisStatus", translate("loading"));

    setTimeout(calculateCoverage, 100);
}

function calculateCoverage() {
    var boundary = getBoundary();
    var facilities = getFacilities();
    var distance = getDistance();

    var total = 0;
    var covered = 0;
    var uncovered = 0;
    var facilityCount = 0;

    var coveredCells = [];
    var uncoveredCells = [];

    for (var i = 0; i < facilities.length; i++) {
        if (!boundary || turf.booleanPointInPolygon(facilities[i], boundary)) {
            facilityCount++;
        }
    }

    var bounds = null;

    if (boundary) {
        bounds = turf.bbox(boundary);
    }

    for (var i = 0; i < populationData.length; i++) {
        var feature = populationData[i];
        var center = turf.centroid(feature);
        var coordinates = center.geometry.coordinates;

        if (boundary) {
            if (coordinates[0] < bounds[0] ||
                coordinates[1] < bounds[1] ||
                coordinates[0] > bounds[2] ||
                coordinates[1] > bounds[3]) {
                continue;
            }

            if (!turf.booleanPointInPolygon(center, boundary)) {
                continue;
            }
        }

        var population = Number(feature.properties.population);

        total += population;

        if (isCovered(center, facilities, distance)) {
            covered += population;
            coveredCells.push(feature);
        } else {
            uncovered += population;
            uncoveredCells.push(feature);
        }
    }

    var rate = 0;

    if (total > 0) {
        rate = covered / total * 100;
    }

    showCells(coveredCells, coveredGroup, "#22c55e");
    showCells(uncoveredCells, uncoveredGroup, "#ef4444");

    showFacilities(facilities, distance);
    showBoundary(boundary);

    updateResults(total, covered, uncovered, rate, facilityCount, distance, boundary);

    drawChart(covered, uncovered);

    setResult("analysisStatus", translate("analysisComplete"));

    runButton.disabled = false;
}

function updateResults(total, covered, uncovered, rate, count, distance, boundary) {
    var area = translate("egypt");

    if (boundary) {
        area = boundary.properties.shapeName;
    }

    var type = document.getElementById("facilityType").value;

    setResult("totalPopulation", formatNumber(total));
    setResult("coveredPopulation", formatNumber(covered));
    setResult("uncoveredPopulation", formatNumber(uncovered));
    setResult("coverageRate", rate.toFixed(2) + "%");

    setResult("resultArea", area);
    setResult("resultType", translate(type));
    setResult("resultFacilities", formatNumber(count));
    setResult("resultDistance", distance + " km");
    setResult("resultCovered", formatNumber(covered));
    setResult("resultUncovered", formatNumber(uncovered));
    setResult("resultRate", rate.toFixed(2) + "%");
}

function drawChart(covered, uncovered) {
    if (coverageChart) {
        coverageChart.destroy();
    }

    coverageChart = new Chart(
        document.getElementById("coverageChart"),
        {
            type: "doughnut",
            data: {
                labels: [
                    translate("coveredPopulation"),
                    translate("uncoveredPopulation")
                ],
                datasets: [{
                    data: [
                        Math.round(covered),
                        Math.round(uncovered)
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
        }
    );
}

function controlLayer(id, group) {
    var checkbox = document.getElementById(id);

    checkbox.addEventListener("change", function() {
        if (checkbox.checked) {
            map.addLayer(group);
        } else {
            map.removeLayer(group);
        }
    });
}

function resetMap() {
    map.setView([26.8, 30.8], 6);
}

function clearAnalysis() {
    facilityGroup.clearLayers();
    bufferGroup.clearLayers();
    coveredGroup.clearLayers();
    uncoveredGroup.clearLayers();

    var ids = [
        "totalPopulation",
        "coveredPopulation",
        "uncoveredPopulation",
        "coverageRate",
        "resultArea",
        "resultType",
        "resultFacilities",
        "resultDistance",
        "resultCovered",
        "resultUncovered",
        "resultRate"
    ];

    for (var i = 0; i < ids.length; i++) {
        setResult(ids[i], "--");
    }

    setResult("analysisStatus", "");

    if (coverageChart) {
        coverageChart.destroy();
        coverageChart = null;
    }

    showBoundary(getBoundary());
}

controlLayer("facilityLayer", facilityGroup);
controlLayer("bufferLayer", bufferGroup);
controlLayer("coveredLayer", coveredGroup);
controlLayer("uncoveredLayer", uncoveredGroup);

document.getElementById("resetMap").addEventListener("click", resetMap);
document.getElementById("clearAnalysis").addEventListener("click", clearAnalysis);
document.getElementById("runAnalysis").addEventListener("click", runAnalysis);

governorateSelect.addEventListener("change", function() {
    fillDistricts();
    clearAnalysis();
});

districtSelect.addEventListener("change", clearAnalysis);

document.getElementById("facilityType").addEventListener("change", clearAnalysis);
document.getElementById("distanceSelect").addEventListener("change", clearAnalysis);

Promise.all([
    loadData("hospitals.geojson"),
    loadData("clinics.geojson"),
    loadData("pharmacies.geojson"),
    loadData("governorates.geojson"),
    loadData("districts.geojson"),
    loadData("population-density.geojson")
]).then(function(data) {
    hospitals = data[0].features;
    clinics = data[1].features;
    pharmacies = data[2].features;
    governorates = data[3].features;
    districts = data[4].features;
    populationData = data[5].features;

    fillGovernorates();
    fillDistricts();
    showBoundary(null);

    runButton.disabled = false;
}).catch(function(error) {
    console.log(error);
    setResult("analysisStatus", translate("error"));
});


var map = L.map("map").setView([26.8, 30.8], 6);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19
}).addTo(map);

var hospitals = [];
var governorates = [];
var districts = [];
var populationData = [];

var studyCells = [];
var coveredCells = [];
var uncoveredCells = [];
var candidates = [];

var totalPopulation = 0;
var coveredPopulation = 0;
var uncoveredPopulation = 0;
var currentCoverage = 0;

var planningComplete = false;

var hospitalGroup = L.layerGroup().addTo(map);
var coveredGroup = L.layerGroup().addTo(map);
var uncoveredGroup = L.layerGroup().addTo(map);
var candidateGroup = L.layerGroup().addTo(map);
var simulationGroup = L.layerGroup().addTo(map);
var boundaryGroup = L.layerGroup().addTo(map);

var renderer = L.canvas();

var governorateSelect = document.getElementById("governorateSelect");
var districtSelect = document.getElementById("districtSelect");
var runButton = document.getElementById("runPlanning");

runButton.disabled = true;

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

function addOption(select, value, name) {
    var option = document.createElement("option");

    option.value = value;
    option.textContent = name;

    select.appendChild(option);
}

function fillGovernorates() {
    for (var i = 0; i < governorates.length; i++) {
        addOption(
            governorateSelect,
            i,
            governorates[i].properties.shapeName
        );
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

function getDistance() {
    return Number(document.getElementById("distanceSelect").value);
}

function getMinimumDistance() {
    return Number(document.getElementById("minimumDistance").value);
}

function getCandidateLimit() {
    return Number(document.getElementById("candidateLimit").value);
}

function resetMap() {
    map.setView([26.8, 30.8], 6);
}

function showBoundary(boundary) {
    boundaryGroup.clearLayers();

    if (boundary) {
        var layer = L.geoJSON(boundary, {
            style: {
                color: "#064e4b",
                weight: 2,
                fillOpacity: 0
            },
            interactive: false
        }).addTo(boundaryGroup);

        map.fitBounds(layer.getBounds());
    } else {
        L.geoJSON(governorates, {
            style: {
                color: "#064e4b",
                weight: 1,
                fillOpacity: 0
            },
            interactive: false
        }).addTo(boundaryGroup);

        resetMap();
    }
}

function showHospitals() {
    hospitalGroup.clearLayers();

    for (var i = 0; i < hospitals.length; i++) {
        var hospital = hospitals[i];
        var coordinates = hospital.geometry.coordinates;

        var marker = L.circleMarker(
            [coordinates[1], coordinates[0]],
            {
                radius: 5,
                color: "#ffffff",
                weight: 1,
                fillColor: "#064e4b",
                fillOpacity: 1,
                renderer: renderer
            }
        );

        var name = document.createElement("span");

        name.textContent = hospital.properties.name || translate("unnamed");

        marker.bindPopup(name);

        marker.addTo(hospitalGroup);
    }
}

function calculateDistance(first, second) {
    return turf.distance(first, second, {
        units: "kilometers"
    });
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

    return calculateDistance(first, second) <= distance;
}

function isCovered(point, distance) {
    for (var i = 0; i < hospitals.length; i++) {
        if (withinDistance(point, hospitals[i], distance)) {
            return true;
        }
    }

    return false;
}

function nearestHospitalDistance(point) {
    var minimum = Infinity;

    for (var i = 0; i < hospitals.length; i++) {
        var distance = calculateDistance(point, hospitals[i]);

        if (distance < minimum) {
            minimum = distance;
        }
    }

    return minimum;
}

function prepareStudyArea(boundary) {
    studyCells = [];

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

        if (population > 0) {
            studyCells.push({
                feature: feature,
                center: center,
                population: population
            });
        }
    }
}

function calculateCurrentCoverage() {
    totalPopulation = 0;
    coveredPopulation = 0;
    uncoveredPopulation = 0;

    coveredCells = [];
    uncoveredCells = [];

    var distance = getDistance();

    for (var i = 0; i < studyCells.length; i++) {
        var cell = studyCells[i];

        totalPopulation += cell.population;

        if (isCovered(cell.center, distance)) {
            coveredPopulation += cell.population;
            coveredCells.push(cell);
        } else {
            uncoveredPopulation += cell.population;
            uncoveredCells.push(cell);
        }
    }

    currentCoverage = 0;

    if (totalPopulation > 0) {
        currentCoverage = coveredPopulation / totalPopulation * 100;
    }
}

function showCells(cells, group, color) {
    group.clearLayers();

    var features = [];

    for (var i = 0; i < cells.length; i++) {
        features.push(cells[i].feature);
    }

    L.geoJSON(features, {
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

function calculateAdditionalPopulation(point) {
    var additional = 0;
    var distance = getDistance();

    for (var i = 0; i < uncoveredCells.length; i++) {
        var cell = uncoveredCells[i];

        if (withinDistance(point, cell.center, distance)) {
            additional += cell.population;
        }
    }

    return additional;
}

function findCandidates() {
    candidates = [];

    var minimumDistance = getMinimumDistance();

    var sortedCells = uncoveredCells.slice();

    sortedCells.sort(function(a, b) {
        return b.population - a.population;
    });

    var maximum = Math.min(sortedCells.length, 200);

    for (var i = 0; i < maximum; i++) {
        var cell = sortedCells[i];
        var point = cell.center;

        var nearest = nearestHospitalDistance(point);

        if (nearest < minimumDistance) {
            continue;
        }

        var additional = calculateAdditionalPopulation(point);

        var improvement = 0;

        if (totalPopulation > 0) {
            improvement = additional / totalPopulation * 100;
        }

        candidates.push({
            point: point,
            population: cell.population,
            nearest: nearest,
            additional: additional,
            improvement: improvement
        });
    }

    candidates.sort(function(a, b) {
        return b.additional - a.additional;
    });

    var selected = [];
    var separation = getDistance() / 2;

    for (var i = 0; i < candidates.length; i++) {
        var candidate = candidates[i];
        var valid = true;

        for (var j = 0; j < selected.length; j++) {
            var distance = calculateDistance(
                candidate.point,
                selected[j].point
            );

            if (distance < separation) {
                valid = false;
                break;
            }
        }

        if (valid) {
            selected.push(candidate);
        }

        if (selected.length >= getCandidateLimit()) {
            break;
        }
    }

    candidates = selected;
}

function showCandidatePopup(marker, candidate, rank) {
    marker.bindPopup(function() {
        var content = document.createElement("div");

        var title = document.createElement("strong");

        title.textContent = translate("candidateLocations") + " " + rank;

        content.appendChild(title);

        var population = document.createElement("p");

        population.textContent =
            translate("additionalPopulation") + ": " +
            formatNumber(candidate.additional);

        content.appendChild(population);

        var improvement = document.createElement("p");

        improvement.textContent =
            translate("potentialImprovement") + ": +" +
            candidate.improvement.toFixed(2) + " pp";

        content.appendChild(improvement);

        var button = document.createElement("button");

        button.className = "primary-button";
        button.textContent = translate("simulate");

        button.onclick = function() {
            simulateLocation(candidate.point);
            map.closePopup();
        };

        content.appendChild(button);

        return content;
    });
}

function showCandidates() {
    candidateGroup.clearLayers();

    for (var i = 0; i < candidates.length; i++) {
        var candidate = candidates[i];
        var coordinates = candidate.point.geometry.coordinates;

        var icon = L.divIcon({
            className: "candidate-icon",
            html: "<span>" + (i + 1) + "</span>",
            iconSize: [30, 30],
            iconAnchor: [15, 15]
        });

        var marker = L.marker(
            [coordinates[1], coordinates[0]],
            {
                icon: icon
            }
        );

        showCandidatePopup(marker, candidate, i + 1);

        marker.addTo(candidateGroup);
    }
}

function addTableCell(row, value) {
    var cell = document.createElement("td");

    cell.textContent = value;

    row.appendChild(cell);
}

function createCandidateButton(index) {
    var button = document.createElement("button");

    button.className = "table-button";
    button.textContent = translate("simulate");
    button.setAttribute("data-lang", "simulate");

    button.onclick = function() {
        simulateLocation(candidates[index].point);
    };

    return button;
}

function showCandidateTable() {
    var table = document.getElementById("candidateTable");

    table.innerHTML = "";

    for (var i = 0; i < candidates.length; i++) {
        var candidate = candidates[i];
        var coordinates = candidate.point.geometry.coordinates;

        var row = document.createElement("tr");

        addTableCell(row, i + 1);
        addTableCell(row, coordinates[1].toFixed(5));
        addTableCell(row, coordinates[0].toFixed(5));
        addTableCell(row, candidate.nearest.toFixed(2) + " km");
        addTableCell(row, formatNumber(candidate.additional));
        addTableCell(row, "+" + candidate.improvement.toFixed(2) + " pp");

        var action = document.createElement("td");

        action.appendChild(createCandidateButton(i));

        row.appendChild(action);

        table.appendChild(row);
    }
}

function updatePlanningResults() {
    var improvement = 0;

    if (candidates.length > 0) {
        improvement = candidates[0].improvement;
    }

    setResult("currentCoverage", currentCoverage.toFixed(2) + "%");

    setResult("uncoveredPopulation", formatNumber(uncoveredPopulation));

    setResult("candidateCount", candidates.length);

    setResult("potentialImprovement", "+" + improvement.toFixed(2) + " pp");
}

function runPlanning() {
    runButton.disabled = true;

    planningComplete = false;

    setResult("planningStatus", translate("loading"));

    setTimeout(function() {
        try {
            calculatePlanning();
        } catch (error) {
            console.log(error);
            setResult("planningStatus", translate("error"));
        }

        runButton.disabled = false;
    }, 100);
}

function calculatePlanning() {
    if (typeof clearSimulation == "function") {
        clearSimulation();
    }

    var boundary = getBoundary();

    prepareStudyArea(boundary);

    calculateCurrentCoverage();

    findCandidates();

    showCells(coveredCells, coveredGroup, "#22c55e");

    showCells(uncoveredCells, uncoveredGroup, "#ef4444");

    showBoundary(boundary);

    showHospitals();

    showCandidates();

    showCandidateTable();

    updatePlanningResults();

    planningComplete = true;

    if (candidates.length > 0) {
        setResult("planningStatus", translate("analysisComplete"));
    } else {
        setResult("planningStatus", translate("noCandidates"));
    }
}

function clearPlanning() {
    planningComplete = false;

    studyCells = [];
    coveredCells = [];
    uncoveredCells = [];
    candidates = [];

    totalPopulation = 0;
    coveredPopulation = 0;
    uncoveredPopulation = 0;
    currentCoverage = 0;

    coveredGroup.clearLayers();
    uncoveredGroup.clearLayers();
    candidateGroup.clearLayers();
    simulationGroup.clearLayers();

    document.getElementById("candidateTable").innerHTML = "";

    setResult("currentCoverage", "--");
    setResult("uncoveredPopulation", "--");
    setResult("candidateCount", "--");
    setResult("potentialImprovement", "--");
    setResult("planningStatus", "");

    if (typeof clearSimulation == "function") {
        clearSimulation();
    }

    showBoundary(getBoundary());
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

controlLayer("hospitalLayer", hospitalGroup);
controlLayer("coveredLayer", coveredGroup);
controlLayer("uncoveredLayer", uncoveredGroup);
controlLayer("candidateLayer", candidateGroup);
controlLayer("simulationLayer", simulationGroup);

document.getElementById("resetMap").addEventListener("click", resetMap);

document.getElementById("runPlanning").addEventListener("click", runPlanning);

document.getElementById("clearPlanning").addEventListener("click", clearPlanning);

governorateSelect.addEventListener("change", function() {
    fillDistricts();
    clearPlanning();
});

districtSelect.addEventListener("change", clearPlanning);

document.getElementById("distanceSelect").addEventListener("change", clearPlanning);

document.getElementById("minimumDistance").addEventListener("change", clearPlanning);

document.getElementById("candidateLimit").addEventListener("change", clearPlanning);

Promise.all([
    loadData("hospitals.geojson"),
    loadData("governorates.geojson"),
    loadData("districts.geojson"),
    loadData("population-density.geojson")
]).then(function(data) {
    hospitals = data[0].features;
    governorates = data[1].features;
    districts = data[2].features;
    populationData = data[3].features;

    fillGovernorates();

    fillDistricts();

    showBoundary(null);

    showHospitals();

    runButton.disabled = false;
}).catch(function(error) {
    console.log(error);
    setResult("planningStatus", translate("error"));
});

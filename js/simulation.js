
var selectingLocation = false;
var simulationChart = null;
var simulatedPoint = null;
var newlyCoveredCells = [];

function selectCustomLocation() {
    if (!planningComplete) {
        setResult("simulationStatus", translate("runPlanningFirst"));
        return;
    }

    selectingLocation = true;

    map.getContainer().style.cursor = "crosshair";

    setResult("simulationStatus", translate("clickMapLocation"));
}

function stopSelectingLocation() {
    selectingLocation = false;

    map.getContainer().style.cursor = "";
}

function validateLocation(point) {
    var boundary = getBoundary();

    if (boundary) {
        return turf.booleanPointInPolygon(point, boundary);
    }

    for (var i = 0; i < governorates.length; i++) {
        if (turf.booleanPointInPolygon(point, governorates[i])) {
            return true;
        }
    }

    return false;
}

function simulateLocation(point) {
    if (!planningComplete) {
        setResult("simulationStatus", translate("runPlanningFirst"));
        return;
    }

    if (!validateLocation(point)) {
        setResult("simulationStatus", translate("outsideStudyArea"));
        return;
    }

    var nearest = nearestHospitalDistance(point);

    if (nearest < getMinimumDistance()) {
        setResult("simulationStatus", translate("locationTooClose"));
        return;
    }

    clearSimulation();

    simulatedPoint = point;

    var distance = getDistance();
    var additional = 0;

    newlyCoveredCells = [];

    for (var i = 0; i < uncoveredCells.length; i++) {
        var cell = uncoveredCells[i];

        if (withinDistance(point, cell.center, distance)) {
            additional += cell.population;

            newlyCoveredCells.push(cell);
        }
    }

    var newCovered = coveredPopulation + additional;
    var remaining = Math.max(0, totalPopulation - newCovered);

    var newCoverage = 0;

    if (totalPopulation > 0) {
        newCoverage = newCovered / totalPopulation * 100;
    }

    var improvement = newCoverage - currentCoverage;

    showSimulation(point, distance);

    updateSimulationResults(
        additional,
        remaining,
        newCoverage,
        improvement
    );

    drawSimulationChart(currentCoverage, newCoverage);

    setResult("simulationStatus", translate("simulationComplete"));

    stopSelectingLocation();
}

function showSimulation(point, distance) {
    simulationGroup.clearLayers();

    var features = [];

    for (var i = 0; i < newlyCoveredCells.length; i++) {
        features.push(newlyCoveredCells[i].feature);
    }

    L.geoJSON(features, {
        style: {
            color: "#2563eb",
            weight: 0,
            fillColor: "#2563eb",
            fillOpacity: 0.75
        },
        renderer: renderer,
        interactive: false
    }).addTo(simulationGroup);

    var coordinates = point.geometry.coordinates;

    var location = [
        coordinates[1],
        coordinates[0]
    ];

    L.circle(location, {
        radius: distance * 1000,
        color: "#2563eb",
        weight: 2,
        dashArray: "6 5",
        fillColor: "#2563eb",
        fillOpacity: 0.08,
        interactive: false,
        renderer: renderer
    }).addTo(simulationGroup);

    var icon = L.divIcon({
        className: "simulation-icon",
        html: '<i class="fa-solid fa-hospital"></i>',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
    });

    var marker = L.marker(location, {
        icon: icon
    });

    marker.bindPopup(function() {
        var content = document.createElement("div");

        var title = document.createElement("strong");

        title.textContent = translate("simulatedHospital");

        content.appendChild(title);

        var latitude = document.createElement("p");

        latitude.textContent =
            translate("latitude") + ": " +
            coordinates[1].toFixed(5);

        content.appendChild(latitude);

        var longitude = document.createElement("p");

        longitude.textContent =
            translate("longitude") + ": " +
            coordinates[0].toFixed(5);

        content.appendChild(longitude);

        return content;
    });

    marker.addTo(simulationGroup);

    document.getElementById("simulationLayer").checked = true;

    map.addLayer(simulationGroup);

    map.setView(location, Math.max(map.getZoom(), 10));

    marker.openPopup();
}

function updateSimulationResults(
    additional,
    remaining,
    newCoverage,
    improvement
) {
    setResult(
        "simulationTotal",
        formatNumber(totalPopulation)
    );

    setResult(
        "beforeCoverage",
        currentCoverage.toFixed(2) + "%"
    );

    setResult(
        "afterCoverage",
        newCoverage.toFixed(2) + "%"
    );

    setResult(
        "additionalPopulation",
        formatNumber(additional)
    );

    setResult(
        "remainingUncovered",
        formatNumber(remaining)
    );

    setResult(
        "coverageImprovement",
        "+" + improvement.toFixed(2) + " pp"
    );
}

function drawSimulationChart(before, after) {
    if (simulationChart) {
        simulationChart.destroy();
    }

    simulationChart = new Chart(
        document.getElementById("simulationChart"),
        {
            type: "bar",

            data: {
                labels: [
                    translate("currentCoverage"),
                    translate("newCoverage")
                ],

                datasets: [{
                    label: translate("coverageRate"),

                    data: [
                        Number(before.toFixed(2)),
                        Number(after.toFixed(2))
                    ],

                    backgroundColor: [
                        "#64748b",
                        "#0d9488"
                    ],

                    borderRadius: 6,

                    maxBarThickness: 100
                }]
            },

            options: {
                responsive: true,

                maintainAspectRatio: false,

                scales: {
                    y: {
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
                        display: false
                    },

                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.raw + "%";
                            }
                        }
                    }
                }
            }
        }
    );
}

function clearSimulation() {
    stopSelectingLocation();

    simulatedPoint = null;

    newlyCoveredCells = [];

    simulationGroup.clearLayers();

    var ids = [
        "simulationTotal",
        "beforeCoverage",
        "afterCoverage",
        "additionalPopulation",
        "remainingUncovered",
        "coverageImprovement"
    ];

    for (var i = 0; i < ids.length; i++) {
        setResult(ids[i], "--");
    }

    setResult("simulationStatus", "");

    if (simulationChart) {
        simulationChart.destroy();

        simulationChart = null;
    }
}

map.on("click", function(event) {
    if (!selectingLocation) {
        return;
    }

    var point = turf.point([
        event.latlng.lng,
        event.latlng.lat
    ]);

    simulateLocation(point);
});

document.getElementById("customLocation").addEventListener(
    "click",
    selectCustomLocation
);

document.getElementById("clearSimulation").addEventListener(
    "click",
    clearSimulation
);

document.addEventListener("keydown", function(event) {
    if (event.key == "Escape") {
        stopSelectingLocation();

        setResult("simulationStatus", "");
    }
});

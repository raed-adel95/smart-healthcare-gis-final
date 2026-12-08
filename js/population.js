
var populationData = [];
var totalPopulation = 0;
var populationGroup = L.layerGroup();

function calculatePopulation() {
    totalPopulation = 0;

    for (var i = 0; i < populationData.length; i++) {
        totalPopulation += populationData[i].properties.population;
    }

    document.getElementById("populationCount").textContent =
        Math.round(totalPopulation).toLocaleString();
}

function getDensityColor(density) {
    if (density >= 10000) {
        return "#991b1b";
    } else if (density >= 5000) {
        return "#dc2626";
    } else if (density >= 1000) {
        return "#f97316";
    } else if (density >= 100) {
        return "#facc15";
    } else if (density >= 10) {
        return "#86efac";
    } else {
        return "#dcfce7";
    }
}

function populationStyle(feature) {
    return {
        fillColor: getDensityColor(feature.properties.density),
        color: "#64748b",
        weight: 0.2,
        fillOpacity: 0.65
    };
}

function populationPopup(feature, layer) {
    layer.bindPopup(function() {
        var properties = feature.properties;

        var population = Math.round(properties.population);
        var density = Math.round(properties.density);
        var area = properties.area_km2.toFixed(2);

        return "<b>" + translate("density") + "</b><br>" +
            translate("population") + ": " + population.toLocaleString() + "<br>" +
            translate("density") + ": " + density.toLocaleString() + " / km²<br>" +
            translate("area") + ": " + area + " km²<br>" +
            "Source: WorldPop 2025";
    });
}

function showPopulation() {
    populationGroup.clearLayers();

    if (!document.getElementById("populationLayer").checked) {
        return;
    }

    if (map.getZoom() < 8) {
        return;
    }

    var bounds = map.getBounds();
    var visibleCells = [];

    for (var i = 0; i < populationData.length; i++) {
        var feature = populationData[i];
        var coordinates = feature.geometry.coordinates[0];

        var cellBounds = L.latLngBounds(
            [coordinates[0][1], coordinates[0][0]],
            [coordinates[2][1], coordinates[2][0]]
        );

        if (bounds.intersects(cellBounds)) {
            visibleCells.push(feature);
        }
    }

    L.geoJSON(visibleCells, {
        style: populationStyle,
        onEachFeature: populationPopup,
        renderer: mapRenderer
    }).addTo(populationGroup);
}

function controlPopulation() {
    var checkbox = document.getElementById("populationLayer");

    if (checkbox.checked) {
        map.addLayer(populationGroup);

        if (map.getZoom() < 8) {
            map.setZoom(8);
        }

        showPopulation();
    } else {
        map.removeLayer(populationGroup);
        populationGroup.clearLayers();
    }
}

document.getElementById("populationLayer").addEventListener(
    "change",
    controlPopulation
);

map.on("moveend", showPopulation);

var populationReady = loadData("population-density.geojson")
    .then(function(data) {
        populationData = data.features;

        calculatePopulation();

        if (document.getElementById("populationLayer").checked) {
            controlPopulation();
        }
    });

populationReady.catch(function(error) {
    console.log(error);
    alert(translate("error"));
});

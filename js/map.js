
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

var hospitalGroup = L.layerGroup().addTo(map);
var clinicGroup = L.layerGroup().addTo(map);
var pharmacyGroup = L.layerGroup();
var governorateGroup = L.layerGroup().addTo(map);
var districtGroup = L.layerGroup();

var mapRenderer = L.canvas();

function loadData(file) {
    return fetch("data/" + file).then(function(response) {
        if (!response.ok) {
            throw new Error(file);
        }

        return response.json();
    });
}

function createFacilities(data, group, color, type) {
    group.clearLayers();

    for (var i = 0; i < data.length; i++) {
        var feature = data[i];
        var coordinates = feature.geometry.coordinates;

        var marker = L.circleMarker(
            [coordinates[1], coordinates[0]],
            {
                radius: 5,
                color: "#ffffff",
                weight: 1,
                fillColor: color,
                fillOpacity: 0.9,
                renderer: mapRenderer
            }
        );

        addFacilityPopup(marker, feature, type);

        group.addLayer(marker);
    }
}

function addFacilityPopup(marker, feature, type) {
    marker.bindPopup(function() {
        var properties = feature.properties;
        var name = properties.name;

        if (language == "ar" && properties["name:ar"]) {
            name = properties["name:ar"];
        }

        if (language == "en" && properties["name:en"]) {
            name = properties["name:en"];
        }

        if (!name) {
            name = translate("unnamed");
        }

        var content = document.createElement("div");

        var title = document.createElement("strong");
        title.textContent = name;
        content.appendChild(title);

        var facilityType = document.createElement("p");
        facilityType.textContent = translate("type") + ": " + translate(type);
        content.appendChild(facilityType);

        var governorate = document.createElement("p");
        governorate.textContent = translate("governorate") + ": " + (properties.governorate || translate("unknown"));
        content.appendChild(governorate);

        var district = document.createElement("p");
        district.textContent = translate("district") + ": " + (properties.district || translate("unknown"));
        content.appendChild(district);

        return content;
    });
}

function createBoundaries(data, group, color, weight) {
    group.clearLayers();

    L.geoJSON(data, {
        style: {
            color: color,
            weight: weight,
            fillOpacity: 0,
            interactive: false
        }
    }).addTo(group);
}

function showFacilities() {
    createFacilities(hospitals, hospitalGroup, "#0d9488", "hospital");
    createFacilities(clinics, clinicGroup, "#2563eb", "clinic");
    createFacilities(pharmacies, pharmacyGroup, "#7c3aed", "pharmacy");
}

function showBoundaries() {
    createBoundaries(governorates, governorateGroup, "#064e4b", 1.5);
    createBoundaries(districts, districtGroup, "#64748b", 0.7);
}

function updateCounts() {
    document.getElementById("hospitalCount").textContent = hospitals.length.toLocaleString();
    document.getElementById("clinicCount").textContent = clinics.length.toLocaleString();
    document.getElementById("pharmacyCount").textContent = pharmacies.length.toLocaleString();
    document.getElementById("governorateCount").textContent = governorates.length.toLocaleString();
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
controlLayer("clinicLayer", clinicGroup);
controlLayer("pharmacyLayer", pharmacyGroup);
controlLayer("governorateLayer", governorateGroup);
controlLayer("districtLayer", districtGroup);

function resetMap() {
    map.setView([26.8, 30.8], 6);
}

document.getElementById("resetMap").addEventListener("click", resetMap);

var mapReady = Promise.all([
    loadData("hospitals.geojson"),
    loadData("clinics.geojson"),
    loadData("pharmacies.geojson"),
    loadData("governorates.geojson"),
    loadData("districts.geojson")
]).then(function(data) {
    hospitals = data[0].features;
    clinics = data[1].features;
    pharmacies = data[2].features;
    governorates = data[3].features;
    districts = data[4].features;

    showBoundaries();
    showFacilities();
    updateCounts();
});

mapReady.catch(function(error) {
    console.log(error);
    alert(translate("error"));
});

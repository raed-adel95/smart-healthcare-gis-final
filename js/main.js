
var governorateSelect = document.getElementById("governorateSelect");
var districtSelect = document.getElementById("districtSelect");

function addOption(select, value, name) {
    var option = document.createElement("option");

    option.value = value;
    option.textContent = name;

    select.appendChild(option);
}

function fillGovernorates() {
    for (var i = 0; i < governorates.length; i++) {
        var name = governorates[i].properties.shapeName;

        addOption(governorateSelect, name, name);
    }
}

function fillDistricts() {
    districtSelect.innerHTML = "";

    addOption(districtSelect, "all", translate("allDistricts"));

    districtSelect.options[0].setAttribute("data-lang", "allDistricts");

    var governorate = governorateSelect.value;
    var boundary = findBoundary(governorates, governorate);

    for (var i = 0; i < districts.length; i++) {
        var district = districts[i];

        if (governorate == "all") {
            addOption(districtSelect, district.properties.shapeName, district.properties.shapeName);
        } else if (boundary) {
            var center = turf.pointOnFeature(district);

            if (turf.booleanPointInPolygon(center, boundary)) {
                addOption(districtSelect, district.properties.shapeName, district.properties.shapeName);
            }
        }
    }
}

function findBoundary(data, name) {
    for (var i = 0; i < data.length; i++) {
        if (data[i].properties.shapeName == name) {
            return data[i];
        }
    }

    return null;
}

function filterFacilities(data, boundary) {
    var result = [];

    for (var i = 0; i < data.length; i++) {
        if (!boundary || turf.booleanPointInPolygon(data[i], boundary)) {
            result.push(data[i]);
        }
    }

    return result;
}

function filterPopulation(boundary) {
    if (!boundary) {
        return totalPopulation;
    }

    var population = 0;

    for (var i = 0; i < populationData.length; i++) {
        var feature = populationData[i];
        var center = turf.centroid(feature);

        if (turf.booleanPointInPolygon(center, boundary)) {
            population += feature.properties.population;
        }
    }

    return population;
}

function applyFilters() {
    var governorate = governorateSelect.value;
    var district = districtSelect.value;

    var boundary = null;

    if (district != "all") {
        boundary = findBoundary(districts, district);
    } else if (governorate != "all") {
        boundary = findBoundary(governorates, governorate);
    }

    var filteredHospitals = filterFacilities(hospitals, boundary);
    var filteredClinics = filterFacilities(clinics, boundary);
    var filteredPharmacies = filterFacilities(pharmacies, boundary);

    createFacilities(filteredHospitals, hospitalGroup, "#0d9488", "hospital");
    createFacilities(filteredClinics, clinicGroup, "#2563eb", "clinic");
    createFacilities(filteredPharmacies, pharmacyGroup, "#7c3aed", "pharmacy");

    document.getElementById("hospitalCount").textContent =
        filteredHospitals.length.toLocaleString();

    document.getElementById("clinicCount").textContent =
        filteredClinics.length.toLocaleString();

    document.getElementById("pharmacyCount").textContent =
        filteredPharmacies.length.toLocaleString();

    document.getElementById("populationCount").textContent =
        Math.round(filterPopulation(boundary)).toLocaleString();

    if (boundary) {
        var selectedArea = L.geoJSON(boundary);

        map.fitBounds(selectedArea.getBounds());
    } else {
        resetMap();
    }

    if (governorate == "all" && district == "all") {
        document.getElementById("governorateCount").textContent =
            governorates.length;
    } else {
        document.getElementById("governorateCount").textContent = 1;
    }
}

function resetFilters() {
    governorateSelect.value = "all";

    fillDistricts();

    districtSelect.value = "all";

    applyFilters();
}

Promise.all([mapReady, populationReady]).then(function() {
    fillGovernorates();
    fillDistricts();

    governorateSelect.addEventListener("change", function() {
        fillDistricts();
        applyFilters();
    });

    districtSelect.addEventListener("change", applyFilters);

    document.getElementById("resetButton").addEventListener(
        "click",
        resetFilters
    );
}).catch(function(error) {
    console.log(error);
});

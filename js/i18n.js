
var language = localStorage.getItem("language") || "en";

var translations = {
    en: {
        subtitle: "Healthcare Accessibility and Facility Planning",
        home: "Home",
        accessibility: "Accessibility",
        planning: "Facility Planning",
        analytics: "Analytics",
        about: "About",
        title: "Healthcare Overview",
        description: "Explore healthcare facilities and population distribution across Egypt.",
        egypt: "Egypt",
        hospitals: "Hospitals",
        clinics: "Clinics",
        pharmacies: "Pharmacies",
        population: "Estimated Population",
        governorates: "Governorates",
        filters: "Geographic Filters",
        governorate: "Governorate",
        district: "District",
        allGovernorates: "All Governorates",
        allDistricts: "All Districts",
        reset: "Reset Filters",
        layers: "Map Layers",
        density: "Population Density",
        governorateBoundaries: "Governorate Boundaries",
        districtBoundaries: "District Boundaries",
        dataSources: "Data Sources",
        healthcareMap: "Healthcare Map",
        resetMap: "Reset Map",
        accessibilityDescription: "Analyze access to healthcare facilities.",
        planningDescription: "Identify suitable locations for new hospitals.",
        analyticsDescription: "Explore healthcare statistics and spatial distribution.",
        footer: "Geographic Information Systems Project",
        hospital: "Hospital",
        clinic: "Clinic",
        pharmacy: "Pharmacy",
        name: "Name",
        type: "Type",
        unknown: "Unknown",
        unnamed: "Unnamed Facility",
        loading: "Loading Data",
        error: "Unable to Load Data",
        latitude: "Latitude",
        longitude: "Longitude",
        area: "Area",
        people: "People"
    },

    ar: {
        subtitle: "تحليل الوصول إلى الخدمات الصحية وتخطيط المنشآت الطبية",
        home: "الرئيسية",
        accessibility: "إمكانية الوصول",
        planning: "تخطيط المنشآت",
        analytics: "التحليلات",
        about: "عن المشروع",
        title: "نظرة عامة على الخدمات الصحية",
        description: "استكشف المنشآت الصحية والتوزيع السكاني في جميع أنحاء مصر.",
        egypt: "مصر",
        hospitals: "المستشفيات",
        clinics: "العيادات",
        pharmacies: "الصيدليات",
        population: "السكان التقديريون",
        governorates: "المحافظات",
        filters: "الفلاتر الجغرافية",
        governorate: "المحافظة",
        district: "المركز",
        allGovernorates: "جميع المحافظات",
        allDistricts: "جميع المراكز",
        reset: "إعادة ضبط الفلاتر",
        layers: "طبقات الخريطة",
        density: "الكثافة السكانية",
        governorateBoundaries: "حدود المحافظات",
        districtBoundaries: "حدود المراكز",
        dataSources: "مصادر البيانات",
        healthcareMap: "خريطة الخدمات الصحية",
        resetMap: "إعادة ضبط الخريطة",
        accessibilityDescription: "تحليل إمكانية الوصول إلى المنشآت الصحية.",
        planningDescription: "تحديد المواقع المناسبة لإنشاء مستشفيات جديدة.",
        analyticsDescription: "استكشف الإحصائيات الصحية والتوزيع المكاني.",
        footer: "مشروع نظم المعلومات الجغرافية",
        hospital: "مستشفى",
        clinic: "عيادة",
        pharmacy: "صيدلية",
        name: "الاسم",
        type: "النوع",
        unknown: "غير معروف",
        unnamed: "منشأة بدون اسم",
        loading: "جاري تحميل البيانات",
        error: "تعذر تحميل البيانات",
        latitude: "خط العرض",
        longitude: "خط الطول",
        area: "المساحة",
        people: "نسمة"
    }
};

function translate(key) {
    if (translations[language][key]) {
        return translations[language][key];
    }

    return key;
}

function applyLanguage() {
    var elements = document.querySelectorAll("[data-lang]");

    for (var i = 0; i < elements.length; i++) {
        var key = elements[i].getAttribute("data-lang");
        elements[i].textContent = translate(key);
    }

    document.documentElement.lang = language;

    var button = document.getElementById("languageText");

    if (language == "ar") {
        document.body.dir = "rtl";

        if (button) {
            button.textContent = "EN";
        }
    } else {
        document.body.dir = "ltr";

        if (button) {
            button.textContent = "AR";
        }
    }
}


function changeLanguage() {
    if (language == "en") {
        language = "ar";
    } else {
        language = "en";
    }

    localStorage.setItem("language", language);

    applyLanguage();

    if (typeof updatePlaceholders == "function") {
        updatePlaceholders();
    }

    if (typeof analyticsReady != "undefined") {
        if (analyticsReady) {
            runAnalytics();
        }
    }

    if (typeof simulationChart != "undefined") {
        if (simulationChart) {
            simulationChart.data.labels = [
                translate("currentCoverage"),
                translate("newCoverage")
            ];

            simulationChart.data.datasets[0].label =
                translate("coverageRate");

            simulationChart.update();
        }
    }

    if (typeof coverageChart != "undefined") {
        if (coverageChart) {
            coverageChart.data.labels = [
                translate("coveredPopulation"),
                translate("uncoveredPopulation")
            ];

            coverageChart.update();
        }
    }
}


applyLanguage();



translations.en.accessibilityTitle = "Healthcare Accessibility Analysis";
translations.en.accessibilityIntro = "Measure geographic healthcare coverage and identify underserved populations.";
translations.en.spatialAnalysis = "Spatial Analysis";
translations.en.totalPopulation = "Estimated Population";
translations.en.coveredPopulation = "Covered Population";
translations.en.uncoveredPopulation = "Uncovered Population";
translations.en.coverageRate = "Coverage Rate";
translations.en.analysisSettings = "Analysis Settings";
translations.en.facilityType = "Facility Type";
translations.en.coverageDistance = "Coverage Distance";
translations.en.runAnalysis = "Run Analysis";
translations.en.clearAnalysis = "Clear Analysis";
translations.en.healthFacilities = "Healthcare Facilities";
translations.en.coverageZones = "Coverage Zones";
translations.en.coveredAreas = "Covered Areas";
translations.en.uncoveredAreas = "Uncovered Areas";
translations.en.methodology = "Methodology";
translations.en.bufferMethod = "Coverage is estimated using straight-line distance from mapped healthcare facilities.";
translations.en.methodLimitation = "Results do not represent actual road travel time or facility capacity.";
translations.en.accessibilityMap = "Accessibility Map";
translations.en.coverageDistribution = "Coverage Distribution";
translations.en.analysisSummary = "Analysis Summary";
translations.en.studyArea = "Study Area";
translations.en.facilityCount = "Facilities Inside Study Area";
translations.en.analysisComplete = "Analysis Completed";

translations.ar.accessibilityTitle = "تحليل إمكانية الوصول للخدمات الصحية";
translations.ar.accessibilityIntro = "قياس التغطية الصحية الجغرافية وتحديد السكان في المناطق ضعيفة التغطية.";
translations.ar.spatialAnalysis = "التحليل المكاني";
translations.ar.totalPopulation = "السكان التقديريون";
translations.ar.coveredPopulation = "السكان المغطون";
translations.ar.uncoveredPopulation = "السكان غير المغطين";
translations.ar.coverageRate = "نسبة التغطية";
translations.ar.analysisSettings = "إعدادات التحليل";
translations.ar.facilityType = "نوع المنشأة";
translations.ar.coverageDistance = "مسافة التغطية";
translations.ar.runAnalysis = "تشغيل التحليل";
translations.ar.clearAnalysis = "مسح التحليل";
translations.ar.healthFacilities = "المنشآت الصحية";
translations.ar.coverageZones = "نطاقات التغطية";
translations.ar.coveredAreas = "المناطق المغطاة";
translations.ar.uncoveredAreas = "المناطق غير المغطاة";
translations.ar.methodology = "منهجية التحليل";
translations.ar.bufferMethod = "يتم تقدير التغطية باستخدام المسافة المباشرة من المنشآت الصحية المسجلة.";
translations.ar.methodLimitation = "النتائج لا تمثل زمن الوصول الفعلي عبر الطرق أو القدرة الاستيعابية للمنشآت.";
translations.ar.accessibilityMap = "خريطة إمكانية الوصول";
translations.ar.coverageDistribution = "توزيع التغطية الصحية";
translations.ar.analysisSummary = "ملخص التحليل";
translations.ar.studyArea = "منطقة الدراسة";
translations.ar.facilityCount = "عدد المنشآت داخل منطقة الدراسة";
translations.ar.analysisComplete = "اكتمل التحليل";

applyLanguage();



translations.en.planningTitle = "Healthcare Facility Location Planning";
translations.en.planningIntro = "Identify potential hospital locations and improve geographic healthcare coverage.";
translations.en.decisionSupport = "Decision Support System";
translations.en.currentCoverage = "Current Coverage";
translations.en.candidateLocations = "Candidate Locations";
translations.en.potentialImprovement = "Potential Improvement";
translations.en.planningSettings = "Planning Settings";
translations.en.minimumDistance = "Minimum Distance From Existing Hospitals";
translations.en.numberOfCandidates = "Number of Candidates";
translations.en.findLocations = "Find Suitable Locations";
translations.en.existingHospitals = "Existing Hospitals";
translations.en.simulatedHospital = "Simulated Hospital";
translations.en.simulation = "What-if Simulation";
translations.en.simulationDescription = "Select a candidate or choose a custom location on the map.";
translations.en.selectLocation = "Select Location on Map";
translations.en.clearSimulation = "Clear Simulation";
translations.en.planningMap = "Facility Planning Map";
translations.en.recommendedLocations = "Recommended Candidate Locations";
translations.en.rank = "Rank";
translations.en.nearestHospital = "Nearest Hospital Distance";
translations.en.additionalPopulation = "Additional Population Covered";
translations.en.action = "Action";
translations.en.candidateLimitation = "Candidate locations are analytical suggestions and require further feasibility assessment.";
translations.en.coverageComparison = "Coverage Comparison";
translations.en.simulationResults = "Simulation Results";
translations.en.newCoverage = "New Coverage";
translations.en.remainingUncovered = "Remaining Uncovered Population";
translations.en.coverageImprovement = "Coverage Improvement";
translations.en.planningMethod = "Candidate locations are selected from populated underserved grid cells and ranked according to their potential additional population coverage.";
translations.en.planningLimitation = "The model does not evaluate land availability, construction costs, road access, hospital capacity or environmental restrictions.";
translations.en.simulate = "Simulate";
translations.en.noCandidates = "No suitable candidate locations found.";
translations.en.runPlanningFirst = "Run the planning analysis first.";
translations.en.clickMapLocation = "Click on the map to select a hospital location.";
translations.en.outsideStudyArea = "The selected location is outside the study area.";
translations.en.locationTooClose = "The selected location is too close to an existing hospital.";
translations.en.simulationComplete = "Simulation completed successfully.";

translations.ar.planningTitle = "تخطيط مواقع المنشآت الصحية";
translations.ar.planningIntro = "تحديد المواقع المحتملة للمستشفيات وتحسين التغطية الصحية الجغرافية.";
translations.ar.decisionSupport = "نظام دعم اتخاذ القرار";
translations.ar.currentCoverage = "التغطية الحالية";
translations.ar.candidateLocations = "المواقع المرشحة";
translations.ar.potentialImprovement = "التحسن المحتمل";
translations.ar.planningSettings = "إعدادات التخطيط";
translations.ar.minimumDistance = "الحد الأدنى للمسافة من المستشفيات الحالية";
translations.ar.numberOfCandidates = "عدد المواقع المرشحة";
translations.ar.findLocations = "البحث عن المواقع المناسبة";
translations.ar.existingHospitals = "المستشفيات الحالية";
translations.ar.simulatedHospital = "المستشفى الافتراضي";
translations.ar.simulation = "محاكاة السيناريوهات";
translations.ar.simulationDescription = "اختر أحد المواقع المرشحة أو حدد موقعا جديدا على الخريطة.";
translations.ar.selectLocation = "تحديد موقع على الخريطة";
translations.ar.clearSimulation = "مسح المحاكاة";
translations.ar.planningMap = "خريطة تخطيط المنشآت الصحية";
translations.ar.recommendedLocations = "المواقع المرشحة الموصى بها";
translations.ar.rank = "الترتيب";
translations.ar.nearestHospital = "المسافة إلى أقرب مستشفى";
translations.ar.additionalPopulation = "السكان الإضافيون المستفيدون";
translations.ar.action = "الإجراء";
translations.ar.candidateLimitation = "المواقع المرشحة هي مقترحات تحليلية تحتاج إلى دراسات جدوى إضافية.";
translations.ar.coverageComparison = "مقارنة التغطية الصحية";
translations.ar.simulationResults = "نتائج المحاكاة";
translations.ar.newCoverage = "التغطية الجديدة";
translations.ar.remainingUncovered = "السكان المتبقون دون تغطية";
translations.ar.coverageImprovement = "تحسن التغطية";
translations.ar.planningMethod = "يتم اختيار المواقع المرشحة من الخلايا السكانية غير المغطاة وترتيبها وفقا لعدد السكان الإضافيين المستفيدين.";
translations.ar.planningLimitation = "لا يقيم النموذج توفر الأراضي أو تكاليف الإنشاء أو الوصول عبر الطرق أو القدرة الاستيعابية للمستشفيات أو القيود البيئية.";
translations.ar.simulate = "محاكاة";
translations.ar.noCandidates = "لم يتم العثور على مواقع مرشحة مناسبة.";
translations.ar.runPlanningFirst = "قم بتشغيل تحليل التخطيط أولا.";
translations.ar.clickMapLocation = "اضغط على الخريطة لتحديد موقع المستشفى.";
translations.ar.outsideStudyArea = "الموقع المحدد خارج منطقة الدراسة.";
translations.ar.locationTooClose = "الموقع المحدد قريب جدا من أحد المستشفيات الحالية.";
translations.ar.simulationComplete = "اكتملت المحاكاة بنجاح.";

applyLanguage();



translations.en.analyticsTitle = "Healthcare Analytics Dashboard";
translations.en.analyticsIntro = "Explore healthcare indicators, compare governorates and identify underserved populations.";
translations.en.dataAnalytics = "Data Analytics";
translations.en.exportData = "Export Data";
translations.en.hospitalsPer100k = "Hospitals per 100,000 People";
translations.en.facilityDistribution = "Healthcare Facility Distribution";
translations.en.governorateComparison = "Healthcare Facilities by Governorate";
translations.en.coverageByGovernorate = "Healthcare Coverage by Governorate";
translations.en.hospitalAvailability = "Hospital Availability";
translations.en.priorityGovernorates = "Priority Governorates";
translations.en.governorateStatistics = "Governorate Statistics";
translations.en.sortByName = "Sort by Name";
translations.en.sortByPopulation = "Sort by Population";
translations.en.sortByHospitals = "Sort by Hospitals";
translations.en.sortByCoverage = "Sort by Coverage";
translations.en.sortByUncovered = "Sort by Uncovered Population";
translations.en.sortByRatio = "Sort by Hospital Availability";
translations.en.searchGovernorate = "Search governorate";
translations.en.analyticsMethod = "Healthcare indicators are calculated using mapped healthcare facilities, estimated population and administrative boundaries.";
translations.en.priorityMethod = "Priority governorates are ranked according to their estimated uncovered population.";
translations.en.analyticsLimitation = "Results depend on the completeness of OpenStreetMap data and population estimates. Geographic coverage does not represent actual healthcare quality, hospital capacity or road travel time.";

translations.ar.analyticsTitle = "لوحة تحليلات الرعاية الصحية";
translations.ar.analyticsIntro = "استكشاف مؤشرات الرعاية الصحية ومقارنة المحافظات وتحديد السكان في المناطق ضعيفة التغطية.";
translations.ar.dataAnalytics = "تحليل البيانات";
translations.ar.exportData = "تصدير البيانات";
translations.ar.hospitalsPer100k = "المستشفيات لكل 100 ألف نسمة";
translations.ar.facilityDistribution = "توزيع المنشآت الصحية";
translations.ar.governorateComparison = "المنشآت الصحية حسب المحافظة";
translations.ar.coverageByGovernorate = "التغطية الصحية حسب المحافظة";
translations.ar.hospitalAvailability = "معدل توفر المستشفيات";
translations.ar.priorityGovernorates = "المحافظات ذات الأولوية";
translations.ar.governorateStatistics = "إحصائيات المحافظات";
translations.ar.sortByName = "الترتيب حسب الاسم";
translations.ar.sortByPopulation = "الترتيب حسب السكان";
translations.ar.sortByHospitals = "الترتيب حسب المستشفيات";
translations.ar.sortByCoverage = "الترتيب حسب التغطية";
translations.ar.sortByUncovered = "الترتيب حسب السكان غير المغطين";
translations.ar.sortByRatio = "الترتيب حسب توفر المستشفيات";
translations.ar.searchGovernorate = "البحث عن محافظة";
translations.ar.analyticsMethod = "يتم حساب مؤشرات الرعاية الصحية باستخدام المنشآت الصحية المسجلة والسكان التقديريين والحدود الإدارية.";
translations.ar.priorityMethod = "يتم ترتيب المحافظات ذات الأولوية وفقا للعدد التقديري للسكان غير المغطين.";
translations.ar.analyticsLimitation = "تعتمد النتائج على اكتمال بيانات OpenStreetMap والتقديرات السكانية. لا تمثل التغطية الجغرافية جودة الرعاية الصحية الفعلية أو القدرة الاستيعابية للمستشفيات أو زمن الوصول عبر الطرق.";

function updatePlaceholders() {
    var search = document.getElementById("searchGovernorate");

    if (search) {
        search.placeholder = translate("searchGovernorate");
    }
}

applyLanguage();

updatePlaceholders();



translations.ar.home = "الرئيسية";
translations.ar.accessibility = "الوصول للخدمات الصحية";
translations.ar.planning = "تخطيط المستشفيات";
translations.ar.analytics = "التحليلات والإحصائيات";
translations.ar.about = "عن المشروع";

translations.ar.subtitle = "تحليل الوصول للخدمات الصحية وتخطيط المنشآت الطبية";

translations.ar.coverageDistance = "نطاق التغطية";
translations.ar.coveredPopulation = "السكان المستفيدون";
translations.ar.uncoveredPopulation = "السكان خارج نطاق التغطية";
translations.ar.candidateLocations = "المواقع المقترحة";
translations.ar.simulation = "محاكاة إنشاء مستشفى";
translations.ar.priorityGovernorates = "المحافظات الأكثر احتياجا";
translations.ar.hospitalAvailability = "معدل توفر المستشفيات";
translations.ar.runAnalysis = "بدء التحليل";
translations.ar.exportData = "تصدير البيانات";

translations.ar.accessibilityTitle = "تحليل الوصول للخدمات الصحية";
translations.ar.planningTitle = "تخطيط مواقع المستشفيات الجديدة";
translations.ar.analyticsTitle = "لوحة التحليلات والإحصائيات الصحية";
translations.ar.aboutTitle = "عن المشروع";
translations.ar.totalPopulation = "إجمالي السكان التقديري";
translations.ar.coverageRate = "نسبة التغطية الصحية";
translations.ar.currentCoverage = "التغطية الحالية";
translations.ar.newCoverage = "التغطية بعد المحاكاة";
translations.ar.potentialImprovement = "التحسن المتوقع";
translations.ar.findLocations = "البحث عن مواقع مناسبة";
translations.ar.recommendedLocations = "المواقع المقترحة لإنشاء مستشفى";
translations.ar.additionalPopulation = "السكان المستفيدون الإضافيون";
translations.ar.selectLocation = "اختر موقعا على الخريطة";
translations.ar.simulatedHospital = "المستشفى المقترح";
translations.ar.clearSimulation = "إلغاء المحاكاة";
translations.ar.clearAnalysis = "مسح نتائج التحليل";
translations.ar.analysisComplete = "تم التحليل بنجاح";
translations.ar.loading = "جاري تحميل البيانات ومعالجتها";
translations.ar.error = "حدث خطأ أثناء معالجة البيانات";
translations.ar.allGovernorates = "جميع المحافظات";
translations.ar.allDistricts = "جميع المراكز والأقسام";
translations.ar.governorate = "المحافظة";
translations.ar.district = "المركز أو القسم";

applyLanguage();



var aboutTranslations = {
    aboutTitle: [
        "About the Project",
        "عن المشروع"
    ],
    aboutIntro: [
        "Understand the purpose, methodology and functionality of Smart Healthcare GIS.",
        "تعرف على فكرة المشروع وأهدافه وطريقة استخدامه والمنهجية العلمية التي يعتمد عليها."
    ],
    academicTitle: [
        "GIS-Based Decision Support System for Healthcare Accessibility and Facility Location",
        "نظام دعم اتخاذ القرار باستخدام نظم المعلومات الجغرافية لتحليل الوصول للخدمات الصحية وتحديد مواقع المنشآت"
    ],
    projectOverview: [
        "A web-based geographic information system designed to analyze healthcare accessibility, identify underserved populations and support healthcare facility planning in Egypt.",
        "نظام معلومات جغرافي يعمل عبر الويب لتحليل الوصول إلى الخدمات الصحية وتحديد المناطق ضعيفة التغطية ودعم تخطيط المنشآت الصحية في مصر."
    ],
    exploreProject: [
        "Explore the Project",
        "استكشف المشروع"
    ],
    whyProject: [
        "Why Do We Need This Project?",
        "لماذا نحتاج إلى هذا المشروع؟"
    ],
    problemStatement: [
        "Healthcare facilities and populations are not distributed equally across geographic areas. Spatial analysis helps identify gaps in healthcare accessibility.",
        "تختلف كثافة السكان وتوزيع المنشآت الصحية من منطقة إلى أخرى. يساعد التحليل الجغرافي على اكتشاف المناطق التي تحتاج إلى تحسين الوصول للخدمات الصحية."
    ],
    whyGapTitle: [
        "Identify Healthcare Gaps",
        "تحديد المناطق ضعيفة التغطية"
    ],
    whyGapDescription: [
        "Identify populated areas located far from mapped healthcare facilities.",
        "تحديد المناطق السكانية البعيدة عن المنشآت الصحية المسجلة."
    ],
    whyEqualityTitle: [
        "Support Geographic Equity",
        "دعم العدالة في توزيع الخدمات"
    ],
    whyEqualityDescription: [
        "Compare healthcare distribution with population distribution.",
        "مقارنة توزيع المنشآت الصحية بالتوزيع السكاني."
    ],
    whyPlanningTitle: [
        "Improve Facility Planning",
        "تحسين تخطيط المنشآت الصحية"
    ],
    whyPlanningDescription: [
        "Identify potential locations for new hospitals based on geographic coverage.",
        "اقتراح مواقع لإنشاء مستشفيات جديدة بناء على التغطية الجغرافية."
    ],
    whyDecisionTitle: [
        "Support Decision Making",
        "دعم اتخاذ القرار"
    ],
    whyDecisionDescription: [
        "Provide geographic evidence and statistical indicators for healthcare planning.",
        "توفير بيانات جغرافية ومؤشرات إحصائية تساعد في التخطيط الصحي."
    ],
    whyPriorityTitle: [
        "Identify Priorities",
        "تحديد المناطق ذات الأولوية"
    ],
    whyPriorityDescription: [
        "Identify governorates with large estimated underserved populations.",
        "تحديد المحافظات التي تضم أعدادا كبيرة من السكان خارج نطاق التغطية."
    ],
    whySimulationTitle: [
        "Evaluate Scenarios",
        "اختبار القرارات قبل التنفيذ"
    ],
    whySimulationDescription: [
        "Estimate the potential improvement before establishing a new hospital.",
        "تقدير التحسن المتوقع في التغطية قبل إنشاء مستشفى جديد."
    ],
    howToUse: [
        "How to Use the System",
        "كيفية استخدام المشروع"
    ],
    guideIntro: [
        "Follow these simple steps to explore the system and perform healthcare analysis.",
        "اتبع الخطوات التالية لاستخدام النظام وإجراء التحليلات الصحية بسهولة."
    ],
    guideMapTitle: [
        "Explore the Healthcare Map",
        "استكشاف الخريطة الصحية"
    ],
    guideMapDescription: [
        "Open the home page, select a governorate or district and activate the required map layers.",
        "افتح الصفحة الرئيسية واختر المحافظة أو المركز ثم حدد طبقات المنشآت الصحية والكثافة السكانية التي تريد عرضها."
    ],
    openMap: [
        "Open Map",
        "فتح الخريطة"
    ],
    guideAccessibilityTitle: [
        "Analyze Healthcare Accessibility",
        "تحليل الوصول للخدمات الصحية"
    ],
    guideAccessibilityDescription: [
        "Select the study area, facility type and coverage distance. Click Run Analysis to identify covered and uncovered populations.",
        "اختر منطقة الدراسة ونوع المنشأة الصحية ونطاق التغطية، ثم اضغط على بدء التحليل لمعرفة السكان داخل نطاق التغطية وخارجه."
    ],
    openAccessibility: [
        "Open Accessibility",
        "بدء تحليل الوصول"
    ],
    guidePlanningTitle: [
        "Find Potential Hospital Locations",
        "البحث عن مواقع مناسبة للمستشفيات"
    ],
    guidePlanningDescription: [
        "Select the study area and planning criteria, then click Find Suitable Locations.",
        "اختر منطقة الدراسة وشروط التخطيط، ثم اضغط على البحث عن مواقع مناسبة لعرض المواقع المقترحة."
    ],
    openPlanning: [
        "Open Planning",
        "فتح صفحة التخطيط"
    ],
    guideSimulationTitle: [
        "Simulate a New Hospital",
        "محاكاة إنشاء مستشفى جديد"
    ],
    guideSimulationDescription: [
        "Run the planning analysis, select a candidate or custom location and compare coverage before and after simulation.",
        "ابدأ تحليل التخطيط، ثم اختر موقعا مقترحا أو حدد موقعا على الخريطة وقارن التغطية الصحية قبل المحاكاة وبعدها."
    ],
    openSimulation: [
        "Open Simulation",
        "بدء المحاكاة"
    ],
    guideAnalyticsTitle: [
        "Explore Healthcare Analytics",
        "استكشاف التحليلات والإحصائيات"
    ],
    guideAnalyticsDescription: [
        "Compare governorates, explore healthcare indicators and export the displayed results as CSV.",
        "قارن المحافظات واستعرض المؤشرات الصحية وابحث داخل جدول النتائج وصدّر البيانات بصيغة CSV."
    ],
    openAnalytics: [
        "Open Analytics",
        "فتح لوحة التحليلات"
    ],
    useCase: [
        "Practical Use Case",
        "مثال تطبيقي"
    ],
    useCaseDescription: [
        "Suppose a healthcare planner wants to investigate whether adding a hospital could improve geographic healthcare coverage in Qalyubia Governorate.",
        "لنفترض أن أحد المسؤولين يريد دراسة إمكانية تحسين التغطية الصحية في محافظة القليوبية من خلال إنشاء مستشفى جديد."
    ],
    caseStep1: [
        "Select Qalyubia",
        "اختيار القليوبية"
    ],
    caseStep2: [
        "Analyze Coverage",
        "تحليل التغطية"
    ],
    caseStep3: [
        "Identify Coverage Gaps",
        "تحديد المناطق غير المغطاة"
    ],
    caseStep4: [
        "Find Candidate Locations",
        "اقتراح مواقع جديدة"
    ],
    caseStep5: [
        "Simulate and Compare",
        "المحاكاة ومقارنة النتائج"
    ],
    caseNote: [
        "This example demonstrates the workflow. Actual hospital needs require further assessment.",
        "هذا المثال يوضح طريقة استخدام النظام، ولا يثبت الحاجة الفعلية إلى مستشفى جديد دون إجراء دراسات إضافية."
    ],
    targetUsers: [
        "Target Users",
        "الفئات المستفيدة"
    ],
    userAuthorities: [
        "Healthcare Authorities",
        "الجهات الصحية"
    ],
    userPlanners: [
        "Urban and Regional Planners",
        "المخططون العمرانيون والإقليميون"
    ],
    userAnalysts: [
        "GIS and Data Analysts",
        "محللو البيانات ونظم المعلومات الجغرافية"
    ],
    userResearchers: [
        "Researchers",
        "الباحثون"
    ],
    userStudents: [
        "University Students",
        "طلاب الجامعات"
    ],
    userDecisionMakers: [
        "Decision Makers",
        "متخذو القرار"
    ],
    projectObjectives: [
        "Project Objectives",
        "أهداف المشروع"
    ],
    objective1: [
        "Visualize healthcare facilities across Egypt.",
        "عرض التوزيع الجغرافي للمنشآت الصحية في مصر."
    ],
    objective2: [
        "Analyze population distribution and density.",
        "تحليل توزيع السكان والكثافة السكانية."
    ],
    objective3: [
        "Estimate geographic healthcare accessibility.",
        "تقدير إمكانية الوصول الجغرافي للخدمات الصحية."
    ],
    objective4: [
        "Identify underserved populations and coverage gaps.",
        "تحديد السكان والمناطق خارج نطاق التغطية الصحية."
    ],
    objective5: [
        "Recommend potential locations for new hospitals.",
        "اقتراح مواقع محتملة لإنشاء مستشفيات جديدة."
    ],
    objective6: [
        "Evaluate alternative locations through what-if simulation.",
        "تقييم المواقع البديلة باستخدام المحاكاة."
    ],
    objective7: [
        "Provide statistical indicators to support healthcare planning.",
        "توفير مؤشرات إحصائية لدعم التخطيط الصحي."
    ],
    osmDescription: [
        "Mapped hospitals, clinics and pharmacies collected using the Overpass API.",
        "المواقع الجغرافية للمستشفيات والعيادات والصيدليات المسجلة، والتي تم جمعها باستخدام Overpass API."
    ],
    worldpopDescription: [
        "Estimated population distribution for 2025 aggregated into approximately one-kilometer grid cells.",
        "بيانات التوزيع السكاني التقديرية لعام 2025، والتي تم تجميعها في خلايا مكانية تقارب كيلومترا واحدا."
    ],
    boundariesDescription: [
        "Egyptian governorate and district boundaries using ADM1 and ADM2 datasets.",
        "الحدود الإدارية للمحافظات والمراكز والأقسام المصرية باستخدام بيانات ADM1 وADM2."
    ],
    dataset: [
        "Dataset",
        "مجموعة البيانات"
    ],
    geometryType: [
        "Geometry Type",
        "نوع البيانات الهندسية"
    ],
    source: [
        "Source",
        "المصدر"
    ],
    dataNote: [
        "Facility counts represent mapped records, not official national healthcare totals.",
        "تمثل أعداد المنشآت الصحية السجلات المتوفرة في البيانات المستخدمة، وليست الإحصائيات الرسمية لجميع المنشآت في مصر."
    ],
    methodCollection: [
        "Data Collection",
        "جمع البيانات"
    ],
    methodCollectionDescription: [
        "Collect healthcare, population and administrative boundary datasets.",
        "جمع بيانات المنشآت الصحية والسكان والحدود الإدارية."
    ],
    methodPreparation: [
        "Data Preparation",
        "تجهيز البيانات"
    ],
    methodPreparationDescription: [
        "Prepare GeoJSON datasets, remove duplicates and organize geographic attributes.",
        "تجهيز ملفات GeoJSON وإزالة التكرارات وتنظيم الخصائص الجغرافية."
    ],
    methodSpatial: [
        "Spatial Analysis",
        "التحليل المكاني"
    ],
    methodSpatialDescription: [
        "Analyze coverage using administrative boundaries, population cell centers and geographic distances.",
        "تحليل التغطية باستخدام الحدود الإدارية ومراكز الخلايا السكانية والمسافات الجغرافية."
    ],
    methodPlanning: [
        "Facility Location Planning",
        "تخطيط مواقع المنشآت"
    ],
    methodPlanningDescription: [
        "Rank hospital locations by additional population coverage and minimum distance from existing hospitals.",
        "ترتيب المواقع المقترحة حسب السكان الإضافيين داخل نطاق التغطية والحد الأدنى للمسافة من المستشفيات الحالية."
    ],
    methodSimulation: [
        "Scenario Simulation",
        "محاكاة السيناريوهات"
    ],
    methodSimulationDescription: [
        "Estimate changes in coverage after adding a hypothetical hospital.",
        "تقدير التغير في التغطية الصحية بعد إضافة مستشفى افتراضي."
    ],
    methodVisualization: [
        "Results Visualization",
        "عرض النتائج"
    ],
    methodVisualizationDescription: [
        "Present results through interactive maps, charts and statistical tables.",
        "عرض النتائج باستخدام الخرائط التفاعلية والرسوم البيانية والجداول الإحصائية."
    ],
    algorithms: [
        "Spatial Algorithms",
        "خوارزميات التحليل المكاني"
    ],
    algorithmPolygon: [
        "Determines whether a facility or population cell center is inside an administrative boundary.",
        "تحديد ما إذا كانت المنشأة الصحية أو مركز الخلية السكانية يقع داخل الحدود الإدارية المحددة."
    ],
    algorithmDistance: [
        "Calculates geographic distance between coordinates using the spherical Earth model.",
        "حساب المسافة الجغرافية بين نقطتين باستخدام نموذج الأرض الكروي."
    ],
    algorithmBuffer: [
        "Classifies population cells by their distance from healthcare facilities without counting overlapping coverage twice.",
        "تصنيف الخلايا السكانية حسب بعدها عن المنشآت الصحية دون احتساب السكان داخل مناطق التغطية المتداخلة أكثر من مرة."
    ],
    algorithmRanking: [
        "Evaluates up to 200 highly populated uncovered cells and ranks candidates by additional coverage. Global optimality is not guaranteed.",
        "تقييم ما يصل إلى 200 خلية سكانية مرتفعة السكان خارج نطاق التغطية وترتيب المواقع حسب التغطية الإضافية، دون ضمان الوصول إلى الحل الأمثل عالميا."
    ],
    algorithmSimulation: [
        "Recalculates coverage after adding a hypothetical hospital.",
        "إعادة حساب التغطية الجغرافية بعد إضافة مستشفى افتراضي."
    ],
    scientificIndicators: [
        "Scientific Indicators",
        "المؤشرات العلمية"
    ],
    formulaCoverage: [
        "Percentage of estimated population within the selected coverage distance.",
        "النسبة المئوية للسكان التقديريين داخل نطاق التغطية المحدد."
    ],
    formulaUncovered: [
        "Estimated population outside the selected coverage distance.",
        "عدد السكان التقديري خارج نطاق التغطية المحدد."
    ],
    formulaAvailability: [
        "Number of mapped hospitals per 100,000 estimated residents.",
        "عدد المستشفيات المسجلة لكل 100 ألف نسمة."
    ],
    formulaImprovement: [
        "Difference between simulated and current coverage in percentage points.",
        "الفرق بين التغطية بعد المحاكاة والتغطية الحالية بالنقاط المئوية."
    ],
    formulaNote: [
        "Pt = Total estimated population, Pc = Covered population, H = Number of mapped hospitals.",
        "Pt = إجمالي السكان التقديري، Pc = السكان داخل نطاق التغطية، H = عدد المستشفيات المسجلة."
    ],
    technologies: [
        "Technologies Used",
        "الأدوات والتقنيات المستخدمة"
    ],
    systemArchitecture: [
        "System Architecture",
        "معمارية النظام"
    ],
    dataLayer: [
        "Data Layer",
        "طبقة البيانات"
    ],
    processingLayer: [
        "Processing Layer",
        "طبقة معالجة البيانات"
    ],
    decisionLayer: [
        "Decision Support Layer",
        "طبقة دعم اتخاذ القرار"
    ],
    decisionLayerDescription: [
        "Accessibility | Planning | Simulation | Analytics",
        "تحليل الوصول | التخطيط | المحاكاة | التحليلات"
    ],
    presentationLayer: [
        "Presentation Layer",
        "طبقة عرض النتائج"
    ],
    architectureNote: [
        "The system runs in the browser without a dedicated backend or database.",
        "يعمل النظام داخل متصفح الإنترنت دون الحاجة إلى خادم خلفي مخصص أو قاعدة بيانات، ويتم تحميل البيانات من ملفات GeoJSON."
    ],
    limitations: [
        "Project Limitations",
        "حدود المشروع"
    ],
    limitation1: [
        "OpenStreetMap healthcare records may be incomplete or outdated.",
        "قد تكون بيانات المنشآت الصحية غير مكتملة أو غير محدثة."
    ],
    limitation2: [
        "Population values are estimates rather than exact census counts.",
        "البيانات السكانية تقديرية وليست نتائج تعداد سكاني دقيقة."
    ],
    limitation3: [
        "Coverage uses geographic distance rather than actual road travel time.",
        "تعتمد التغطية على المسافة الجغرافية وليس زمن الوصول الفعلي عبر الطرق."
    ],
    limitation4: [
        "Hospital capacity, medical specialties and healthcare quality are not evaluated.",
        "لا يتم تقييم القدرة الاستيعابية للمستشفيات أو التخصصات الطبية أو جودة الخدمات."
    ],
    limitation5: [
        "Population cells are classified using their center points.",
        "يتم تصنيف الخلايا السكانية باستخدام نقاط مراكزها، مما ينتج عنه تقريب مكاني."
    ],
    limitation6: [
        "Candidate locations do not consider land ownership, construction costs, infrastructure or environmental restrictions.",
        "لا تراعي المواقع المقترحة ملكية الأراضي أو تكاليف الإنشاء أو البنية التحتية أو القيود البيئية."
    ],
    limitation7: [
        "The candidate ranking algorithm does not guarantee a globally optimal location.",
        "لا تضمن خوارزمية ترتيب المواقع الوصول إلى أفضل موقع ممكن على الإطلاق."
    ],
    limitation8: [
        "Results require professional validation before real-world implementation.",
        "تحتاج النتائج إلى مراجعة المتخصصين قبل اتخاذ قرارات تنفيذية فعلية."
    ],
    futureImprovements: [
        "Future Improvements",
        "التطوير المستقبلي"
    ],
    future1: [
        "Integrate road network analysis and actual travel time.",
        "إضافة تحليل شبكات الطرق وزمن الوصول الفعلي."
    ],
    future2: [
        "Include hospital capacity and medical specialties.",
        "إضافة القدرة الاستيعابية والتخصصات الطبية للمستشفيات."
    ],
    future3: [
        "Integrate official healthcare facility datasets.",
        "دمج البيانات الرسمية للمنشآت الصحية."
    ],
    future4: [
        "Implement multi-criteria decision analysis.",
        "تطبيق تحليل القرارات متعدد المعايير."
    ],
    future5: [
        "Evaluate multiple proposed hospitals simultaneously.",
        "محاكاة إنشاء عدة مستشفيات في الوقت نفسه."
    ],
    future6: [
        "Include land use, transportation and construction cost datasets.",
        "إضافة بيانات استخدامات الأراضي والنقل وتكاليف الإنشاء."
    ],
    future7: [
        "Improve spatial processing performance for larger datasets.",
        "تحسين أداء معالجة البيانات الجغرافية كبيرة الحجم."
    ]
};

for (var key in aboutTranslations) {
    translations.en[key] = aboutTranslations[key][0];
    translations.ar[key] = aboutTranslations[key][1];
}

applyLanguage();

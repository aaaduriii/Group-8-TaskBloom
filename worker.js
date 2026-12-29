document.addEventListener("DOMContentLoaded", function () {

    // LOGOUT
    const logoutButton = document.getElementById("logoutButton");

    if (logoutButton) {
        logoutButton.addEventListener("click", function () {

            if (confirm("Are you sure you want to logout?")) {
                localStorage.removeItem("currentUser");
                window.location.href = "logout.php";
            }

        });
    }

    // USER CHECK
    let currentUser = null;

    try {
        currentUser = JSON.parse(
            localStorage.getItem("currentUser") || "null"
        );
    } catch (error) {
        currentUser = null;
    }

    if (!currentUser || currentUser.category !== "worker") {
        window.location.replace("login.html");
        return;
    }

   

    const userEmail = currentUser.email
        ? currentUser.email.toLowerCase()
        : "guest";

    const storageKey = "workVault_" + userEmail;

    let experiences = [];

    try {
        experiences = JSON.parse(
            localStorage.getItem(storageKey) || "[]"
        );

        if (!Array.isArray(experiences)) {
            experiences = [];
        }
    } catch (error) {
        experiences = [];
    }
 

    

    const addButton = document.getElementById("addExperience");
    const form = document.getElementById("experienceForm");

    const titleInput = document.getElementById("experienceTitle");
    const categoryInput = document.getElementById("experienceCategory");
    const problemInput = document.getElementById("experienceProblem");
    const solutionInput = document.getElementById("experienceSolution");
    const outcomeInput = document.getElementById("experienceOutcome");

    const saveButton = document.getElementById("saveExperience");
    const cancelButton = document.getElementById("cancelExperience");

    const recentWork = document.querySelector(".recent-work");

// Stop WorkVault code when its HTML elements are unavailable
if (
    !addButton ||
    !form ||
    !titleInput ||
    !categoryInput ||
    !problemInput ||
    !solutionInput ||
    !outcomeInput ||
    !saveButton ||
    !cancelButton ||
    !recentWork
) {
    return;
}

    // Create search box
    const searchBox = document.createElement("input");

    searchBox.type = "search";
    searchBox.placeholder = "Search your past experiences...";

    searchBox.style.width = "100%";
    searchBox.style.padding = "13px";
    searchBox.style.marginBottom = "18px";
    searchBox.style.border = "1px solid #dce6f5";
    searchBox.style.borderRadius = "10px";

    recentWork.appendChild(searchBox);

    // Create experience list
    const experienceList = document.createElement("div");

    experienceList.id = "experienceList";

    recentWork.appendChild(experienceList);


    
    addButton.addEventListener("click", function () {

        form.hidden = false;

        form.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        titleInput.focus();

    });


    

    cancelButton.addEventListener("click", function () {

        form.hidden = true;

        titleInput.value = "";
        categoryInput.value = "";
        problemInput.value = "";
        solutionInput.value = "";
        outcomeInput.value = "";

    });


    

    saveButton.addEventListener("click", function () {

        const title = titleInput.value.trim();
        const category = categoryInput.value;
        const problem = problemInput.value.trim();
        const solution = solutionInput.value.trim();
        const outcome = outcomeInput.value.trim();

        if (!title || !category || !problem) {
            alert("Please enter the title, category and experience details.");
            return;
        }

        const newExperience = {

            id: Date.now(),

            title: title,
            category: category,
            problem: problem,
            solution: solution,
            outcome: outcome,

            date: new Date().toLocaleDateString()

        };

        experiences.unshift(newExperience);

        localStorage.setItem(
            storageKey,
            JSON.stringify(experiences)
        );

        form.hidden = true;

        titleInput.value = "";
        categoryInput.value = "";
        problemInput.value = "";
        solutionInput.value = "";
        outcomeInput.value = "";

        renderExperiences();

        updateExperienceCount();

        alert("Experience saved successfully!");

    });



    function renderExperiences(searchText = "") {

        experienceList.innerHTML = "";

        const search = searchText.toLowerCase();

        const filteredExperiences = experiences.filter(function (item) {

            return (
                item.title.toLowerCase().includes(search) ||
                item.category.toLowerCase().includes(search) ||
                item.problem.toLowerCase().includes(search) ||
                item.solution.toLowerCase().includes(search) ||
                item.outcome.toLowerCase().includes(search)
            );

        });

        if (filteredExperiences.length === 0) {

            const emptyMessage = document.createElement("p");

            emptyMessage.textContent = experiences.length === 0
                ? "No experiences saved yet. Capture your first experience!"
                : "No matching experiences found.";

            emptyMessage.style.color = "#8494b0";
            emptyMessage.style.padding = "15px";

            experienceList.appendChild(emptyMessage);

            return;
        }

        filteredExperiences.forEach(function (item) {

            const card = document.createElement("div");

            card.style.background = "#f0f5ff";
            card.style.padding = "20px";
            card.style.marginBottom = "15px";
            card.style.borderRadius = "12px";
            card.style.border = "1px solid #e1eaff";

            const heading = document.createElement("h3");
            heading.textContent = item.title;

            heading.style.color = "#405a88";
            heading.style.marginBottom = "8px";

            const category = document.createElement("p");
            category.textContent = item.category + " | " + item.date;

            category.style.color = "#6484bd";
            category.style.marginBottom = "12px";

            const problem = document.createElement("p");
            problem.textContent = "Problem / Experience: " + item.problem;

            const solution = document.createElement("p");
            solution.textContent = "Solution: " + (item.solution || "Not provided");

            const outcome = document.createElement("p");
            outcome.textContent = "Outcome: " + (item.outcome || "Not provided");

            [problem, solution, outcome].forEach(function (paragraph) {

                paragraph.style.color = "#64748b";
                paragraph.style.fontSize = "13px";
                paragraph.style.lineHeight = "1.7";
                paragraph.style.marginBottom = "6px";

            });

            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete Experience";

            deleteButton.style.background = "#ffe4ec";
            deleteButton.style.color = "#d94672";
            deleteButton.style.border = "none";
            deleteButton.style.padding = "9px 13px";
            deleteButton.style.borderRadius = "8px";
            deleteButton.style.cursor = "pointer";
            deleteButton.style.marginTop = "12px";

            deleteButton.addEventListener("click", function () {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this experience?"
                );

                if (confirmDelete) {

                    experiences = experiences.filter(function (experience) {
                        return experience.id !== item.id;
                    });

                    localStorage.setItem(
                        storageKey,
                        JSON.stringify(experiences)
                    );

                    renderExperiences(searchBox.value);

                    updateExperienceCount();

                }

            });

            card.appendChild(heading);
            card.appendChild(category);
            card.appendChild(problem);
            card.appendChild(solution);
            card.appendChild(outcome);
            card.appendChild(deleteButton);

            experienceList.appendChild(card);

        });

    }


    

    searchBox.addEventListener("input", function () {

        renderExperiences(this.value);

    });


   
 


    function updateExperienceCount() {

        const statCards = document.querySelectorAll(".stat-card");

        statCards.forEach(function (card) {

            const heading = card.querySelector("h3");
            const number = card.querySelector("p");

            if (heading && heading.textContent.includes("Saved Experiences")) {
                number.textContent = experiences.length;
            }

        });

    }

    renderExperiences();

    updateExperienceCount();

});

// ===============================
// Weather Feature - Open-Meteo API
// ===============================

document.addEventListener("DOMContentLoaded", function () {

    const weatherTemperature = document.getElementById("weatherTemperature");
    const weatherDescription = document.getElementById("weatherDescription");
    const weatherHumidity = document.getElementById("weatherHumidity");
    const weatherWind = document.getElementById("weatherWind");
    const weatherIcon = document.getElementById("weatherIcon");
    const weatherUpdated = document.getElementById("weatherUpdated");

    if (!weatherTemperature || !weatherDescription || !weatherHumidity ||
        !weatherWind || !weatherIcon || !weatherUpdated) {
        return;
    }

    function getWeatherInfo(code) {
        if (code === 0) return { description: "Clear Sky", icon: "☀️" };
        else if (code === 1) return { description: "Mainly Clear", icon: "🌤️" };
        else if (code === 2) return { description: "Partly Cloudy", icon: "⛅" };
        else if (code === 3) return { description: "Overcast", icon: "☁️" };
        else if ([45, 48].includes(code)) return { description: "Foggy", icon: "🌫️" };
        else if ([51, 53, 55, 56, 57].includes(code)) return { description: "Drizzle", icon: "🌦️" };
        else if ([61, 63, 65, 66, 67].includes(code)) return { description: "Rainy", icon: "🌧️" };
        else if ([71, 73, 75, 77, 85, 86].includes(code)) return { description: "Snowy", icon: "❄️" };
        else if ([80, 81, 82].includes(code)) return { description: "Rain Showers", icon: "🌧️" };
        else if ([95, 96, 99].includes(code)) return { description: "Thunderstorm", icon: "⛈️" };

        return { description: "Unknown Weather", icon: "🌤️" };
    }

    async function loadWeather() {

        weatherUpdated.textContent = "Loading weather information...";

        const weatherAPI =
            "https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FDhaka";

        try {
            const response = await fetch(weatherAPI);

            if (!response.ok) {
                throw new Error("Weather data could not be loaded.");
            }

            const data = await response.json();
            const currentWeather = data.current;
            const weatherInfo = getWeatherInfo(currentWeather.weather_code);

            weatherTemperature.textContent =
                Math.round(currentWeather.temperature_2m) + "°C";

            weatherDescription.textContent = weatherInfo.description;
            weatherHumidity.textContent = currentWeather.relative_humidity_2m + "%";
            weatherWind.textContent = currentWeather.wind_speed_10m + " km/h";
            weatherIcon.textContent = weatherInfo.icon;

            weatherUpdated.textContent =
                "Last updated: " +
                new Date().toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit"
                });

        } catch (error) {
            console.error("Weather Error:", error);

            weatherDescription.textContent = "Weather unavailable";
            weatherUpdated.textContent =
                "Unable to load weather. Please try again.";
        }
    }

    loadWeather();
});


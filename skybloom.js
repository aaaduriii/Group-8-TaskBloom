
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchWeather");
const weatherMessage = document.getElementById("weatherMessage");

const weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Rime Fog", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy Drizzle", "🌧️"],
    61: ["Light Rain", "🌦️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    71: ["Light Snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Moderate Showers", "🌧️"],
    82: ["Heavy Showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm", "⛈️"]
};

function getWeatherInfo(code) {
    return weatherCodes[code] || ["Unknown Weather", "🌤️"];
}

function formatTime(value) {
    if (!value) return "--:--";

    return new Date(value).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}

function formatDate(value) {
    return new Date(value + "T12:00:00").toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric"
        }
    );
}

async function loadWeather(city) {
    if (!city.trim()) {
        weatherMessage.textContent = "Please enter a city name.";
        return;
    }

    weatherMessage.textContent = "Finding your city's weather...";

    searchButton.disabled = true;
    searchButton.textContent = "Loading...";

    try {
        // Find city coordinates
        const geoResponse = await fetch(
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) +
            "&count=1&language=en&format=json"
        );

        if (!geoResponse.ok) {
            throw new Error("City search failed.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const cityName = location.name;
        const country = location.country || "";

        // Get weather information
        const weatherURL =
            "https://api.open-meteo.com/v1/forecast?" +
            "latitude=" + latitude +
            "&longitude=" + longitude +
            "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m" +
            "&hourly=precipitation_probability" +
            "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max" +
            "&timezone=auto&forecast_days=7";

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather data could not be loaded.");
        }

        const data = await weatherResponse.json();

        displayCurrentWeather(data, cityName, country);
        displayForecast(data);

        weatherMessage.textContent =
            "Weather updated successfully ✨";

    } catch (error) {
        weatherMessage.textContent = error.message;
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
}

function displayCurrentWeather(data, city, country) {
    const current = data.current;
    const daily = data.daily;

    const info = getWeatherInfo(current.weather_code);

    document.getElementById("weatherCity").textContent =
        city + (country ? ", " + country : "");

    document.getElementById("weatherCondition").textContent =
        info[0];

    document.getElementById("weatherIcon").textContent =
        info[1];

    document.getElementById("weatherDate").textContent =
        formatDate(current.time.split("T")[0]);

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature);

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    // Find the hourly precipitation probability closest to current time
    const currentHour = current.time.slice(0, 13);
    let hourlyIndex = data.hourly.time.findIndex(
        time => time.slice(0, 13) === currentHour
    );

    const rainChance = hourlyIndex >= 0
        ? data.hourly.precipitation_probability[hourlyIndex]
        : daily.precipitation_probability_max[0];

    document.getElementById("rainChance").textContent =
        (rainChance ?? "--") + "%";

    document.getElementById("windSpeed").textContent =
        Math.round(current.wind_speed_10m) + " km/h";

    document.getElementById("uvIndex").textContent =
        daily.uv_index_max[0] ?? "--";

    document.getElementById("sunrise").textContent =
        formatTime(daily.sunrise[0]);

    document.getElementById("sunset").textContent =
        formatTime(daily.sunset[0]);
}

function displayForecast(data) {
    const grid = document.getElementById("forecastGrid");
    const daily = data.daily;

    grid.innerHTML = "";

    daily.time.forEach((date, index) => {
        const info = getWeatherInfo(daily.weather_code[index]);

        const dayName = index === 0
            ? "Today"
            : new Date(date + "T12:00:00").toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const rain = daily.precipitation_probability_max[index];

        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = document.createElement("p");
        day.className = "forecast-day";
        day.textContent = dayName;

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info[1];

        const temperature = document.createElement("p");
        temperature.className = "forecast-temp";
        temperature.textContent = maxTemp + "° / " + minTemp + "°";

        const rainText = document.createElement("p");
        rainText.className = "forecast-rain";
        rainText.textContent = "🌧️ " + (rain ?? "--") + "%";

        card.append(day, icon, temperature, rainText);
        grid.appendChild(card);
    });
}

// Search button
searchButton.addEventListener("click", () => {
    loadWeather(cityInput.value);
});

// Press Enter to search
cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        loadWeather(cityInput.value);
    }
});

// Load Dhaka weather automatically
loadWeather("Dhaka");

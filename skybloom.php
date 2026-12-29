
<?php
session_start();

if (
    !isset($_SESSION["user_id"]) ||
    ($_SESSION["category"] ?? "") !== "worker"
) {
    header("Location: login.html");
    exit;
}

$fullName = htmlspecialchars(
    $_SESSION["full_name"] ?? "Creative Soul",
    ENT_QUOTES,
    "UTF-8"
);
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SkyBloom | TaskBloom</title>
    <link rel="stylesheet" href="skybloom.css">
</head>

<body>

<div class="sky-container">

    <header class="sky-header">
        <a href="my-focus.php">← My Focus</a>
        <span>🌸 TASKBLOOM</span>
    </header>

    <section class="sky-welcome">
        <div>
            <p class="sky-eyebrow">YOUR LITTLE WEATHER CORNER</p>
            <h1>SkyBloom ☁️</h1>
            <p>Hello, <?php echo $fullName; ?>! Let's see what the sky has planned.</p>
        </div>
        <div class="sky-decoration">🌤️</div>
    </section>

    <section class="sky-search">
        <h2>Explore Your Weather 🌍</h2>

        <div class="sky-search-box">
            <input
                type="text"
                id="cityInput"
                value="Dhaka"
                placeholder="Enter city name..."
            >
            <button id="searchWeather">Search</button>
        </div>

        <p id="weatherMessage">Loading weather...</p>
    </section>

    <section class="current-weather" id="currentWeather">

        <div class="current-weather-top">
            <div>
                <p id="weatherCity">Dhaka</p>
                <h2 id="weatherCondition">Loading...</h2>
                <p id="weatherDate"></p>
            </div>

            <div class="weather-icon" id="weatherIcon">🌤️</div>
        </div>

        <div class="temperature">
            <span id="temperature">--</span>
            <span>°C</span>
        </div>

        <p class="feels-like">
            Feels like <span id="feelsLike">--</span>°C
        </p>

        <div class="weather-details">

            <div class="weather-detail">
                <span>💧</span>
                <p>Humidity</p>
                <strong id="humidity">--%</strong>
            </div>

            <div class="weather-detail">
                <span>🌧️</span>
                <p>Rain Chance</p>
                <strong id="rainChance">--%</strong>
            </div>

            <div class="weather-detail">
                <span>💨</span>
                <p>Wind Speed</p>
                <strong id="windSpeed">-- km/h</strong>
            </div>

            <div class="weather-detail">
                <span>☀️</span>
                <p>UV Index</p>
                <strong id="uvIndex">--</strong>
            </div>

        </div>
    </section>

    <section class="sun-section">

        <div class="sun-card">
            <span>🌅</span>
            <div>
                <p>Sunrise</p>
                <strong id="sunrise">--:--</strong>
            </div>
        </div>

        <div class="sun-card">
            <span>🌇</span>
            <div>
                <p>Sunset</p>
                <strong id="sunset">--:--</strong>
            </div>
        </div>

    </section>

    <section class="forecast-section">
        <h2>Next 7 Days ✨</h2>

        <div class="forecast-grid" id="forecastGrid">
            <p>Loading forecast...</p>
        </div>
    </section>

    <footer class="sky-footer">
        Made with ☁️ and a little sunshine | TaskBloom
    </footer>

</div>

<script src="skybloom.js"></script>

</body>
</html>

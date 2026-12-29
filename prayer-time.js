
// TaskBloom Shared Prayer Time System

(function () {

    const prayerNames = [
        "Fajr",
        "Dhuhr",
        "Asr",
        "Maghrib",
        "Isha"
    ];

    function getTodayDate() {
        const today = new Date();

        const day = String(today.getDate()).padStart(2, "0");
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const year = today.getFullYear();

        return `${day}-${month}-${year}`;
    }

    function showMessage(message) {
        document.querySelectorAll("[data-prayer-status]")
            .forEach(element => {
                element.textContent = message;
            });
    }

    function displayPrayerTimes(timings) {

        prayerNames.forEach(prayer => {

            const elements = document.querySelectorAll(
                `[data-prayer-time="${prayer}"]`
            );

            elements.forEach(element => {
                element.textContent = timings[prayer] || "--:--";
            });

        });

        document.querySelectorAll("[data-prayer-status]")
            .forEach(element => {
                element.textContent = "Times updated for today";
            });

    }

    async function fetchPrayerTimes(latitude, longitude) {

        const date = getTodayDate();

        const apiURL =
            `https://api.aladhan.com/v1/timings/${date}` +
            `?latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&method=1&school=1`;

        try {

            showMessage("Loading prayer times...");

            const response = await fetch(apiURL);

            if (!response.ok) {
                throw new Error("Unable to fetch prayer times.");
            }

            const result = await response.json();

            if (result.code !== 200 || !result.data) {
                throw new Error("Prayer time data unavailable.");
            }

            displayPrayerTimes(result.data.timings);

        } catch (error) {

            console.error("Prayer Time Error:", error);

            showMessage(
                "Could not load prayer times. Please refresh the page."
            );

        }
    }

    function loadTaskBloomPrayerTimes() {

        if (!navigator.geolocation) {
            showMessage("Location is not supported by this browser.");
            return;
        }

        showMessage("Finding your location...");

        navigator.geolocation.getCurrentPosition(

            function (position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                fetchPrayerTimes(latitude, longitude);

            },

            function (error) {

                console.error("Location Error:", error);

                showMessage(
                    "Please allow location access to see accurate prayer times."
                );

            },

            {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0
            }

        );
    }

    window.loadTaskBloomPrayerTimes = loadTaskBloomPrayerTimes;

    document.addEventListener("DOMContentLoaded", function () {

        if (document.querySelector("[data-prayer-time]")) {
            loadTaskBloomPrayerTimes();
        }

    });

})();

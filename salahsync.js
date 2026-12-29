
document.addEventListener("DOMContentLoaded", function () {

    const container = document.querySelector(".salah-container");
    const userId = container.dataset.userId;

    const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

    const today = new Date();
    const dateKey =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const storageKey = `salahsync_${userId}_${dateKey}`;

    const checkboxes = document.querySelectorAll(".prayer-done");

    let completed = [];

    try {
        completed = JSON.parse(localStorage.getItem(storageKey)) || [];
    } catch (error) {
        completed = [];
    }

    // Display today's date
    document.getElementById("salahDate").textContent =
        today.toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });

    // Restore today's prayer progress
    checkboxes.forEach(checkbox => {
        checkbox.checked = completed.includes(checkbox.dataset.prayer);
        checkbox.addEventListener("change", updateProgress);
    });

    function updateProgress() {

        completed = [];

        checkboxes.forEach(checkbox => {
            const card = checkbox.closest(".prayer-card");

            if (checkbox.checked) {
                completed.push(checkbox.dataset.prayer);
                card.classList.add("completed");
            } else {
                card.classList.remove("completed");
            }
        });

        localStorage.setItem(storageKey, JSON.stringify(completed));

        const count = completed.length;
        const percentage = (count / 5) * 100;

        document.getElementById("prayerCount").textContent =
            count + " / 5";

        document.getElementById("prayerProgressFill").style.width =
            percentage + "%";

        let message = "Your daily prayer journey starts here.";

        if (count === 1) message = "One prayer completed. Keep going 🌸";
        if (count === 2) message = "Two prayers completed. Keep it up 💜";
        if (count === 3) message = "Halfway through your daily journey ✨";
        if (count === 4) message = "Almost there! One prayer remaining 🌙";
        if (count === 5) message = "Alhamdulillah! All five prayers completed 💗";

        document.getElementById("progressMessage").textContent = message;
    }

    // Convert shared prayer-time.js output into minutes
    function parsePrayerTime(value) {

        if (!value || value.includes("--")) return null;

        const match = value.match(
            /(\d{1,2}):(\d{2})\s*(AM|PM)?/i
        );

        if (!match) return null;

        let hours = parseInt(match[1], 10);
        const minutes = parseInt(match[2], 10);
        const period = match[3]?.toUpperCase();

        if (period === "PM" && hours !== 12) hours += 12;
        if (period === "AM" && hours === 12) hours = 0;

        return hours * 60 + minutes;
    }

    function updateNextPrayer() {

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const prayerTimes = prayers.map(name => {
            const element = document.querySelector(
                `[data-prayer-time="${name}"]`
            );

            return {
                name,
                time: element ? parsePrayerTime(element.textContent) : null
            };
        });

        const availableTimes = prayerTimes.filter(
            prayer => prayer.time !== null
        );

        if (availableTimes.length === 0) {
            document.getElementById("nextPrayer").textContent =
                "Waiting for timings";

            document.getElementById("nextPrayerCountdown").textContent =
                "Please allow location access and wait for prayer times.";

            document.getElementById("salahLocation").textContent =
                "Prayer timings are loading...";

            return;
        }

        document.getElementById("salahLocation").textContent =
            "Prayer timings based on your device location";

        const next = availableTimes.find(
            prayer => prayer.time > currentMinutes
        );

        let targetTime;
        let nextName;

        if (next) {
            targetTime = new Date(now);
            targetTime.setHours(
                Math.floor(next.time / 60),
                next.time % 60,
                0,
                0
            );

            nextName = next.name;

        } else {
            const fajr = availableTimes.find(
                prayer => prayer.name === "Fajr"
            );

            if (!fajr) return;

            targetTime = new Date(now);
            targetTime.setDate(targetTime.getDate() + 1);
            targetTime.setHours(
                Math.floor(fajr.time / 60),
                fajr.time % 60,
                0,
                0
            );

            nextName = "Fajr";
        }

        const difference = Math.max(
            0,
            targetTime.getTime() - now.getTime()
        );

        const totalMinutes = Math.floor(difference / 60000);
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        document.getElementById("nextPrayer").textContent =
            nextName;

        document.getElementById("nextPrayerCountdown").textContent =
            hours + " hours " + minutes + " minutes remaining";
    }

    // Observe the shared prayer-time.js updates
    const observer = new MutationObserver(updateNextPrayer);

    document.querySelectorAll("[data-prayer-time]").forEach(element => {
        observer.observe(element, {
            childList: true,
            characterData: true,
            subtree: true
        });
    });

    updateProgress();
    updateNextPrayer();

    // Refresh countdown without reloading the page
    setInterval(updateNextPrayer, 30000);

});

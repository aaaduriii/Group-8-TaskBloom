
const API = "plant-care-api.php";

const catalogueContainer = document.getElementById("plantCatalogue");
const myPlantsContainer = document.getElementById("myPlants");
const careContainer = document.getElementById("dailyCare");
const careDate = document.getElementById("careDate");

// Safe HTML text
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// API request
async function requestAPI(action, options = {}) {
    const response = await fetch(`${API}?action=${action}`, options);

    if (!response.ok) {
        throw new Error("Server request failed.");
    }

    const data = await response.json();

    if (!data.success) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// Load all plants
async function loadCatalogue() {
    try {
        const data = await requestAPI("catalogue");
        displayCatalogue(data.plants);
    } catch (error) {
        catalogueContainer.textContent = error.message;
    }
}

function displayCatalogue(plants) {
    if (!plants.length) {
        catalogueContainer.innerHTML = "<p>No plants available.</p>";
        return;
    }

    catalogueContainer.innerHTML = `
        <div class="plant-selector">
            <label for="plantSelect">Choose Your Plant 🌱</label>

            <select id="plantSelect">
                <option value="">-- Select a Plant --</option>
                ${plants.map(plant => `
                    <option value="${Number(plant.id)}">
                        ${escapeHTML(plant.plant_name)}
                    </option>
                `).join("")}
            </select>

            <label for="plantQuantity">Quantity</label>

            <input
                type="number"
                id="plantQuantity"
                min="1"
                max="999"
                value="1"
            >

            <button type="button" onclick="addPlant()">
                + Add to My Garden
            </button>
        </div>
    `;
}

async function addPlant() {
    const plantId = Number(
        document.getElementById("plantSelect").value
    );

    const quantity = Number(
        document.getElementById("plantQuantity").value
    );

    if (!plantId) {
        alert("Please select a plant first.");
        return;
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
        alert("Please enter a valid quantity.");
        return;
    }

    const formData = new FormData();
    formData.append("plant_id", plantId);
    formData.append("quantity", quantity);

    try {
        await requestAPI("add_plant", {
            method: "POST",
            body: formData
        });

        alert("Plant added to your garden! 🌿");

        await loadMyPlants();
        await loadCareLogs();

    } catch (error) {
        alert(error.message);
    }
}
// Load user's plants
async function loadMyPlants() {
    try {
        const data = await requestAPI("my_plants");

        if (!data.plants.length) {
            myPlantsContainer.innerHTML =
                "<p>Your garden is empty. Choose plants from the list above.</p>";
            return;
        }

        myPlantsContainer.innerHTML = data.plants.map(plant => `
            <div class="plant-card">
                <h3>🪴 ${escapeHTML(plant.plant_name)}</h3>
                <p>Category: ${escapeHTML(plant.category)}</p>
                <p>Quantity: ${Number(plant.quantity)}</p>

                <p><strong>Watering:</strong>
                    ${escapeHTML(plant.watering_advice)}
                </p>

                <p><strong>Sunlight:</strong>
                    ${escapeHTML(plant.sunlight_advice)}
                </p>

                <p><strong>Care tips:</strong>
                    ${escapeHTML(plant.care_advice)}
                </p>

                <button onclick="removePlant(${Number(plant.user_plant_id)})">
                    Remove Plant
                </button>
            </div>
        `).join("");

    } catch (error) {
        myPlantsContainer.textContent = error.message;
    }
}

// Remove plant
async function removePlant(userPlantId) {
    if (!confirm("Remove this plant from your garden?")) return;

    const formData = new FormData();
    formData.append("user_plant_id", userPlantId);

    try {
        await requestAPI("remove_plant", {
            method: "POST",
            body: formData
        });

        await loadMyPlants();
        await loadCareLogs();

    } catch (error) {
        alert(error.message);
    }
}

// Load daily care records
async function loadCareLogs() {
    const date = careDate.value;
    if (!date) return;

    try {
        const data = await requestAPI(
            `care_logs&date=${encodeURIComponent(date)}`
        );

        if (!data.logs.length) {
            careContainer.innerHTML =
                "<p>Add plants to your garden to track their care.</p>";
            return;
        }


careContainer.innerHTML = data.logs.map(plant => `
    <div class="care-item">

        <div class="care-card-top">
            <span class="care-leaf-icon">🌿</span>
            <span class="care-card-tag">MY LITTLE GARDEN</span>
        </div>

        <h3>${escapeHTML(plant.plant_name)}</h3>

        <div class="care-info-grid">

            <div class="care-info-box">
                <span class="care-icon">🌱</span>
                <div>
                    <small>PLANT CARE</small>
                    <p>${escapeHTML(plant.care_advice)}</p>
                </div>
            </div>

            <div class="care-info-box">
                <span class="care-icon">💧</span>
                <div>
                    <small>WATERING GUIDE</small>
                    <p>${escapeHTML(plant.watering_advice)}</p>
                </div>
            </div>

            <div class="care-info-box">
                <span class="care-icon">☀️</span>
                <div>
                    <small>SUNLIGHT GUIDE</small>
                    <p>${escapeHTML(plant.sunlight_advice)}</p>
                </div>
            </div>

        </div>

        <div class="care-checklist">
            <h4>Today's Care Ritual ✨</h4>

            <label>
                <input type="checkbox"
                    ${Number(plant.watered) ? "checked" : ""}
                    onchange="saveCare(${Number(plant.user_plant_id)}, 'watered', this.checked)">
                💧 Watered
            </label>

            <label>
                <input type="checkbox"
                    ${Number(plant.sunlight) ? "checked" : ""}
                    onchange="saveCare(${Number(plant.user_plant_id)}, 'sunlight', this.checked)">
                ☀️ Sunlight checked
            </label>

            <label>
                <input type="checkbox"
                    ${Number(plant.checked_care) ? "checked" : ""}
                    onchange="saveCare(${Number(plant.user_plant_id)}, 'checked_care', this.checked)">
                🌿 Care checked
            </label>
        </div>

        <div class="care-card-footer">
            A little care makes a big difference 🌼
        </div>

    </div>
`).join("");

    } catch (error) {
        careContainer.textContent = error.message;
    }
}

// Save checkbox status
async function saveCare(userPlantId, field, checked) {
    const formData = new FormData();

    formData.append("user_plant_id", userPlantId);
    formData.append("date", careDate.value);
    formData.append("field", field);
    formData.append("value", checked ? 1 : 0);

    try {
        await requestAPI("save_care", {
            method: "POST",
            body: formData
        });

    } catch (error) {
        alert(error.message);
        await loadCareLogs();
    }
}

// Event listener
careDate.addEventListener("change", loadCareLogs);

// Set today's date
const today = new Date();

careDate.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

// Start application
loadCatalogue();
loadMyPlants();
loadCareLogs();

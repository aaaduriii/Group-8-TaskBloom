
const API = "finance-api.php";

const goalForm = document.getElementById("goalForm");
const goalsContainer = document.getElementById("goalsContainer");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

async function requestAPI(action, formData = null) {
    const options = formData
        ? { method: "POST", body: formData }
        : {};

    if (formData) {
        formData.append("action", action);
    }

    const response = await fetch(API, options);
    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// Load savings goals
async function loadGoals() {
    try {
        const data = await requestAPI("load");
        displayGoals(data.goals || []);
    } catch (error) {
        goalsContainer.textContent = error.message;
    }
}

// Display savings goals
function displayGoals(goals) {
    if (!goals.length) {
        goalsContainer.innerHTML =
            "<p>No savings goals yet. Create your first little dream! 🌷</p>";
        return;
    }

    goalsContainer.innerHTML = goals.map(goal => {
        const target = Number(goal.target_amount);
        const saved = Number(goal.saved_amount);
        const percentage = target > 0
            ? Math.min(100, (saved / target) * 100)
            : 0;

        return `
            <div class="goal-card">

                <h3>🌱 ${escapeHTML(goal.goal_name)}</h3>

                <p>Target: ৳${target.toLocaleString("en-IN")}</p>

                <p>Saved: ৳${saved.toLocaleString("en-IN")}</p>

                <div class="progress-track">
                    <div class="progress-fill"
                        style="width:${percentage}%">
                    </div>
                </div>

                <p class="progress-text">
                    ${percentage.toFixed(1)}% completed ✨
                </p>

                <button onclick="updateGoal(${Number(goal.id)}, ${saved}, ${target})">
                    Update Savings
                </button>

                <button class="delete-goal"
                    onclick="deleteGoal(${Number(goal.id)})">
                    Delete
                </button>

            </div>
        `;
    }).join("");
}

// Create new goal
goalForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();
    const target = Number(document.getElementById("targetAmount").value);
    const saved = Number(document.getElementById("savedAmount").value);

    if (!name || target <= 0 || saved < 0 || saved > target) {
        alert("Please enter valid savings details.");
        return;
    }

    const formData = new FormData();
    formData.append("name", name);
    formData.append("target", target);
    formData.append("saved", saved);

    try {
        await requestAPI("add_goal", formData);

        alert("Your savings goal has been created! 🌿");

        goalForm.reset();
        document.getElementById("savedAmount").value = 0;

        await loadGoals();

    } catch (error) {
        alert(error.message);
    }
});

// Update saved amount
async function updateGoal(id, currentSaved, target) {
    const input = prompt(
        `Currently saved: ৳${currentSaved}\nEnter your new total saved amount:`
    );

    if (input === null) return;

    const saved = Number(input);

    if (input.trim() === "" || !Number.isFinite(saved) ||
        saved < 0 || saved > target) {
        alert("Enter an amount between 0 and your target.");
        return;
    }

    const formData = new FormData();
    formData.append("id", id);
    formData.append("saved", saved);

    try {
        await requestAPI("update_goal", formData);
        await loadGoals();
    } catch (error) {
        alert(error.message);
    }
}

// Delete goal
async function deleteGoal(id) {
    if (!confirm("Are you sure you want to delete this savings goal?")) {
        return;
    }

    const formData = new FormData();
    formData.append("id", id);

    try {
        await requestAPI("delete_goal", formData);
        await loadGoals();
    } catch (error) {
        alert(error.message);
    }
}

// Start
loadGoals();

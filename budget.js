
const API = "finance-api.php";

const budgetForm = document.getElementById("budgetForm");
const budgetAmount = document.getElementById("budgetAmount");
const budgetMessage = document.getElementById("budgetMessage");

const taka = amount =>
    "৳" + Number(amount || 0).toLocaleString("en-BD", {
        maximumFractionDigits: 2
    });

async function requestAPI(action, values = {}) {

    const formData = new FormData();

    formData.append("action", action);

    Object.entries(values).forEach(([key, value]) => {
        formData.append(key, value);
    });

    const response = await fetch(API, {
        method: "POST",
        body: formData
    });

    const result = await response.json();

    if (!result.success) {
        throw new Error(result.message || "Something went wrong.");
    }

    return result;
}

async function loadBudget() {

    try {

        const result = await requestAPI("load");

        const budget = Number(result.budget || 0);
        const remaining = Number(result.remaining || 0);
        const spent = Math.max(0, budget - remaining);

        document.getElementById("currentBudget").textContent =
            taka(budget);

        document.getElementById("totalSpent").textContent =
            taka(spent);

        document.getElementById("remainingBudget").textContent =
            taka(remaining);

        const percentage = budget > 0
            ? Math.min((spent / budget) * 100, 100)
            : 0;

        document.getElementById("budgetProgressBar").style.width =
            percentage + "%";

        document.getElementById("budgetStatus").textContent =
            budget > 0
                ? `${percentage.toFixed(1)}% of your monthly budget used.`
                : "Set a budget to monitor your spending.";

        budgetAmount.value = budget > 0 ? budget : "";

    } catch (error) {

        budgetMessage.textContent = error.message;

    }
}

budgetForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const amount = budgetAmount.value;

    try {

        const result = await requestAPI("save_budget", {
            amount: amount
        });

        budgetMessage.textContent =
            result.message || "Monthly budget saved successfully!";

        await loadBudget();

    } catch (error) {

        budgetMessage.textContent = error.message;

    }

});

loadBudget();

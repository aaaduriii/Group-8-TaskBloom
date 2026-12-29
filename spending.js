
const API = "finance-api.php";

const breakdownContainer = document.getElementById("breakdownContainer");
const totalSpending = document.getElementById("totalSpending");
const categoryCount = document.getElementById("categoryCount");

function taka(amount) {
    return "৳" + Number(amount || 0).toLocaleString("en-IN");
}

async function loadSpending() {
    try {
        const formData = new FormData();
        formData.append("action", "load");

        const response = await fetch(API, {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to load spending data.");
        }

        displayBreakdown(data.breakdown || []);

    } catch (error) {
        breakdownContainer.textContent = error.message;
    }
}


let spendingChart = null;

function displayBreakdown(items) {

    if (!items.length) {
        totalSpending.textContent = taka(0);
        categoryCount.textContent = "0 spending categories";

        if (spendingChart) {
            spendingChart.destroy();
            spendingChart = null;
        }

        breakdownContainer.innerHTML = `
            <div class="empty-breakdown">
                🌱 No expenses recorded this month yet.
            </div>
        `;
        return;
    }

    const total = items.reduce(
        (sum, item) => sum + Number(item.total || 0),
        0
    );

    totalSpending.textContent = taka(total);

    categoryCount.textContent =
        items.length + " spending categories";

    // PIE / DOUGHNUT CHART

    const canvas = document.getElementById("spendingChart");

    if (spendingChart) {
        spendingChart.destroy();
    }

    spendingChart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: items.map(item => item.category),

            datasets: [{
                data: items.map(item => Number(item.total)),
                backgroundColor: [
                    "#8FAE88",
                    "#C6D9BD",
                    "#E8A9B9",
                    "#EBCB94",
                    "#A9B8D5",
                    "#C7ADD5",
                    "#D8C6A7",
                    "#91C5B9"
                ],
                borderWidth: 3,
                borderColor: "#ffffff",
                hoverOffset: 9
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "58%",

            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        usePointStyle: true,
                        padding: 16,
                        font: {
                            family: "DM Sans",
                            size: 11
                        }
                    }
                },

                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.label + ": " +
                                taka(context.raw);
                        }
                    }
                }
            }
        }
    });

    // CATEGORY BREAKDOWN

    breakdownContainer.innerHTML = items.map(item => {

        const amount = Number(item.total || 0);
        const percentage = total > 0
            ? (amount / total) * 100
            : 0;

        return `
            <div class="breakdown-item">

                <div class="breakdown-info">
                    <span class="breakdown-category">
                        ${escapeHTML(item.category)}
                    </span>

                    <span class="breakdown-amount">
                        ${taka(amount)}
                    </span>
                </div>

                <div class="breakdown-track">
                    <div class="breakdown-fill"
                        style="width:${percentage}%">
                    </div>
                </div>

                <span class="breakdown-percentage">
                    ${percentage.toFixed(1)}% of total spending
                </span>

            </div>
        `;
    }).join("");
}


function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

loadSpending();


const API = "finance-api.php";

const transactionForm = document.getElementById("transactionForm");
const budgetForm = document.getElementById("budgetForm");
const billForm = document.getElementById("billForm");
const wishlistForm = document.getElementById("wishlistForm");

const taka = amount =>
    "৳" + Number(amount || 0).toLocaleString("en-BD", {
        minimumFractionDigits: 2,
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

    if (!response.ok || !result.success) {
        throw new Error(result.message || "Request failed.");
    }

    return result.data;
}

function showMessage(message) {
    alert(message);
}

async function loadMoneyTracker() {
    try {
        const result = await requestAPI("load");

        document.getElementById("incomeView").textContent =
            taka(result.income);

        document.getElementById("expenseView").textContent =
            taka(result.expenses);

        document.getElementById("budgetView").textContent =
            taka(result.budget);

        document.getElementById("remainingView").textContent =
            taka(result.remaining);

        document.getElementById("budgetAmount").value =
            result.budget || "";

        renderTransactions(result.transactions);
        renderBills(result.bills);
        renderGoals(result.goals);
        renderBreakdown(result.breakdown);
        renderWishlist(result.wishlist || []);

        const percentage = result.budget > 0
            ? Math.min((result.expenses / result.budget) * 100, 100)
            : 0;

        document.getElementById("budgetProgressBar").style.width =
            percentage + "%";

        let message = "Set a monthly budget to monitor spending.";

        if (result.budget > 0) {
            message = result.remaining >= 0
                ? `${taka(result.remaining)} remaining in your budget.`
                : `You exceeded your budget by ${taka(Math.abs(result.remaining))}.`;
        }

        document.getElementById("budgetMessage").textContent = message;

    } catch (error) {
        showMessage(error.message);
    }
}


// TRANSACTIONS

function renderTransactions(transactions) {
    const list = document.getElementById("transactionList");

    if (!transactions.length) {
        list.innerHTML =
            '<tr><td colspan="6">No transactions added yet.</td></tr>';
        return;
    }

    list.innerHTML = transactions.map(item => `
        <tr>
            <td>${escapeHTML(item.transaction_date)}</td>
            <td>${escapeHTML(item.title)}</td>
            <td>${escapeHTML(item.category)}</td>
            <td>${escapeHTML(item.transaction_type)}</td>
            <td>${item.transaction_type === "income" ? "+" : "-"}${taka(item.amount)}</td>
            <td>
                <button class="delete-btn"
                    onclick="deleteTransaction(${Number(item.id)})">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

transactionForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await requestAPI("add_transaction", {
            type: document.getElementById("transactionType").value,
            title: document.getElementById("transactionTitle").value.trim(),
            category: document.getElementById("transactionCategory").value,
            amount: document.getElementById("transactionAmount").value,
            date: document.getElementById("transactionDate").value,
            note: document.getElementById("transactionNote").value.trim()
        });

        transactionForm.reset();

        document.getElementById("transactionDate").value =
            new Date().toLocaleDateString("en-CA");

        await loadMoneyTracker();
        showMessage("Transaction added successfully!");

    } catch (error) {
        showMessage(error.message);
    }
});

async function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    try {
        await requestAPI("delete_transaction", { id });
        await loadMoneyTracker();
    } catch (error) {
        showMessage(error.message);
    }
}


// MONTHLY BUDGET

budgetForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await requestAPI("save_budget", {
            amount: document.getElementById("budgetAmount").value
        });

        await loadMoneyTracker();
        showMessage("Monthly budget saved!");

    } catch (error) {
        showMessage(error.message);
    }
});


// BILLS

function renderBills(bills) {
    const list = document.getElementById("billList");

    if (!bills.length) {
        list.innerHTML = "<p>No bills added yet.</p>";
        return;
    }

    list.innerHTML = bills.map(bill => `
        <div class="data-card">
            <div>
                <h3>${escapeHTML(bill.bill_name)}</h3>
                <p>Due: ${escapeHTML(bill.due_date)}</p>
                <p>${taka(bill.amount)}</p>
                <strong>${Number(bill.is_paid) ? "Paid" : "Unpaid"}</strong>
            </div>

            <div>
                <button onclick="toggleBill(${Number(bill.id)})">
                    ${Number(bill.is_paid) ? "Mark Unpaid" : "Mark Paid"}
                </button>

                <button class="delete-btn"
                    onclick="deleteBill(${Number(bill.id)})">
                    Delete
                </button>
            </div>
        </div>
    `).join("");
}

billForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await requestAPI("add_bill", {
            name: document.getElementById("billName").value.trim(),
            amount: document.getElementById("billAmount").value,
            date: document.getElementById("billDueDate").value
        });

        billForm.reset();
        await loadMoneyTracker();
        showMessage("Bill added successfully!");

    } catch (error) {
        showMessage(error.message);
    }
});

async function toggleBill(id) {
    try {
        await requestAPI("toggle_bill", { id });
        await loadMoneyTracker();
    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteBill(id) {
    if (!confirm("Delete this bill?")) return;

    try {
        await requestAPI("delete_bill", { id });
        await loadMoneyTracker();
    } catch (error) {
        showMessage(error.message);
    }
}


// SAVINGS GOALS

function renderGoals(goals) {
    const list = document.getElementById("savingsList");

    if (!goals.length) {
        list.innerHTML = "<p>No savings goals created yet.</p>";
        return;
    }

    list.innerHTML = goals.map(goal => {
        const target = Number(goal.target_amount);
        const saved = Number(goal.saved_amount);
        const percentage = Math.min((saved / target) * 100, 100);

        return `
            <div class="data-card">
                <h3>${escapeHTML(goal.goal_name)}</h3>

                <p>${taka(saved)} / ${taka(target)}</p>

                <div class="progress-track">
                    <div style="width:${percentage}%"></div>
                </div>

                <p>${percentage.toFixed(1)}% completed</p>

                <button onclick="updateGoal(${Number(goal.id)}, ${saved}, ${target})">
                    Update Savings
                </button>

                <button class="delete-btn"
                    onclick="deleteGoal(${Number(goal.id)})">
                    Delete
                </button>
            </div>
        `;
    }).join("");
}

savingsForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await requestAPI("add_goal", {
            name: document.getElementById("goalName").value.trim(),
            target: document.getElementById("goalTarget").value,
            saved: document.getElementById("goalSaved").value
        });

        savingsForm.reset();
        await loadMoneyTracker();
        showMessage("Savings goal created!");

    } catch (error) {
        showMessage(error.message);
    }
});

async function updateGoal(id, current, target) {
    const input = prompt(
        `Enter your updated savings amount (maximum ${target}):`,
        current
    );

    if (input === null) return;

    if (input.trim() === "" || !Number.isFinite(Number(input)) ||
        Number(input) < 0 || Number(input) > target) {
        showMessage("Enter a valid amount within your target.");
        return;
    }

    try {
        await requestAPI("update_goal", {
            id,
            saved: input
        });

        await loadMoneyTracker();

    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteGoal(id) {
    if (!confirm("Delete this savings goal?")) return;

    try {
        await requestAPI("delete_goal", { id });
        await loadMoneyTracker();
    } catch (error) {
        showMessage(error.message);
    }
}


// SPENDING BREAKDOWN

function renderBreakdown(items) {
    const container = document.getElementById("spendingBreakdown");

    if (!items.length) {
        container.textContent =
            "Your spending breakdown will appear here after adding expenses.";
        return;
    }

    const total = items.reduce(
        (sum, item) => sum + Number(item.total), 0
    );

    container.innerHTML = items.map(item => {
        const amount = Number(item.total);
        const percentage = total > 0 ? (amount / total) * 100 : 0;

        return `
            <div class="breakdown-item">
                <div class="breakdown-heading">
                    <span>${escapeHTML(item.category)}</span>
                    <strong>${taka(amount)}</strong>
                </div>

                <div class="progress-track">
                    <div style="width:${percentage}%"></div>
                </div>

                <small>${percentage.toFixed(1)}% of expenses</small>
            </div>
        `;
    }).join("");
}
// WISHLIST & PURCHASE PLANNER

function renderWishlist(items) {
    const list = document.getElementById("wishlistList");
    const summary = document.getElementById("wishlistSummary");

    const activeItems = items.filter(item => item.status === "saving");

    const totalTarget = activeItems.reduce(
        (sum, item) => sum + Number(item.target_price), 0
    );

    const totalSaved = activeItems.reduce(
        (sum, item) => sum + Number(item.saved_amount), 0
    );

    summary.innerHTML = `
        <div class="data-card">
            <h3>Total Target</h3>
            <p>${taka(totalTarget)}</p>
        </div>

        <div class="data-card">
            <h3>Already Saved</h3>
            <p>${taka(totalSaved)}</p>
        </div>

        <div class="data-card">
            <h3>Still Needed</h3>
            <p>${taka(Math.max(totalTarget - totalSaved, 0))}</p>
        </div>
    `;

    if (!items.length) {
        list.innerHTML = "<p>Your wishlist is empty. Add something you want to save for!</p>";
        return;
    }

    list.innerHTML = items.map(item => {
        const target = Number(item.target_price);
        const saved = Number(item.saved_amount);
        const remaining = Math.max(target - saved, 0);
        const percentage = target > 0
            ? Math.min((saved / target) * 100, 100)
            : 0;

        const purchased = item.status === "purchased";

        return `
            <div class="data-card wishlist-card">

                <div class="wishlist-card-header">
                    <h3>${escapeHTML(item.item_name)}</h3>
                    <span>${escapeHTML(item.priority)}</span>
                </div>

                <p>Target Price: ${taka(target)}</p>
                <p>Saved: ${taka(saved)}</p>
                <p>Remaining: ${taka(remaining)}</p>

                <div class="progress-track">
                    <div style="width:${percentage}%"></div>
                </div>

                <small>${percentage.toFixed(1)}% saved</small>

                ${item.expected_date
                    ? `<p>Expected Date: ${escapeHTML(item.expected_date)}</p>`
                    : ""
                }

                ${item.note
                    ? `<p>${escapeHTML(item.note)}</p>`
                    : ""
                }

                <strong>${purchased ? "🎉 Purchased" : "💗 Saving"}</strong>

                <div class="wishlist-actions">

                    ${!purchased ? `
                        <button onclick="updateWishlistSaving(${Number(item.id)}, ${saved}, ${target})">
                            Update Savings
                        </button>

                        <button onclick="markWishlistPurchased(${Number(item.id)})">
                            Mark Purchased
                        </button>
                    ` : ""}

                    <button class="delete-btn"
                        onclick="deleteWishlist(${Number(item.id)})">
                        Delete
                    </button>

                </div>

            </div>
        `;
    }).join("");
}


// ADD WISHLIST ITEM

wishlistForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await requestAPI("add_wishlist", {
            name: document.getElementById("wishlistItemName").value.trim(),
            target: document.getElementById("wishlistTarget").value,
            saved: document.getElementById("wishlistSaved").value,
            priority: document.getElementById("wishlistPriority").value,
            date: document.getElementById("wishlistDate").value,
            note: document.getElementById("wishlistNote").value.trim()
        });

        wishlistForm.reset();

        document.getElementById("wishlistSaved").value = "0";

        await loadMoneyTracker();
        showMessage("Item added to your wishlist!");

    } catch (error) {
        showMessage(error.message);
    }
});


// UPDATE WISHLIST SAVINGS

async function updateWishlistSaving(id, current, target) {
    const input = prompt(
        `Enter updated savings amount (maximum ${target}):`,
        current
    );

    if (input === null) return;

    const amount = Number(input);

    if (
        input.trim() === "" ||
        !Number.isFinite(amount) ||
        amount < 0 ||
        amount > target
    ) {
        showMessage("Enter a valid savings amount.");
        return;
    }

    try {
        await requestAPI("update_wishlist_saving", {
            id,
            saved: amount
        });

        await loadMoneyTracker();
        showMessage("Wishlist savings updated!");

    } catch (error) {
        showMessage(error.message);
    }
}


// MARK AS PURCHASED

async function markWishlistPurchased(id) {
    if (!confirm("Have you purchased this item?")) return;

    try {
        await requestAPI("mark_wishlist_purchased", { id });

        await loadMoneyTracker();
        showMessage("Item marked as purchased!");

    } catch (error) {
        showMessage(error.message);
    }
}


// DELETE WISHLIST ITEM

async function deleteWishlist(id) {
    if (!confirm("Delete this wishlist item?")) return;

    try {
        await requestAPI("delete_wishlist", { id });

        await loadMoneyTracker();

    } catch (error) {
        showMessage(error.message);
    }
}

// SAFE TEXT DISPLAY

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// INITIAL LOAD

loadMoneyTracker();

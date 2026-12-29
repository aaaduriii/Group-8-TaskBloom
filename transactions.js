
const API = "finance-api.php";

const transactionForm = document.getElementById("transactionForm");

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

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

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

async function loadTransactions() {
    try {
        const result = await requestAPI("load");
        renderTransactions(result.transactions || []);
    } catch (error) {
        alert(error.message);
    }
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

        await loadTransactions();
        alert("Transaction added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

async function deleteTransaction(id) {
    if (!confirm("Delete this transaction?")) return;

    try {
        await requestAPI("delete_transaction", { id });
        await loadTransactions();
    } catch (error) {
        alert(error.message);
    }
}

loadTransactions();


const groceryForm = document.getElementById("groceryForm");
const inventoryList = document.getElementById("inventoryList");
const inventoryFilter = document.getElementById("inventoryFilter");

const itemName = document.getElementById("itemName");
const itemCategory = document.getElementById("itemCategory");
const itemQuantity = document.getElementById("itemQuantity");
const itemUnit = document.getElementById("itemUnit");
const itemPrice = document.getElementById("itemPrice");
const itemStatus = document.getElementById("itemStatus");

const totalItems = document.getElementById("totalItems");
const lowItems = document.getElementById("lowItems");
const totalCost = document.getElementById("totalCost");

const storageKey = "taskbloom_grocery_" + groceryUserId;

let groceries = JSON.parse(localStorage.getItem(storageKey)) || [];

function saveGroceries() {
    localStorage.setItem(storageKey, JSON.stringify(groceries));
}

function updateStats() {
    totalItems.textContent = groceries.length;

    lowItems.textContent = groceries.filter(
        item => item.status === "Low Stock" ||
                item.status === "Finished"
    ).length;

    const cost = groceries.reduce(
        (sum, item) => sum + item.price,
        0
    );

    totalCost.textContent = "৳" + cost.toFixed(2);
}

function renderGroceries() {
    updateStats();

    const filter = inventoryFilter.value;

    const filtered = groceries.filter(item =>
        filter === "All" || item.status === filter
    );

    inventoryList.innerHTML = "";

    if (filtered.length === 0) {
        inventoryList.innerHTML =
            '<p class="empty-message">No grocery items found. 🌷</p>';
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "inventory-item";

        const info = document.createElement("div");
        info.className = "inventory-info";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const category = document.createElement("p");
        category.textContent = "Category: " + item.category;

        const quantity = document.createElement("p");
        quantity.textContent =
            "Quantity: " + item.quantity + " " + item.unit;

        const price = document.createElement("p");
        price.textContent = "Estimated price: ৳" + item.price.toFixed(2);

        const status = document.createElement("span");
        status.className = "stock-status status-" +
            item.status.toLowerCase().replace(" ", "-");
        status.textContent = item.status;

        info.append(title, category, quantity, price, status);

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (!confirm("Delete this grocery item?")) return;

            groceries = groceries.filter(g => g.id !== item.id);
            saveGroceries();
            renderGroceries();
        });

        actions.appendChild(deleteButton);
        card.append(info, actions);
        inventoryList.appendChild(card);
    });
}

groceryForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = itemName.value.trim();
    const quantity = Number(itemQuantity.value);
    const price = Number(itemPrice.value);

    if (!name || !Number.isFinite(quantity) || quantity <= 0 ||
        !Number.isFinite(price) || price < 0) {
        alert("Please enter valid item details.");
        return;
    }

    groceries.push({
        id: Date.now(),
        name: name,
        category: itemCategory.value,
        quantity: quantity,
        unit: itemUnit.value,
        price: price,
        status: itemStatus.value
    });

    saveGroceries();
    renderGroceries();
    groceryForm.reset();
});

inventoryFilter.addEventListener("change", renderGroceries);

renderGroceries();

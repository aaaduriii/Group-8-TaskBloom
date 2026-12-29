
const API = "finance-api.php";

const wishlistForm = document.getElementById("wishlistForm");
const wishlistContainer = document.getElementById("wishlistContainer");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


async function requestAPI(action, formData = new FormData()) {

    formData.append("action", action);

    const response = await fetch(API, {
        method: "POST",
        body: formData
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

function taka(amount) {
    return "৳" + Number(amount || 0).toLocaleString("en-IN");
}

async function loadWishlist() {
    try {
        const data = await requestAPI("load");
        displayWishlist(data.wishlist || []);
    } catch (error) {
        wishlistContainer.textContent = error.message;
    }
}

function displayWishlist(items) {
    if (!items.length) {
        wishlistContainer.innerHTML =
            "<p>Your wishlist is waiting for its first dream! 💗</p>";
        return;
    }

    wishlistContainer.innerHTML = items.map(item => {
        const target = Number(item.target_price || 0);
        const saved = Number(item.saved_amount || 0);

        const percentage = target > 0
            ? Math.min(100, (saved / target) * 100)
            : 0;

        const remaining = Math.max(0, target - saved);

        const priority = String(item.priority || "Want")
            .toLowerCase()
            .replace(/[^a-z-]/g, "");

        const purchased = Number(item.is_purchased) === 1;

        return `
            <article class="wishlist-card">

                <span class="priority-tag ${priority}">
                    ${escapeHTML(item.priority || "Want")}
                </span>

                <h3>♡ ${escapeHTML(item.item_name)}</h3>

                <p class="wishlist-price">
                    Target Price: ${taka(target)}
                </p>

                <p>Already Saved: ${taka(saved)}</p>
                <p>Remaining: ${taka(remaining)}</p>

                <div class="wishlist-progress-track">
                    <div
                        class="wishlist-progress-fill"
                        style="width:${percentage}%"
                    ></div>
                </div>

                <p class="wishlist-progress-text">
                    ${percentage.toFixed(1)}% saved
                </p>

                ${item.expected_date ? `
                    <p>📅 Expected: ${escapeHTML(item.expected_date)}</p>
                ` : ""}

                ${item.note ? `
                    <p>📝 ${escapeHTML(item.note)}</p>
                ` : ""}

                ${purchased ? `
                    <span class="purchased-status">
                        ✓ Purchased
                    </span>
                ` : `
                    <div class="wishlist-actions">

                        <button
                            class="update-wishlist-btn"
                            onclick="updateWishlistSaving(${Number(item.id)}, ${saved}, ${target})"
                        >
                            Update Saving
                        </button>

                        <button
                            class="purchased-btn"
                            onclick="markPurchased(${Number(item.id)})"
                        >
                            Purchased ✓
                        </button>

                        <button
                            class="delete-wishlist-btn"
                            onclick="deleteWishlist(${Number(item.id)})"
                        >
                            Delete
                        </button>

                    </div>
                `}

                ${purchased ? `
                    <div class="wishlist-actions">
                        <button
                            class="delete-wishlist-btn"
                            onclick="deleteWishlist(${Number(item.id)})"
                        >
                            Delete
                        </button>
                    </div>
                ` : ""}

            </article>
        `;
    }).join("");
}


// ADD WISHLIST ITEM

wishlistForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("itemName").value.trim();
    const target = Number(document.getElementById("targetPrice").value);
    const saved = Number(document.getElementById("savedAmount").value);
    const priority = document.getElementById("priority").value;
    const date = document.getElementById("expectedDate").value;
    const note = document.getElementById("itemNote").value.trim();

    if (
        !name ||
        !Number.isFinite(target) ||
        !Number.isFinite(saved) ||
        target <= 0 ||
        saved < 0 ||
        saved > target
    ) {
        alert("Please enter valid wishlist details.");
        return;
    }

    const formData = new FormData();

    formData.append("name", name);
    formData.append("target", target);
    formData.append("saved", saved);
    formData.append("priority", priority);
    formData.append("date", date);
    formData.append("note", note);

    try {
        await requestAPI("add_wishlist", formData);

        alert("Added to your wishlist! 💗");

        wishlistForm.reset();
        document.getElementById("savedAmount").value = 0;

        await loadWishlist();

    } catch (error) {
        alert(error.message);
    }
});


// UPDATE SAVING

async function updateWishlistSaving(id, currentSaved, target) {
    const input = prompt(
        `Already saved: ${taka(currentSaved)}\nEnter your new total saved amount:`
    );

    if (input === null) return;

    const saved = Number(input);

    if (
        input.trim() === "" ||
        !Number.isFinite(saved) ||
        saved < 0 ||
        saved > target
    ) {
        alert("Enter a valid amount between 0 and your target.");
        return;
    }

    const formData = new FormData();

    formData.append("id", id);
    formData.append("saved", saved);

    try {
        await requestAPI("update_wishlist_saving", formData);
        await loadWishlist();

    } catch (error) {
        alert(error.message);
    }
}


// MARK AS PURCHASED

async function markPurchased(id) {
    if (!confirm("Have you purchased this item?")) return;

    const formData = new FormData();
    formData.append("id", id);

    try {
        await requestAPI("mark_wishlist_purchased", formData);
        await loadWishlist();

    } catch (error) {
        alert(error.message);
    }
}


// DELETE ITEM

async function deleteWishlist(id) {
    if (!confirm("Delete this wishlist item?")) return;

    const formData = new FormData();
    formData.append("id", id);

    try {
        await requestAPI("delete_wishlist", formData);
        await loadWishlist();

    } catch (error) {
        alert(error.message);
    }
}


// INITIAL LOAD

loadWishlist();

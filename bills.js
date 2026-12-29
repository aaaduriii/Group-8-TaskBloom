
document.addEventListener("DOMContentLoaded", function () {

    const API = "finance-api.php";
    const BKASH_URL = "https://www.bkash.com/en/products-services/pay-bill";

    const billForm = document.getElementById("billForm");
    const billName = document.getElementById("billName");
    const billAmount = document.getElementById("billAmount");
    const billDueDate = document.getElementById("billDueDate");

    const billList = document.getElementById("billList");
    const fixedBillsList = document.getElementById("fixedBillsList");

    const billCategoryGrid = document.getElementById("billCategoryGrid");
    const billerFormArea = document.getElementById("billerFormArea");
    const selectedBillCategory = document.getElementById("selectedBillCategory");

    // CHECK REQUIRED ELEMENTS

    if (
        !billForm ||
        !billName ||
        !billCategoryGrid ||
        !billerFormArea ||
        !billList ||
        !fixedBillsList
    ) {
        console.error("Bills page: Required HTML elements are missing.");
        return;
    }

    // BILLER LIST

    const billers = {

        "Electricity": [
            "DESCO",
            "DPDC",
            "Palli Bidyut",
            "BPDB",
            "NESCO",
            "West Zone Power"
        ],

        "Gas": [
            "Titas Gas",
            "Jalalabad Gas",
            "Karnaphuli Gas"
        ],

        "Water": [
            "Dhaka WASA",
            "Chattogram WASA",
            "Rajshahi WASA",
            "Khulna WASA"
        ],

        "Internet": [
            "Link3",
            "AmberIT",
            "Carnival",
            "BDCOM",
            "SamOnline",
            "Other Internet Provider"
        ],

        "Telephone": [
            "BTCL",
            "AmberIT IP Phone"
        ],

        "Cable TV": [
            "AKASH DTH",
            "BumbellBee"
        ],

        "Credit Card": [
            "Visa Credit Card",
            "City Bank AMEX"
        ],

        "Government Fees": [
            "Land Development Tax",
            "e-Mutation Fee",
            "Passport Fee"
        ],

        "Other Bills": [
            "Garbage Collection Bill",
            "Home Cleaner Bill",
            "Other"
        ]
    };


    // CURRENCY FORMAT

    const taka = amount =>
        "৳" + Number(amount || 0).toLocaleString("en-BD", {
            maximumFractionDigits: 2
        });


    // HTML SECURITY

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    }


    // API REQUEST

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


    // CATEGORY CARD CLICK

    billCategoryGrid.querySelectorAll(".bill-category-card").forEach(card => {

        card.addEventListener("click", function () {

            const category = this.dataset.category;

            if (!billers[category]) {
                alert("Biller category not found.");
                return;
            }

            // Active card design

            billCategoryGrid.querySelectorAll(".bill-category-card").forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

            // Category heading

            selectedBillCategory.textContent = category + " Billers";

            // Clear old options

            billName.innerHTML = "";

            const defaultOption = document.createElement("option");
            defaultOption.value = "";
            defaultOption.textContent = "Choose a biller";

            billName.appendChild(defaultOption);

            // Add category billers

            billers[category].forEach(name => {

                const option = document.createElement("option");

                option.value = name;
                option.textContent = name;

                billName.appendChild(option);

            });

            // Show biller form

billerFormArea.hidden = false;
billerFormArea.style.display = "block";

billerFormArea.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
});

        });

    });


    // RENDER REGULAR BILLS

    function renderBills(bills) {

        if (!bills.length) {

            billList.innerHTML = "<p>No bills added yet.</p>";
            return;

        }

        billList.innerHTML = bills.map(bill => `

            <div class="data-card">

                <div>

                    <h3>${escapeHTML(bill.bill_name)}</h3>

                    <p>Amount: ${taka(bill.amount)}</p>

                    <p>Due: ${escapeHTML(bill.due_date)}</p>

                    <label>

                        <input
                            type="checkbox"
                            data-action="toggle-bill"
                            data-id="${Number(bill.id)}"
                            ${Number(bill.is_paid) === 1 ? "checked" : ""}
                        >

                        ${Number(bill.is_paid) === 1 ? "Paid ✓" : "Unpaid"}

                    </label>

                    <p>

                        <a
                            href="${BKASH_URL}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="primary-btn"
                            style="display:inline-block;text-decoration:none;margin-top:10px;"
                        >
                            Pay with bKash
                        </a>

                    </p>

                </div>

                <button
                    type="button"
                    class="delete-btn"
                    data-action="delete-bill"
                    data-id="${Number(bill.id)}"
                >
                    Delete
                </button>

            </div>

        `).join("");

    }


    // LOAD REGULAR BILLS

    async function loadRegularBills() {

        const result = await requestAPI("load");

        renderBills(result.bills || []);

    }


    // ADD BILL

    billForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!billName.value || !billAmount.value || !billDueDate.value) {
            alert("Please complete all bill details.");
            return;
        }

        try {

            await requestAPI("add_bill", {

                bill_name: billName.value,
                amount: billAmount.value,
                due_date: billDueDate.value

            });

            billForm.reset();

           billerFormArea.hidden = true;
billerFormArea.style.display = "none";

            billCategoryGrid.querySelectorAll(".bill-category-card").forEach(card => {
                card.classList.remove("active");
            });

            await loadRegularBills();

            alert("Bill added successfully!");

        } catch (error) {

            alert(error.message);

        }

    });


    // REGULAR BILL ACTIONS

    billList.addEventListener("click", async function (event) {

        const button = event.target.closest('[data-action="delete-bill"]');

        if (!button) return;

        const id = Number(button.dataset.id);

        if (!confirm("Delete this bill?")) return;

        try {

            await requestAPI("delete_bill", { id });

            await loadRegularBills();

        } catch (error) {

            alert(error.message);

        }

    });


    billList.addEventListener("change", async function (event) {

        const checkbox = event.target.closest('[data-action="toggle-bill"]');

        if (!checkbox) return;

        try {

            await requestAPI("toggle_bill", {
                id: Number(checkbox.dataset.id)
            });

            await loadRegularBills();

        } catch (error) {

            alert(error.message);

            await loadRegularBills();

        }

    });


    // RENDER MONTHLY FIXED BILLS

    function renderFixedBills(bills) {

        if (!bills.length) {

            fixedBillsList.innerHTML = "<p>No fixed bills found.</p>";
            return;

        }

        fixedBillsList.innerHTML = `

            <div class="fixed-bills-grid">

                ${bills.map(bill => `

                    <div class="fixed-bill-card">

                        <h3>${escapeHTML(bill.bill_name)}</h3>

                        <p>Due by: 5th of this month</p>

                        <p>Amount: ${taka(bill.amount)}</p>

                        <label class="fixed-bill-check">

                            <input
                                type="checkbox"
                                data-action="toggle-fixed"
                                data-id="${Number(bill.id)}"
                                ${Number(bill.is_paid) === 1 ? "checked" : ""}
                            >

                            ${Number(bill.is_paid) === 1
                                ? "Paid ✓"
                                : "Mark as Paid"}

                        </label>

                        <p>

                            <a
                                href="${BKASH_URL}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="primary-btn"
                                style="display:inline-block;text-decoration:none;margin-top:10px;"
                            >
                                Pay with bKash
                            </a>

                        </p>

                    </div>

                `).join("")}

            </div>

        `;

    }


    // LOAD FIXED BILLS

    async function loadFixedBills() {

        const result = await requestAPI("load_fixed_bills");

        renderFixedBills(result.fixed_bills || []);

    }


    // FIXED BILL CHECKBOX

    fixedBillsList.addEventListener("change", async function (event) {

        const checkbox = event.target.closest('[data-action="toggle-fixed"]');

        if (!checkbox) return;

        try {

            await requestAPI("toggle_fixed_bill", {
                id: Number(checkbox.dataset.id)
            });

            await loadFixedBills();

        } catch (error) {

            alert(error.message);

            await loadFixedBills();

        }

    });


    // LOAD PAGE

    async function loadBillsPage() {

        try {

            await Promise.all([
                loadRegularBills(),
                loadFixedBills()
            ]);

        } catch (error) {

            fixedBillsList.innerHTML =
                `<p>${escapeHTML(error.message)}</p>`;

            console.error("Bills loading error:", error);

        }

    }

    loadBillsPage();

});

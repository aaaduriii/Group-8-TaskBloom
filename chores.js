
const choreForm = document.getElementById("choreForm");
const choreTitle = document.getElementById("choreTitle");
const choreCategory = document.getElementById("choreCategory");
const choreDate = document.getElementById("choreDate");
const choreList = document.getElementById("choreList");
const choreFilter = document.getElementById("choreFilter");

const totalTasks = document.getElementById("totalTasks");
const pendingTasks = document.getElementById("pendingTasks");
const completedTasks = document.getElementById("completedTasks");

const storageKey = "taskbloom_chores_" + choreUserId;

let chores = JSON.parse(localStorage.getItem(storageKey)) || [];

choreDate.value = new Date().toLocaleDateString("en-CA");

function saveChores() {
    localStorage.setItem(storageKey, JSON.stringify(chores));
}

function updateStats() {
    totalTasks.textContent = chores.length;

    const completed = chores.filter(chore => chore.completed).length;
    const pending = chores.length - completed;

    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;
}

function renderChores() {
    updateStats();

    const filter = choreFilter.value;

    let filteredChores = chores.filter(chore => {
        if (filter === "Pending") return !chore.completed;
        if (filter === "Completed") return chore.completed;
        return true;
    });

    choreList.innerHTML = "";

    if (filteredChores.length === 0) {
        choreList.innerHTML =
            '<p class="empty-message">No chores found. Add a new task! 🌷</p>';
        return;
    }

    filteredChores.forEach(chore => {
        const item = document.createElement("div");
        item.className = "chore-item";

        if (chore.completed) {
            item.classList.add("completed");
        }

        const info = document.createElement("div");
        info.className = "chore-info";

        const title = document.createElement("h3");
        title.textContent = chore.title;

        const category = document.createElement("p");
        category.textContent = "Category: " + chore.category;

        const date = document.createElement("p");
        date.textContent = "Due: " + chore.date;

        const status = document.createElement("p");
        status.textContent = chore.completed ? "Status: Completed" : "Status: Pending";

        info.append(title, category, date, status);

        const actions = document.createElement("div");
        actions.className = "chore-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent = chore.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            const index = chores.findIndex(c => c.id === chore.id);
            if (index === -1) return;

            chores[index].completed = !chores[index].completed;
            saveChores();
            renderChores();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (!confirm("Are you sure you want to delete this chore?")) {
                return;
            }

            chores = chores.filter(c => c.id !== chore.id);
            saveChores();
            renderChores();
        });

        actions.append(completeButton, deleteButton);
        item.append(info, actions);
        choreList.appendChild(item);
    });
}

choreForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = choreTitle.value.trim();

    if (!title) {
        alert("Please enter a task name.");
        return;
    }

    const newChore = {
        id: Date.now(),
        title: title,
        category: choreCategory.value,
        date: choreDate.value,
        completed: false
    };

    chores.push(newChore);

    saveChores();
    renderChores();

    choreForm.reset();
    choreDate.value = new Date().toLocaleDateString("en-CA");
});

choreFilter.addEventListener("change", renderChores);

renderChores();

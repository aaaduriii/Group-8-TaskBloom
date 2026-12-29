
document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.getElementById("resourceSearch");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const resourceCards = document.querySelectorAll(".resource-card");
    const emptyMessage = document.querySelector(".empty-resources");

    let activeFilter = "all";

    function filterResources() {
        const searchText = searchInput.value.toLowerCase().trim();
        let visibleCount = 0;

        resourceCards.forEach(card => {
            const category = card.dataset.category;
            const text = card.textContent.toLowerCase();

            const matchesCategory =
                activeFilter === "all" || category === activeFilter;

            const matchesSearch = text.includes(searchText);

            if (matchesCategory && matchesSearch) {
                card.style.display = "";
                visibleCount++;
            } else {
                card.style.display = "none";
            }
        });

        let noResults = document.getElementById("noSearchResults");

        if (visibleCount === 0 && resourceCards.length > 0) {
            if (!noResults) {
                noResults = document.createElement("div");
                noResults.id = "noSearchResults";
                noResults.className = "empty-resources";
                noResults.innerHTML = `
                    <span>🔍</span>
                    <h3>No resources found</h3>
                    <p>Try another search or category.</p>
                `;
                document.getElementById("resourceGrid").appendChild(noResults);
            }

            noResults.style.display = "";
        } else if (noResults) {
            noResults.style.display = "none";
        }
    }

    searchInput.addEventListener("input", filterResources);

    filterButtons.forEach(button => {
        button.addEventListener("click", function () {
            filterButtons.forEach(btn => btn.classList.remove("active"));

            this.classList.add("active");
            activeFilter = this.dataset.filter;

            filterResources();
        });
    });

});

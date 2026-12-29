
document.addEventListener("DOMContentLoaded", function () {

    const saveButton = document.getElementById("saveBrainstorm");

    saveButton.addEventListener("click", async function () {

        const title = document.getElementById("brainstormTitle").value.trim();
        const mainIdea = document.getElementById("mainIdea").value.trim();
        const ideas = document.getElementById("brainstormIdeas").value.trim();
        const message = document.getElementById("brainstormMessage");

        if (!title || !mainIdea) {
            message.textContent = "Please enter a session title and main idea.";
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        try {

            const response = await fetch("save-brainstorm.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    session_title: title,
                    main_idea: mainIdea,
                    ideas_text: ideas
                })
            });

            const responseText = await response.text();

let result;

try {
    result = JSON.parse(responseText);
} catch (error) {
    throw new Error(
        "PHP Response: " + (responseText || "Empty response. Check PHP error log.")
    );
}

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to save session.");
            }

            message.textContent = result.message;
            document.dispatchEvent(new Event("brainstormSessionSaved"));

            document.getElementById("brainstormTitle").value = "";
            document.getElementById("mainIdea").value = "";
            document.getElementById("brainstormIdeas").value = "";

        } catch (error) {

            console.error("Brainstorm Error:", error);
            message.textContent = error.message;

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "💾 Save Brainstorming Session";

        }

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const generateButton = document.getElementById("bubuGenerate");
    const topicInput = document.getElementById("bubuTopic");
    const resultsBox = document.getElementById("bubuResults");

    if (!generateButton || !topicInput || !resultsBox) {
        return;
    }

    generateButton.addEventListener("click", async function () {

        const topic = topicInput.value.trim();

        if (!topic) {
            resultsBox.textContent = "Please enter a topic first.";
            return;
        }

        generateButton.disabled = true;
        generateButton.textContent = "Bubu is thinking... 🌷";
        resultsBox.textContent = "";

        try {

            const response = await fetch("bubu-generate.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify({
                    topic: topic
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to generate ideas.");
            }

            resultsBox.textContent = result.ideas;

        } catch (error) {

    console.error("Bubu Error:", error);
    resultsBox.textContent = error.message || String(error);

}
        finally {

            generateButton.disabled = false;
            generateButton.textContent = "✨ Generate Ideas";

        }

    });

});

// ==================================
// Load Saved Brainstorming Sessions
// ==================================

document.addEventListener("DOMContentLoaded", function () {

    const savedSessionsBox = document.getElementById(
        "savedBrainstormSessions"
    );

    if (!savedSessionsBox) {
        return;
    }

    async function loadSavedSessions() {

        savedSessionsBox.textContent = "Loading your saved sessions...";

        try {

            const response = await fetch("fetch-brainstorm.php", {
                method: "GET",
                credentials: "same-origin"
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load sessions.");
            }

            savedSessionsBox.innerHTML = "";

            if (result.sessions.length === 0) {
                savedSessionsBox.textContent =
                    "No saved brainstorming sessions yet. 🌱";
                return;
            }

            result.sessions.forEach(function (session) {

                const card = document.createElement("div");
                card.className = "saved-brainstorm-item";

                const title = document.createElement("h3");
                title.textContent = "🌸 " + session.session_title;

                const mainIdea = document.createElement("p");
                mainIdea.textContent = session.main_idea;

                const ideas = document.createElement("p");
                ideas.textContent =
                    session.ideas_text || "No additional ideas.";

                card.appendChild(title);
                card.appendChild(mainIdea);
                card.appendChild(ideas);

                savedSessionsBox.appendChild(card);

            });

        } catch (error) {

            console.error("Load Sessions Error:", error);

            savedSessionsBox.textContent = error.message;

        }
    }
    document.addEventListener("brainstormSessionSaved", loadSavedSessions);
    loadSavedSessions();

});


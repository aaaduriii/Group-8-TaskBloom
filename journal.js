
const journalForm = document.getElementById("journalForm");
const journalEntries = document.getElementById("journalEntries");

journalForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = document.getElementById("journalTitle").value.trim();
    const mood = document.getElementById("journalMood").value;
    const entryText = document.getElementById("journalText").value.trim();

    if (!title || !entryText) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch("journal_save.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: title,
                mood: mood,
                entry_text: entryText
            })
        });

        const result = await response.json();

        if (result.success) {
            alert("Your journal entry has been saved! 🌷");
            journalForm.reset();
            loadJournalEntries();
        } else {
            alert(result.message || "Could not save your entry.");
        }

    } catch (error) {
        console.error(error);
        alert("Something went wrong. Please try again.");
    }
});


async function loadJournalEntries() {
    try {
        const response = await fetch("journal_fetch.php");
        const result = await response.json();

        if (result.success && result.entries.length > 0) {
            journalEntries.innerHTML = "";

            result.entries.forEach(function (entry) {
                const card = document.createElement("div");
                card.className = "journal-entry-card";

                const title = document.createElement("h3");
                title.textContent = entry.title;

                const mood = document.createElement("p");
                mood.textContent = "Mood: " + entry.mood;

                const text = document.createElement("p");
                text.textContent = entry.entry_text;

                const date = document.createElement("small");
                date.textContent = entry.entry_date;

                card.append(title, mood, text, date);
                journalEntries.appendChild(card);
            });

        } else {
            journalEntries.textContent = "No journal entries yet. Start writing! 🌸";
        }

    } catch (error) {
        console.error(error);
        journalEntries.textContent = "Could not load journal entries.";
    }
}

loadJournalEntries();


// Bloom Journal Recommendation System

async function loadRecommendations() {

    const journalText = document.getElementById("journalText").value.trim();
    const selectedMood = document.getElementById("journalMood").value;

    const positiveBox = document.getElementById("positiveRecommendations");
    const improvementBox = document.getElementById("improvementRecommendations");
    const challengeBox = document.getElementById("challengeRecommendations");

    if (!journalText) {
        alert("Please write your journal entry first.");
        return;
    }

    // Mood-based fallback recommendations
    const moodFallbacks = {

        happy: {
            positive: [
                "You deserve to enjoy the little moments that make life beautiful.",
                "Your happiness is a beautiful reminder that life is full of possibilities.",
                "Your story is still unfolding. Enjoy every beautiful chapter."
            ],
            improvement: [
                "Keep growing, even when everything feels perfect.",
                "Protect your happiness by building habits that support your peace.",
                "Never stop becoming a better version of yourself."
            ],
            challenge: [
                "Write down three beautiful moments from today.",
                "Do something kind for someone without expecting anything in return.",
                "Celebrate one small achievement today."
            ]
        },

        calm: {
            positive: [
                "There is beauty in a peaceful mind and a grateful heart.",
                "Sometimes the most beautiful progress happens quietly.",
                "You are allowed to enjoy a life that feels peaceful."
            ],
            improvement: [
                "Protect your peace. Not everything deserves your energy.",
                "Make space for the things that truly matter.",
                "Keep your boundaries strong and your heart gentle."
            ],
            challenge: [
                "Spend 10 minutes today doing something that brings you peace.",
                "Enjoy a quiet moment without checking your phone.",
                "Write one sentence about what makes you feel peaceful."
            ]
        },

        neutral: {
            positive: [
                "Ordinary days are quietly building an extraordinary life.",
                "Even when nothing feels special, your growth is still happening.",
                "You are becoming someone your younger self would be proud of."
            ],
            improvement: [
                "You don't need a perfect plan. You need a small beginning.",
                "Stop waiting for the perfect moment. Create one.",
                "Give your dreams a little attention every day."
            ],
            challenge: [
                "Do one thing today that your future self will thank you for.",
                "Learn something new for at least 15 minutes.",
                "Complete one task you have been postponing."
            ]
        },

        sad: {
            positive: [
                "Your life is full of blessings. Allah is taking care of every little detail, even when you cannot see it."
            ],
            improvement: [
                "Whatever situation you face, keep your Tawakkul in Allah. Trust His timing and wisdom."
            ],
            challenge: [
                "Try to perform all five daily prayers consistently for the next 7 days."
            ]
        },

        stressed: {
            positive: [
                "You have survived days you once thought you couldn't handle.",
                "You are stronger than the difficult moments you are facing.",
                "Your worth is not measured by how much you accomplish."
            ],
            improvement: [
                "Slow down. You don't have to solve everything at once.",
                "Focus on what you can control and release what you cannot.",
                "Give yourself permission to rest without feeling guilty."
            ],
            challenge: [
                "Take a 15-minute break without checking your phone.",
                "Write down your three biggest worries and one small action for each.",
                "Spend 10 minutes doing something that relaxes your mind."
            ]
        },

        excited: {
            positive: [
                "Let your excitement remind you how much possibility life holds.",
                "Your dreams deserve the energy you are giving them.",
                "Your story is still being written. Keep moving forward."
            ],
            improvement: [
                "Turn your enthusiasm into consistent action.",
                "Dream big, but remember to build patiently.",
                "Stay focused even when new opportunities appear."
            ],
            challenge: [
                "Take the first step toward one goal you've been dreaming about.",
                "Spend 20 minutes working on something you are passionate about.",
                "Write down one exciting goal and its first three steps."
            ]
        },

        tired: {
            positive: [
                "Resting doesn't mean giving up. It means giving yourself room to grow.",
                "You did what you could today, and that matters.",
                "Even the strongest people need time to recharge."
            ],
            improvement: [
                "You don't have to finish everything today.",
                "Listen to your body instead of constantly pushing yourself.",
                "A healthy routine includes rest, not just productivity."
            ],
            challenge: [
                "Create a peaceful bedtime routine tonight.",
                "Take a short break and drink enough water today.",
                "Try to maintain a consistent sleeping schedule."
            ]
        },

        grateful: {
            positive: [
                "A grateful heart finds little reasons to smile everywhere.",
                "Your ability to appreciate small things is a beautiful strength.",
                "There is always something meaningful to be thankful for."
            ],
            improvement: [
                "Never let a busy life make you forget your blessings.",
                "Keep expressing appreciation to the people who matter.",
                "Let gratitude guide the way you see everyday life."
            ],
            challenge: [
                "Write down five things you genuinely appreciate today.",
                "Thank someone who has made a difference in your life.",
                "Start a small gratitude journal for the next seven days."
            ]
        }

    };

    try {

        const response = await fetch("journal_recommend.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                journal_text: journalText
            })
        });

        const result = await response.json();

        if (!result.success) {
            alert(result.message || "Could not generate recommendations.");
            return;
        }

        // Display recommendations
        function displayRecommendations(container, items) {

            container.innerHTML = "";

            items.forEach(function (item) {

                const paragraph = document.createElement("p");
                paragraph.textContent = "✨ " + item.text;

                container.appendChild(paragraph);

            });
        }

        // Check whether any database keyword matched
        const hasKeywordMatch =
            Array.isArray(result.matched_keywords) &&
            result.matched_keywords.length > 0;

        if (hasKeywordMatch) {

            // Use existing database recommendations
            displayRecommendations(
                positiveBox,
                result.recommendations.positive
            );

            displayRecommendations(
                improvementBox,
                result.recommendations.improvement
            );

            displayRecommendations(
                challengeBox,
                result.recommendations.challenge
            );

        } else {

            // No keyword matched: use selected mood
            const fallback = moodFallbacks[selectedMood];

            function getRandomRecommendation(items) {

                const randomIndex = Math.floor(
                    Math.random() * items.length
                );

                return [{
                    text: items[randomIndex]
                }];
            }

            displayRecommendations(
                positiveBox,
                getRandomRecommendation(fallback.positive)
            );

            displayRecommendations(
                improvementBox,
                getRandomRecommendation(fallback.improvement)
            );

            displayRecommendations(
                challengeBox,
                getRandomRecommendation(fallback.challenge)
            );

        }

    } catch (error) {

        console.error(error);

        alert("Something went wrong while generating recommendations.");

    }
}

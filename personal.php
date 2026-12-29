<?php

session_start();

if (!isset($_SESSION["user_id"])) {
    header("Location: login.html");
    exit;
}

if ($_SESSION["category"] !== "personal") {
    header("Location: login.html");
    exit;
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Personal Dashboard | TaskBloom</title>

    <link rel="stylesheet" href="dashboard.css">
    <link rel="stylesheet" href="personal.css">
</head>

<body class="personal-page">

    <div class="dashboard-container">

        <!-- Sidebar -->
        <aside class="sidebar">

            <h2 class="logo">TaskBloom 🌷</h2>

            <p class="sidebar-label">PERSONAL SPACE</p>

<nav>
    <a href="#" class="active">🏠 Dashboard</a>
    <a href="brainstorm.php">🧠 Brainstorming Studio</a>
    <a href="life-home.php">🏡 Life & Home</a>
    <a href="finance.php">🌷 Money Tracker</a>
    <a href="#wellbeing">🌿 My Wellbeing</a>
    <a href="journal.php">📖 Bloom Journal</a>
</nav>

            <div class="sidebar-bottom">
                <a href="login.html" id="logoutBtn">🚪 Logout</a>
            </div>

        </aside>


        <!-- Main Content -->
        <main class="main-content">

            <!-- Header -->
            
<header class="dashboard-header">

    <div>
        <div class="personal-heading">

    <img src="A_Flower_Kitty_Infinite_Loop.gif"
         alt="Cute Cat"
         class="heading-cat">

    <div>
        <h1>Hello, Creative Soul! 🌷</h1>
        <p>Make today meaningful, at your own pace.</p>
        <div id="selectedProfession"></div>
    </div>

</div>
    </div>

    <div class="profile-box">
        <span>👤</span>
        <span id="userName">My Profile</span>
    </div>

</header>


           
<!-- Profession Selection -->
<section class="profession-section" id="professionSection">

    <div class="profession-heading">
        <div>
            <h2>✨ What Do You Do?</h2>
            <p>Choose your profession and personalize your workspace.</p>
        </div>
        <span class="profession-emoji">🌷</span>
    </div>

    <div class="profession-grid">

        <label class="profession-option">
            <input type="checkbox" value="Art & Illustration">
            <span>🎨</span>
            <h3>Art & Illustration</h3>
            <p>Painter, Cartoonist, Illustrator, Digital Artist</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Writing & Publishing">
            <span>✍️</span>
            <h3>Writing & Publishing</h3>
            <p>Writer, Author, Blogger, Editor</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Handmade & Craft">
            <span>🧶</span>
            <h3>Handmade & Craft</h3>
            <p>Craft Maker, Designer, Handmade Seller</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Media & Digital Content">
            <span>📸</span>
            <h3>Media & Digital Content</h3>
            <p>Content Creator, Photographer, Video Editor</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Music & Performing Arts">
            <span>🎵</span>
            <h3>Music & Performing Arts</h3>
            <p>Singer, Musician, Performer</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Digital & Technology">
            <span>💻</span>
            <h3>Digital & Technology</h3>
            <p>Developer, Freelancer, Tech Professional</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Home-based & Independent Business">
            <span>🏪</span>
            <h3>Home-based Business</h3>
            <p>Entrepreneur, Online Seller, Business Owner</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Teaching & Knowledge Sharing">
            <span>📚</span>
            <h3>Teaching & Knowledge Sharing</h3>
            <p>Teacher, Tutor, Trainer</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Household & Personal Life">
            <span>🏡</span>
            <h3>Household & Personal Life</h3>
            <p>Homemaker, Caregiver, Home Manager</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Creative Products & Services">
            <span>🌸</span>
            <h3>Creative Products & Services</h3>
            <p>Creative Service Provider, Designer</p>
        </label>

        <label class="profession-option">
            <input type="checkbox" value="Others" id="otherProfession">
            <span>💡</span>
            <h3>Others</h3>
            <p>Write your own profession</p>
        </label>

    </div>

    <div class="other-profession-box" id="otherProfessionBox" hidden>
        <input type="text" id="customProfession"
               placeholder="Enter your profession">
    </div>

    <button type="button" id="saveProfession">
        Save My Profession ✓
    </button>

    <p id="professionMessage"></p>

</section>

            <!-- Welcome Section -->
            <section class="welcome-card">

                <div>
                    <h2>Your Life, Your Creativity, Your Growth.</h2>
                    <p>
                        Organize your daily life, explore your creativity
                        and take care of yourself.
                    </p>
                </div>

                <span class="welcome-icon">🌸</span>

            </section>
      

            <!-- Feature Cards -->
<!-- Personal Dashboard Top Widgets -->
<div class="personal-top-widgets">
<!-- Daily Routine Tracker -->
<section class="routine-section">

    <div class="routine-heading">
        <div>
            <h2>🌞 My Daily Routine</h2>
            <p>Complete your daily activities, one step at a time.</p>
        </div>
        <span class="routine-date" id="routineDate"></span>
    </div>

    <div class="routine-progress">
        <div class="progress-info">
            <span>Today's Progress</span>
            <span id="routineProgressText">0% Completed</span>
        </div>

        <div class="progress-bar">
            <div class="progress-fill" id="routineProgressFill"></div>
        </div>
    </div>

    <div class="routine-list" id="routineList">

        <label class="routine-item">
            <input type="checkbox" value="Morning Prayer">
            <span>🌅 Morning Prayer</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Breakfast">
            <span>🍳 Breakfast</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Exercise">
            <span>🏃 Exercise / Workout</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Work or Study">
            <span>💻 Work / Study Time</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Lunch">
            <span>🍲 Lunch</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Afternoon Prayer">
            <span>🕌 Afternoon Prayer</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Evening Prayer">
            <span>🌇 Evening Prayer</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Dinner">
            <span>🍽️ Dinner</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Night Prayer">
            <span>🌙 Night Prayer</span>
        </label>

        <label class="routine-item">
            <input type="checkbox" value="Sleep">
            <span>😴 Get Enough Sleep</span>
        </label>

    </div>

</section>
    <!-- Weather Section -->
<section class="weather-section" id="weatherSection">

    <div class="weather-heading">
        <div>
            <h2>🌤️ Today's Weather</h2>
            <p id="weatherCity">Dhaka, Bangladesh</p>
        </div>
        <span id="weatherIcon">☀️</span>
    </div>

    <div class="weather-card" id="weatherCard">

        <div class="weather-main">
            <h2 id="weatherTemperature">--°C</h2>
            <p id="weatherDescription">Loading weather...</p>
        </div>

        <div class="weather-details">

            <div>
                <span>💧</span>
                <p>Humidity</p>
                <strong id="weatherHumidity">--%</strong>
            </div>

            <div>
                <span>💨</span>
                <p>Wind Speed</p>
                <strong id="weatherWind">-- km/h</strong>
            </div>

        </div>

        <p id="weatherUpdated">Updating weather...</p>

    </div>

</section>

</div>

            <section class="feature-section">

                <h2>Your Personal Space</h2>

                <div class="feature-grid">

<a href="finance.php" class="feature-card money-tracker-card">
    <span class="feature-icon">💸</span>
    <h3>Money Tracker</h3>
    <p>Track your monthly expenses, manage bills, control your budget and build savings.</p>
    <span class="card-link">Explore →</span>
</a>


                    

                    <a href="brainstorm.php" class="feature-card creative-card">
    <span class="feature-icon">🧠</span>
    <h3>Brainstorming Studio</h3>
    <p>Explore your thoughts, develop ideas and save your brainstorming sessions.</p>
    <span class="card-link">Explore →</span>
</a>


<a href="life-home.php" class="feature-card home-card">
                        <span class="feature-icon">🏡</span>
                        <h3>Life & Home Manager</h3>
                        <p>Organize your daily routine and home tasks.</p>
                        <span class="card-link">Explore →</span>
                    </a>


                   

<a href="exercise-challenge.php" class="feature-card wellbeing-card">
                        <span class="feature-icon">🌿</span>
                        <h3>My Wellbeing</h3>
                        <p>Take care of your mind and body.</p>
                        <span class="card-link">Explore →</span>
                    </a>
                    <a href="journal.php" class="feature-card journal-card">
                        <span class="feature-icon">📖</span>
                        <h3>Bloom Journal</h3>
                        <p>Write your thoughts, track your mood and discover personal insights.</p>
                    <span class="card-link">Open Journal →</span>
                    </a>

                </div>

            </section>


            <!-- Daily Focus -->
            <section class="daily-focus">

                <h2>Today's Focus ☀️</h2>

                <div class="focus-card">
                    <span>🌼</span>
                    <div>
                        <h3>Small steps make a big difference.</h3>
                        <p>Do something meaningful for yourself today.</p>
                    </div>
                </div>

            </section>


            <!-- Feature Sections: To be developed -->
            


            <section id="home" class="placeholder-section">
                <h2>🏡 Life & Home Manager</h2>
                <p>Your daily home planner will appear here.</p>
            </section>

                   </main>

    </div>

    <!-- Personal Dashboard JavaScript -->
    <script src="personal.js"></script>

</body>
</html>


document.addEventListener("DOMContentLoaded", () => {

    const display = document.getElementById("timerDisplay");
    const status = document.getElementById("timerStatus");

    const startButton = document.getElementById("startButton");
    const pauseButton = document.getElementById("pauseButton");
    const resetButton = document.getElementById("resetButton");

    const modeButtons = document.querySelectorAll(".mode-button");
    const customBox = document.getElementById("customDuration");
    const customInput = document.getElementById("customMinutes");

    const soundButtons = document.querySelectorAll(".sound-button");
    const soundStatus = document.getElementById("soundStatus");

    let selectedMode = "pomodoro";
    let duration = 25 * 60;
    let remaining = duration;

    let timerInterval = null;
    let isRunning = false;
    let startedAt = null;

    // Audio variables
let audioContext = null;
let activeSound = null;
let activeNodes = [];
let soundTimers = [];

    function formatTime(seconds) {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(secs).padStart(2, "0")
        );
    }

    function updateDisplay() {
        display.textContent = formatTime(remaining);
    }

    function stopTimer() {
        clearInterval(timerInterval);
        timerInterval = null;
        isRunning = false;
    }

    function getDuration() {
        if (selectedMode === "pomodoro") {
            return 25 * 60;
        }

        const minutes = Math.max(
            1,
            Math.min(180, Number(customInput.value) || 30)
        );

        customInput.value = minutes;

        return minutes * 60;
    }

    function resetTimer() {
        stopTimer();

        duration = getDuration();
        remaining = duration;
        startedAt = null;

        updateDisplay();

        status.textContent = "Ready when you are 🌷";
        startButton.textContent = "▶ Start Focus";
    }

    function getLocalDateTime() {
        const now = new Date();

        const pad = value => String(value).padStart(2, "0");

        return (
            now.getFullYear() + "-" +
            pad(now.getMonth() + 1) + "-" +
            pad(now.getDate()) + " " +
            pad(now.getHours()) + ":" +
            pad(now.getMinutes()) + ":" +
            pad(now.getSeconds())
        );
    }

    async function saveCompletedSession() {

        const completedMinutes = Math.round(duration / 60);

        const formData = new URLSearchParams();

        formData.append("action", "save_session");
        formData.append("duration", completedMinutes);
        formData.append("session_type", selectedMode);
        formData.append("started_at", startedAt);

        try {

            const response = await fetch("focus-studio.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                },
                body: formData.toString()
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Session save failed.");
            }

            status.textContent = "Session saved successfully! 🌸";

            startButton.disabled = false;
            startButton.textContent = "▶ Start Focus";

            setTimeout(() => {
                window.location.reload();
            }, 1500);

        } catch (error) {

            console.error(error);

            status.textContent = "Could not save session. Please try again.";

            alert("Your focus session could not be saved. Please refresh and check your connection.");

            startButton.disabled = false;
            startButton.textContent = "▶ Start Focus";
        }
    }

    function completeTimer() {

        stopTimer();

        remaining = 0;
        updateDisplay();

        status.textContent = "Amazing! You completed your focus session! 🎉";

        startButton.disabled = true;

        saveCompletedSession();
    }

    function startTimer() {

        if (isRunning) return;

        if (remaining <= 0) {
            resetTimer();
        }

        if (!startedAt) {
            startedAt = getLocalDateTime();
        }

        isRunning = true;

        status.textContent = "You're doing great. Keep focusing! 🌱";
        startButton.textContent = "⏱️ Focusing...";
        
        timerInterval = setInterval(() => {

            remaining--;

            updateDisplay();

            if (remaining <= 0) {
                completeTimer();
            }

        }, 1000);
    }

    // Start button
    startButton.addEventListener("click", startTimer);

    // Pause button
    pauseButton.addEventListener("click", () => {

        if (!isRunning) return;

        stopTimer();

        status.textContent = "Paused. Take a little breath. 🌸";
        startButton.textContent = "▶ Resume Focus";
    });

    // Reset button
    resetButton.addEventListener("click", () => {
        resetTimer();
    });

    // Change timer mode
    modeButtons.forEach(button => {

        button.addEventListener("click", () => {

            if (isRunning) {
                alert("Pause the timer before changing modes.");
                return;
            }

            selectedMode = button.dataset.mode;

            modeButtons.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            customBox.style.display =
                selectedMode === "custom" ? "block" : "none";

            resetTimer();
        });

    });

    // Update custom timer
    customInput.addEventListener("change", () => {

        if (selectedMode === "custom" && !isRunning) {
            resetTimer();
        }

    });


    // Beautiful Ambient Sound Studio

    function stopSound() {
        soundTimers.forEach(timer => clearInterval(timer));
        soundTimers = [];

        activeNodes.forEach(node => {
            try {
                if (node.stop) node.stop();
                if (node.disconnect) node.disconnect();
            } catch (error) {}
        });

        activeNodes = [];

        if (audioContext) {
            audioContext.close();
            audioContext = null;
        }

        activeSound = null;

        soundButtons.forEach(button => {
            button.classList.remove("active");
        });

        soundStatus.textContent = "Sound is off. 🌸";
    }

    function createNoise(context) {
        const bufferSize = context.sampleRate * 4;
        const buffer = context.createBuffer(
            1,
            bufferSize,
            context.sampleRate
        );

        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const source = context.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        activeNodes.push(source);
        return source;
    }

    function addNode(node) {
        activeNodes.push(node);
        return node;
    }

    // Soft piano-like melody
    function playPiano() {
        const notes = [
            261.63, 329.63, 392.00, 329.63,
            293.66, 349.23, 440.00, 349.23,
            261.63, 329.63, 392.00, 523.25,
            440.00, 392.00, 329.63, 293.66
        ];

        let noteIndex = 0;

        function playNote() {
            if (!audioContext) return;

            const frequency = notes[noteIndex % notes.length];
            const now = audioContext.currentTime;

            const oscillator = audioContext.createOscillator();
            const secondHarmonic = audioContext.createOscillator();
            const gain = audioContext.createGain();

            oscillator.type = "triangle";
            oscillator.frequency.value = frequency;

            secondHarmonic.type = "sine";
            secondHarmonic.frequency.value = frequency * 2;

            const harmonicGain = audioContext.createGain();
            harmonicGain.gain.value = 0.16;

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.13, now + 0.025);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.7);

            oscillator.connect(gain);
            secondHarmonic.connect(harmonicGain);
            harmonicGain.connect(gain);
            gain.connect(audioContext.destination);

            oscillator.start(now);
            secondHarmonic.start(now);

            oscillator.stop(now + 1.8);
secondHarmonic.stop(now + 1.8);

oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
};

secondHarmonic.onended = () => {
    secondHarmonic.disconnect();
    harmonicGain.disconnect();
};

noteIndex++;
        }

        playNote();
        soundTimers.push(setInterval(playNote, 650));
    }

    // Gentle waterfall sound
    function playWaterfall() {
        const noise = createNoise(audioContext);

        const lowFilter = audioContext.createBiquadFilter();
        lowFilter.type = "highpass";
        lowFilter.frequency.value = 120;

        const highFilter = audioContext.createBiquadFilter();
        highFilter.type = "lowpass";
        highFilter.frequency.value = 2200;

        const gain = audioContext.createGain();
        gain.gain.value = 0.19;

        noise.connect(lowFilter);
        lowFilter.connect(highFilter);
        highFilter.connect(gain);
        gain.connect(audioContext.destination);
    }

    // Bird chirping layered over waterfall
    function playBirds() {
        const noise = createNoise(audioContext);

        const filter = audioContext.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1100;
        filter.Q.value = 0.6;

        const waterGain = audioContext.createGain();
        waterGain.gain.value = 0.13;

        noise.connect(filter);
        filter.connect(waterGain);
        waterGain.connect(audioContext.destination);

        function chirp() {
            if (!audioContext) return;

            const now = audioContext.currentTime;
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            const panner = audioContext.createStereoPanner();

            const startFrequency = 1800 + Math.random() * 900;

            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(startFrequency, now);
            oscillator.frequency.exponentialRampToValueAtTime(
                startFrequency * 1.5,
                now + 0.12
            );
            oscillator.frequency.exponentialRampToValueAtTime(
                startFrequency * 0.85,
                now + 0.28
            );

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.045, now + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

            panner.pan.value = Math.random() * 1.6 - 0.8;

            oscillator.connect(gain);
            gain.connect(panner);
            panner.connect(audioContext.destination);

            oscillator.start(now);
            oscillator.stop(now + 0.32);

            activeNodes.push(oscillator);
        }

        chirp();

        soundTimers.push(
            setInterval(chirp, 1100 + Math.random() * 900)
        );
    }

    // Delta binaural beat: 100 Hz left, 102 Hz right
    function playDelta() {
        const leftOscillator = audioContext.createOscillator();
        const rightOscillator = audioContext.createOscillator();

        const leftGain = audioContext.createGain();
        const rightGain = audioContext.createGain();

        const leftPan = audioContext.createStereoPanner();
        const rightPan = audioContext.createStereoPanner();

        leftOscillator.frequency.value = 100;
        rightOscillator.frequency.value = 102;

        leftOscillator.type = "sine";
        rightOscillator.type = "sine";

        leftGain.gain.value = 0.045;
        rightGain.gain.value = 0.045;

        leftPan.pan.value = -1;
        rightPan.pan.value = 1;

        leftOscillator.connect(leftGain);
        leftGain.connect(leftPan);
        leftPan.connect(audioContext.destination);

        rightOscillator.connect(rightGain);
        rightGain.connect(rightPan);
        rightPan.connect(audioContext.destination);

        leftOscillator.start();
        rightOscillator.start();

        activeNodes.push(
            leftOscillator,
            rightOscillator
        );
    }

    async function playSound(type) {
        if (activeSound === type) {
            stopSound();
            return;
        }

        stopSound();

        try {
            audioContext = new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

            await audioContext.resume();

            if (type === "piano") {
                playPiano();
                soundStatus.textContent = "🎹 Soft piano is playing.";
            }

            else if (type === "delta") {
                playDelta();
                soundStatus.textContent = "🌙 Delta waves are playing. Use headphones.";
            }

            else if (type === "waterfall") {
                playWaterfall();
                soundStatus.textContent = "🌊 Waterfall sound is playing.";
            }

            else if (type === "birds") {
                playBirds();
                soundStatus.textContent = "🐦 Waterfall and birds are playing.";
            }

            activeSound = type;

            soundButtons.forEach(button => {
                button.classList.toggle(
                    "active",
                    button.dataset.sound === type
                );
            });

        } catch (error) {
            console.error(error);
            stopSound();
            soundStatus.textContent = "Could not play sound in this browser.";
        }
    }

    soundButtons.forEach(button => {
        button.addEventListener("click", () => {
            playSound(button.dataset.sound);
        });
    });
// Initial setup
updateDisplay();

});
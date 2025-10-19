document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // UI: Page Load Animation
    // ----------------------------------------------------
    setTimeout(() => {
        document.body.classList.remove('hidden');
    }, 10);

    // ----------------------------------------------------
    // Core Configuration (Developer Configurable)
    // ----------------------------------------------------
    const MAX_LEADERBOARD_ENTRIES = 50;
    // --- DEVELOPER CONFIGURATION: SET DURATION HERE (IN SECONDS) ---
    const DEVELOPER_TIMER_DURATION = 180; // 3 minutes
    // ---------------------------------------------------------------
    
    let leaderboardData = JSON.parse(localStorage.getItem('giveawayLeaderboard')) || [];
    let countdownInterval;
    let timerRunning = false;

    // ----------------------------------------------------
    // DOM Elements
    // ----------------------------------------------------
    const form = document.getElementById('submission-form');
    const nameInput = document.getElementById('name-input');
    const scoreInput = document.getElementById('score-input');
    const leaderboardBody = document.getElementById('leaderboard-body');
    const emptyMessage = document.getElementById('empty-message');

    // Timer Elements
    const countdownDisplay = document.getElementById('countdown-display');
    const startTimerBtn = document.getElementById('start-timer-btn');
    const resetTimerBtn = document.getElementById('reset-timer-btn');
    const timerMessage = document.getElementById('timer-message');

    // Image Upload Elements
    const imageUploadInput = document.getElementById('image-upload-input');
    const imagePreview = document.getElementById('image-preview');
    const uploadedImage = document.getElementById('uploaded-image');
    const clearUploadBtn = document.getElementById('clear-upload-btn');

    // ----------------------------------------------------
    // Leaderboard System
    // ----------------------------------------------------

    function renderLeaderboard() {
        leaderboardData.sort((a, b) => b.score - a.score);
        leaderboardBody.innerHTML = '';
        
        if (leaderboardData.length === 0) {
            emptyMessage.classList.remove('hidden');
        } else {
            emptyMessage.classList.add('hidden');
        }

        const topEntries = leaderboardData.slice(0, MAX_LEADERBOARD_ENTRIES);

        topEntries.forEach((entry, index) => {
            const row = leaderboardBody.insertRow();
            row.classList.add('leaderboard-entry'); 

            const rankCell = row.insertCell();
            const nameCell = row.insertCell();
            const scoreCell = row.insertCell();

            rankCell.textContent = index + 1;
            nameCell.textContent = entry.name;
            scoreCell.textContent = entry.score.toLocaleString();

            // Icons for top 3
            if (index === 0) rankCell.innerHTML = '🥇';
            if (index === 1) rankCell.innerHTML = '🥈';
            if (index === 2) rankCell.innerHTML = '🥉';
        });

        localStorage.setItem('giveawayLeaderboard', JSON.stringify(leaderboardData));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = nameInput.value.trim().substring(0, 20);
        const score = parseInt(scoreInput.value, 10);

        if (name && !isNaN(score) && score >= 0) {
            const newEntry = { name, score, timestamp: Date.now() };
            leaderboardData.push(newEntry);
            renderLeaderboard();
            nameInput.value = '';
            scoreInput.value = '';
        } else {
            alert('Please enter a valid name and a non-negative score.');
        }
    });

    // ----------------------------------------------------
    // Countdown Timer (Developer-only)
    // ----------------------------------------------------

    function formatTime(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function startCountdown(duration) {
        let timeRemaining = duration;
        timerRunning = true;
        startTimerBtn.disabled = true;
        resetTimerBtn.disabled = false;
        timerMessage.classList.add('hidden');
        countdownDisplay.classList.remove('countdown-flash');

        countdownInterval = setInterval(() => {
            timeRemaining--;
            countdownDisplay.textContent = formatTime(timeRemaining);

            // Flash animation
            if (timeRemaining < 10 && timeRemaining > 0) {
                countdownDisplay.classList.add('countdown-flash');
            } else {
                countdownDisplay.classList.remove('countdown-flash');
            }
            
            // Timer Over
            if (timeRemaining <= 0) {
                clearInterval(countdownInterval);
                timerRunning = false;
                countdownDisplay.textContent = '00:00';
                timerMessage.textContent = "CHALLENGE OVER";
                timerMessage.classList.remove('hidden');
                startTimerBtn.disabled = true;
            }
        }, 1000);
    }

    function resetTimer() {
        clearInterval(countdownInterval);
        timerRunning = false;
        
        // Resets to the developer-defined constant
        countdownDisplay.textContent = formatTime(DEVELOPER_TIMER_DURATION);

        startTimerBtn.disabled = false;
        resetTimerBtn.disabled = true;
        timerMessage.classList.add('hidden');
        countdownDisplay.classList.remove('countdown-flash');
    }

    startTimerBtn.addEventListener('click', () => {
        if (!timerRunning) {
            startCountdown(DEVELOPER_TIMER_DURATION);
        }
    });

    resetTimerBtn.addEventListener('click', resetTimer);

    // ----------------------------------------------------
    // Image Upload Feature
    // ----------------------------------------------------

    function clearImageUpload() {
        imageUploadInput.value = '';
        uploadedImage.src = '#';
        imagePreview.classList.add('hidden');
        clearUploadBtn.disabled = true;
    }

    imageUploadInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                uploadedImage.src = e.target.result;
                imagePreview.classList.remove('hidden');
                clearUploadBtn.disabled = false;
            };
            reader.readAsDataURL(file);
        } else {
            clearImageUpload();
        }
    });

    clearUploadBtn.addEventListener('click', clearImageUpload);

    // ----------------------------------------------------
    // Initialization
    // ----------------------------------------------------
    renderLeaderboard();
    resetTimer(); // Initialize timer display
});

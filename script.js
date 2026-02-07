
document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultScreen = document.getElementById('result-screen');

    const startBtn = document.getElementById('start-btn');
    const nextBtn = document.getElementById('next-btn');
    const restartBtn = document.getElementById('restart-btn');

    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const currentQuestionNumEl = document.getElementById('current-question-num');
    const totalQsEl = document.getElementById('total-qs');
    const currentScoreEl = document.getElementById('current-score');
    const finalScoreEl = document.getElementById('final-score');
    const progressBar = document.getElementById('progress');
    const totalQuestionsCountEl = document.getElementById('total-questions-count');
    const unitSelect = document.getElementById('unit-select');

    // Data
    const allQuestions = window.quizData || [];
    let currentQuestions = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let totalQuestions = 0;
    let answered = false;

    // Initialize
    init();

    function init() {
        totalQuestionsCountEl.textContent = allQuestions.length;
        populateUnits();
    }

    function populateUnits() {
        if (!allQuestions.length) return;

        // Extract unique units
        const units = [...new Set(allQuestions.map(q => q.unit))].sort((a, b) => a - b);

        units.forEach(unit => {
            if (!unit) return;
            const option = document.createElement('option');
            option.value = unit;
            option.textContent = `Unit ${unit}`;
            unitSelect.appendChild(option);
        });

        // Update count on change
        unitSelect.addEventListener('change', () => {
            const unit = unitSelect.value;
            let count = 0;
            if (unit === 'all') {
                count = allQuestions.length;
            } else {
                count = allQuestions.filter(q => q.unit == unit).length;
            }
            totalQuestionsCountEl.textContent = count;
        });
    }

    // Event Listeners
    startBtn.addEventListener('click', startQuiz);
    nextBtn.addEventListener('click', handleNextButton);
    restartBtn.addEventListener('click', () => {
        showScreen(startScreen);
    });

    function startQuiz() {
        console.log("Starting Quiz...");
        const selectedUnit = unitSelect.value;
        let pool = [];

        if (selectedUnit === 'all') {
            // Mix mode: 100 random questions
            pool = [...allQuestions];
            pool.sort(() => Math.random() - 0.5);
            currentQuestions = pool.slice(0, 100);
        } else {
            // Unit mode: 25 random questions from that unit
            pool = allQuestions.filter(q => q.unit == selectedUnit);
            pool.sort(() => Math.random() - 0.5);
            currentQuestions = pool.slice(0, 25);
        }

        if (!currentQuestions || currentQuestions.length === 0) {
            alert("No questions found for this selection!");
            return;
        }

        currentQuestionIndex = 0;
        score = 0;
        answered = false;

        totalQuestions = currentQuestions.length;

        showScreen(quizScreen);
        updateStats();
        loadQuestion();
    }

    function loadQuestion() {
        answered = false;
        nextBtn.disabled = true;
        nextBtn.textContent = "Next Question";

        const q = currentQuestions[currentQuestionIndex];

        // Update UI
        questionText.textContent = q.question;
        currentQuestionNumEl.textContent = currentQuestionIndex + 1;
        totalQsEl.textContent = totalQuestions;

        // Progress bar
        const progressPercent = ((currentQuestionIndex) / totalQuestions) * 100;
        progressBar.style.width = `${progressPercent}%`;

        // Clear options
        optionsContainer.innerHTML = '';

        // Create options
        const options = ['a', 'b', 'c', 'd'];
        // Shuffle options
        options.sort(() => Math.random() - 0.5);

        options.forEach(optKey => {
            const optText = q.options[optKey];
            if (!optText) return; // Skip if empty

            const btn = document.createElement('button');
            btn.classList.add('option-btn');
            btn.textContent = optText;
            btn.dataset.key = optKey;

            btn.addEventListener('click', () => checkAnswer(optKey, btn));
            optionsContainer.appendChild(btn);
        });
    }

    function checkAnswer(selectedKey, selectedBtn) {
        if (answered) return; // Prevent multiple clicks
        answered = true;

        const q = currentQuestions[currentQuestionIndex];
        const correctKey = q.answer;

        // Visual feedback
        const allBtns = optionsContainer.querySelectorAll('.option-btn');

        if (selectedKey === correctKey) {
            selectedBtn.classList.add('correct');
            score++;
            currentScoreEl.textContent = score;
        } else {
            selectedBtn.classList.add('wrong');
            // Highlight correct one
            allBtns.forEach(btn => {
                if (btn.dataset.key === correctKey) {
                    btn.classList.add('correct');
                }
            });
        }

        // Disable all buttons
        allBtns.forEach(btn => btn.disabled = true);

        // Enable Next
        nextBtn.disabled = false;

        if (currentQuestionIndex === totalQuestions - 1) {
            nextBtn.textContent = "Finish Quiz";
        }
    }

    function handleNextButton() {
        if (currentQuestionIndex < totalQuestions - 1) {
            currentQuestionIndex++;
            loadQuestion();
        } else {
            endQuiz();
        }
    }

    function endQuiz() {
        showScreen(resultScreen);
        finalScoreEl.textContent = `${score} / ${totalQuestions}`;
    }

    function showScreen(screen) {
        // Hide all
        [startScreen, quizScreen, resultScreen].forEach(s => s.classList.remove('active'));
        // Show target
        screen.classList.add('active');
    }

    function updateStats() {
        currentScoreEl.textContent = score;
    }
});

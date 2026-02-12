const socket = io(); // establish WebSocket connection

let currentQuestion = {};
let score = 0;
let timer = 0;

// Start quiz
document.getElementById('start-quiz-btn').addEventListener('click', () => {
    document.getElementById('main-container').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'block';
});

// Render question and options
socket.on('newQuestion', (question) => {
    currentQuestion = question;
    document.getElementById('question-title').innerText = question.question;
    const optionsList = document.getElementById('options-list');
    optionsList.innerHTML = '';
    question.options.forEach((option) => {
        const optionElement = document.createElement('li');
        optionElement.textContent = option;
        optionsList.appendChild(optionElement);
    });
});

// Handle answer submission
document.getElementById('submit-btn').addEventListener('click', () => {
    const answer = getSelectedOption();
    socket.emit('answer', answer);
});

// Get selected option
function getSelectedOption() {
    const optionsList = document.getElementById('options-list');
    const selectedOption = Array.prototype.filter.call(optionsList.children, (option) => {
        return option.classList.contains('selected');
    })[0];
    return selectedOption.textContent;
}

// Update score display
socket.on('updateScore', (newScore) => {
    score = newScore;
    document.getElementById('score-display').innerText = `Score: ${score}`;
});

// End quiz and return to the main page
document.getElementById('end-quiz-btn').addEventListener('click', () => {
    socket.emit('endQuiz');
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('main-container').style.display = 'block';
});

// Option button functionality (optional)
document.getElementById('options-btn').addEventListener('click', () => {
    alert('Options are not implemented yet.');
});

// Handle quiz completion
socket.on('quizComplete', () => {
    alert(`Quiz complete! Your final score is ${score}`);
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('main-container').style.display = 'block';
});

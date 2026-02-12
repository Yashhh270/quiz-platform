const socket = io(); // Initialize Socket.IO connection

let currentQuestion = null;
let score = 0;

// Access key submission
document.getElementById('submit-access-key').addEventListener('click', () => {
    const accessKey = document.getElementById('access-key-input').value;
    socket.emit('validateAccessKey', accessKey); // Send access key to server
});

// Receive confirmation of access key validation
socket.on('accessKeyValidated', (isValid) => {
    if (isValid) {
        document.querySelector('.access-key-container').style.display = 'none'; // Hide access key input
        document.querySelector('.quiz-container').style.display = 'block'; // Show quiz
        socket.emit('requestQuestions'); // Request questions if access key is valid
    } else {
        alert('Invalid access key!'); // Alert if the access key is incorrect
    }
});

// Receive new question from the server
socket.on('newQuestion', (question) => {
    currentQuestion = question;
    renderQuestion();
});

// Function to render the current question and options
function renderQuestion() {
    if (currentQuestion) {
        document.getElementById('question-title').textContent = currentQuestion.question;

        const optionsList = document.getElementById('options-list');
        optionsList.innerHTML = ''; // Clear existing options

        currentQuestion.options.forEach(option => {
            const li = document.createElement('li');
            li.textContent = option; // Option text

            // Add event listener to apply glow effect on click
            li.addEventListener('click', () => {
                // Remove glow from all options
                document.querySelectorAll('#options-list li').forEach(item => item.classList.remove('selected'));
                
                // Add glow to the selected option
                li.classList.add('selected');

                // Optional: Set the value for the answer submission
                document.getElementById('selected-answer').value = option;
            });

            optionsList.appendChild(li);
        });
    }
}

// Submit answer event
document.getElementById('submit-btn').addEventListener('click', () => {
    const selectedOption = document.querySelector('#options-list li.selected');
    if (selectedOption) {
        const answer = selectedOption.textContent; // Get the answer from the selected option
        socket.emit('answer', answer); // Send the selected answer to the server
    } else {
        alert('Please select an answer!'); // Alert if no option is selected
    }
});

// End quiz event
document.getElementById('end-quiz-btn').addEventListener('click', () => {
    window.location.href = 'index.html'; // Redirect back to the main page
});

// Handle quiz completion
socket.on('quizComplete', (finalScore) => {
    alert(`Quiz complete! Your final score is ${finalScore}.`);
    window.location.href = 'index.html'; // Redirect to the main page
});

// Reset for retaking quiz
window.onload = function() {
    socket.emit('retakeQuiz'); // Notify server to reset the quiz state
};

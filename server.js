const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server); // Initialize Socket.IO here

app.use(express.static('public')); // Serve static files from the 'public' folder

let questions = [];
let accessKey = ''; // Global variable to store the admin-set access key
let userState = {};

io.on('connection', (socket) => {
    console.log('A user connected.');

    userState[socket.id] = {
        currentQuestionIndex: 0,
        score: 0
    };

    // Handle access key validation
    socket.on('validateAccessKey', (userKey) => {
        if (userKey === accessKey) {
            socket.emit('accessKeyValidated', true);
            socket.emit('requestQuestions'); // Request questions immediately after validation
        } else {
            socket.emit('accessKeyValidated', false);
        }
    });

    // Handle requesting questions
    socket.on('requestQuestions', () => {
        if (questions.length > 0) {
            socket.emit('newQuestion', questions[0]); // Send the first question
        } else {
            socket.emit('quizComplete', 0); // Handle no questions scenario
        }
    });

    // Handle answers
    socket.on('answer', (answer) => {
        const currentQuestionIndex = userState[socket.id].currentQuestionIndex;
        const currentQuestion = questions[currentQuestionIndex];

        if (answer === currentQuestion.correctAnswer) {
            userState[socket.id].score++;
        }

        userState[socket.id].currentQuestionIndex++;

        if (userState[socket.id].currentQuestionIndex < questions.length) {
            socket.emit('newQuestion', questions[userState[socket.id].currentQuestionIndex]);
        } else {
            socket.emit('quizComplete', userState[socket.id].score);
        }
    });

    // Admin submits questions and access key
    socket.on('submitNewQuestions', (data) => {
        questions = data.questions; // Update global questions array
        accessKey = data.accessKey; // Set global access key
        console.log('New questions and access key submitted by admin.');
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected.');
    });
});

// Start the server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

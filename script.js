const board = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const scoreXDisplay = document.getElementById('scoreX');
const scoreODisplay = document.getElementById('scoreO');
const timerDisplay = document.getElementById('timer');
const restartBtn = document.getElementById('restartBtn');

// Get current user from localStorage
const currentUser = localStorage.getItem('currentUser') || 'Player X';

let currentPlayer = 'X';
let gameState = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let scoreX = 0;
let scoreO = 0;
let timeLeft = 10;
let timerId = null;

// Update UI to show player name
document.querySelector('.score-box:first-child').innerHTML = `${currentUser} (X): <span id="scoreX">0</span>`;
// Re-select scoreXDisplay because we replaced the HTML
const newScoreXDisplay = document.getElementById('scoreX');

const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase());
}

function handlePlayerChange() {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    const displayName = currentPlayer === "X" ? currentUser : "Player O";
    statusDisplay.textContent = `${displayName}'s Turn`;
    resetTimer();
}

function updateLeaderboard(isWin) {
    const leaderboard = JSON.parse(localStorage.getItem('ticTacToeLeaderboard')) || [];
    const playerIndex = leaderboard.findIndex(p => p.name === currentUser);
    
    if (playerIndex !== -1) {
        if (isWin) {
            leaderboard[playerIndex].wins++;
        } else {
            leaderboard[playerIndex].losses++;
        }
        localStorage.setItem('ticTacToeLeaderboard', JSON.stringify(leaderboard));
    }
}

function updateScore() {
    if (currentPlayer === "X") {
        scoreX++;
        newScoreXDisplay.textContent = scoreX;
        updateLeaderboard(true);
    } else {
        scoreO++;
        scoreODisplay.textContent = scoreO;
        updateLeaderboard(false);
    }
}

function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i <= 7; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];
        if (a === '' || b === '' || c === '') {
            continue;
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        const displayName = currentPlayer === "X" ? currentUser : "Player O";
        statusDisplay.textContent = `${displayName} has won!`;
        gameActive = false;
        clearInterval(timerId);
        updateScore();
        return;
    }

    let roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.textContent = `Game ended in a draw! Restarting...`;
        gameActive = false;
        clearInterval(timerId);
        setTimeout(handleRestartGame, 2000); // Auto restart after 2 seconds on draw
        return;
    }

    handlePlayerChange();
}

function handleCellClick(clickedCellEvent) {
    const clickedCell = clickedCellEvent.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== "" || !gameActive) {
        return;
    }

    handleCellPlayed(clickedCell, clickedCellIndex);
    handleResultValidation();
}

function handleRestartGame() {
    gameActive = true;
    currentPlayer = "X";
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.textContent = `${currentUser}'s Turn`;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('x', 'o');
    });
    resetTimer();
}

function startTimer() {
    timeLeft = 10;
    timerDisplay.textContent = timeLeft;
    timerId = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;
        if (timeLeft <= 0) {
            clearInterval(timerId);
            // If time runs out, switch turn or end game? 
            // Usually in timed chess/games, running out of time means you lose or skip turn.
            // Let's make it skip turn for simplicity, or random move?
            // Requirement says "10sec timer for player turn". 
            // Let's assume if time runs out, the other player wins or turn switches.
            // A common simple rule is random move or switch turn. 
            // Let's implement "Switch Turn" to keep the game going, or "Game Over"
            // Let's go with: Random move for the player to keep flow, or just switch turn.
            // Actually, let's make the current player LOSE if time runs out, that's standard for timed games.
            // BUT, to be "interactive" and fun, maybe just switch turn?
            // Let's try to make a random move for them so the game finishes?
            // Or simpler: Time out -> Other player wins.
            // Let's go with: Time out -> Switch turn (skip turn).
            
            statusDisplay.textContent = `Time's up! Switching turn...`;
            // Temporarily disable clicks
            const originalActiveState = gameActive;
            gameActive = false;
            
            setTimeout(() => {
                 gameActive = originalActiveState;
                 handlePlayerChange();
            }, 1000);
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerId);
    startTimer();
}

cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartBtn.addEventListener('click', handleRestartGame);

// Start the timer when the game loads
startTimer();

let origBoard;
let gameMode = 1; // 1 = vs IA, 2 = Multiplayer
let currentPlayer = 'X'; // Controla o turno no Multiplayer

const huPlayer = 'X';
const aiPlayer = 'O';
const winCombos = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [6, 4, 2]
];

const cells = document.querySelectorAll('.cell');
const statusDisplay = document.querySelector('#status');

function startGame(mode) {
    gameMode = mode;
    currentPlayer = 'X';
    document.getElementById('menu').classList.add('hidden');
    document.getElementById('game').classList.remove('hidden');
    origBoard = Array.from(Array(9).keys());
    
    statusDisplay.innerText = "Vez do X";
    
    for (let i = 0; i < cells.length; i++) {
        cells[i].innerText = '';
        cells[i].classList.remove('x', 'o');
        cells[i].addEventListener('click', turnClick, false);
    }
}

function backToMenu() {
    document.getElementById('menu').classList.remove('hidden');
    document.getElementById('game').classList.add('hidden');
}

function turnClick(square) {
    const index = square.target.dataset.index;

    // Verifica se a célula está vazia
    if (typeof origBoard[index] === 'number') {
        if (gameMode === 1) {
            // MODO 1 JOGADOR (VS IA)
            turn(index, huPlayer);
            if (!checkWin(origBoard, huPlayer) && !checkTie()) {
                setTimeout(() => turn(bestSpot(), aiPlayer), 300);
            }
        } else {
            // MODO MULTIPLAYER (2 JOGADORES)
            turn(index, currentPlayer);
            if (!checkWin(origBoard, currentPlayer) && !checkTie()) {
                currentPlayer = (currentPlayer === 'X') ? 'O' : 'X';
                statusDisplay.innerText = `Vez do ${currentPlayer}`;
            }
        }
    }
}

function turn(squareId, player) {
    origBoard[squareId] = player;
    const cell = document.querySelector(`[data-index='${squareId}']`);
    cell.innerText = player;
    cell.classList.add(player.toLowerCase());
    
    let gameWon = checkWin(origBoard, player);
    if (gameWon) gameOver(gameWon);
}

function checkWin(board, player) {
    let plays = board.reduce((a, e, i) => (e === player) ? a.concat(i) : a, []);
    let gameWon = null;
    for (let [index, win] of winCombos.entries()) {
        if (win.every(elem => plays.indexOf(elem) > -1)) {
            gameWon = {index: index, player: player};
            break;
        }
    }
    return gameWon;
}

function checkTie() {
    if (availSpots().length === 0) {
        statusDisplay.innerText = "Empate!";
        cells.forEach(c => c.removeEventListener('click', turnClick, false));
        return true;
    }
    return false;
}

function gameOver(gameWon) {
    statusDisplay.innerText = `Jogador ${gameWon.player} venceu!`;
    cells.forEach(c => c.removeEventListener('click', turnClick, false));
}

function availSpots() {
    return origBoard.filter(s => typeof s === 'number');
}

// IA - ALGORITMO MINIMAX
function bestSpot() {
    return minimax(origBoard, aiPlayer).index;
}

function minimax(newBoard, player) {
    let availSpots = newBoard.filter(s => typeof s === 'number');

    if (checkWin(newBoard, huPlayer)) return {score: -10};
    else if (checkWin(newBoard, aiPlayer)) return {score: 10};
    else if (availSpots.length === 0) return {score: 0};

    let moves = [];
    for (let i = 0; i < availSpots.length; i++) {
        let move = {};
        move.index = newBoard[availSpots[i]];
        newBoard[availSpots[i]] = player;

        if (player === aiPlayer) {
            let result = minimax(newBoard, huPlayer);
            move.score = result.score;
        } else {
            let result = minimax(newBoard, aiPlayer);
            move.score = result.score;
        }

        newBoard[availSpots[i]] = move.index;
        moves.push(move);
    }

    let bestMove;
    if (player === aiPlayer) {
        let bestScore = -10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = 10000;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }
    return moves[bestMove];
}

class SudokuGame {
    constructor() {
        this.board = [];
        this.solution = [];
        this.selectedCell = null;
        this.difficulty = 'easy';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.generateNewGame();
    }

    setupEventListeners() {
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.difficulty = e.target.dataset.difficulty;
            });
        });

        // New game button
        document.querySelector('.new-game-btn').addEventListener('click', () => {
            this.generateNewGame();
        });

        // Control buttons
        document.getElementById('checkBtn').addEventListener('click', () => this.checkSolution());
        document.getElementById('hintBtn').addEventListener('click', () => this.giveHint());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearCell());

        // Keyboard input
        document.addEventListener('keydown', (e) => {
            if (this.selectedCell) {
                if (e.key >= '1' && e.key <= '9') {
                    this.setCellValue(this.selectedCell, parseInt(e.key));
                } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
                    this.setCellValue(this.selectedCell, 0);
                }
            }
        });
    }

    generateNewGame() {
        this.clearMessage();
        this.solution = this.generateSolvedBoard();
        this.board = this.createPuzzle(this.solution, this.difficulty);
        this.renderBoard();
    }

    generateSolvedBoard() {
        const board = Array(9).fill(0).map(() => Array(9).fill(0));
        this.solveSudoku(board);
        return board;
    }

    solveSudoku(board) {
        const empty = this.findEmpty(board);
        if (!empty) return true;

        const [row, col] = empty;
        const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);

        for (let num of numbers) {
            if (this.isValid(board, row, col, num)) {
                board[row][col] = num;

                if (this.solveSudoku(board)) {
                    return true;
                }

                board[row][col] = 0;
            }
        }

        return false;
    }

    findEmpty(board) {
        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (board[i][j] === 0) {
                    return [i, j];
                }
            }
        }
        return null;
    }

    isValid(board, row, col, num) {
        // Check row
        for (let i = 0; i < 9; i++) {
            if (board[row][i] === num) return false;
        }

        // Check column
        for (let i = 0; i < 9; i++) {
            if (board[i][col] === num) return false;
        }

        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let i = boxRow; i < boxRow + 3; i++) {
            for (let j = boxCol; j < boxCol + 3; j++) {
                if (board[i][j] === num) return false;
            }
        }

        return true;
    }

    createPuzzle(solution, difficulty) {
        const puzzle = solution.map(row => [...row]);
        let cellsToRemove;

        switch (difficulty) {
            case 'easy':
                cellsToRemove = 35;
                break;
            case 'medium':
                cellsToRemove = 45;
                break;
            case 'hard':
                cellsToRemove = 55;
                break;
            default:
                cellsToRemove = 35;
        }

        let removed = 0;
        while (removed < cellsToRemove) {
            const row = Math.floor(Math.random() * 9);
            const col = Math.floor(Math.random() * 9);

            if (puzzle[row][col] !== 0) {
                puzzle[row][col] = 0;
                removed++;
            }
        }

        return puzzle;
    }

    shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    renderBoard() {
        const boardElement = document.getElementById('sudokuBoard');
        boardElement.innerHTML = '';

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = i;
                cell.dataset.col = j;

                if (this.board[i][j] !== 0) {
                    cell.textContent = this.board[i][j];
                    cell.classList.add('given');
                } else {
                    cell.addEventListener('click', () => this.selectCell(cell));
                }

                boardElement.appendChild(cell);
            }
        }
    }

    selectCell(cell) {
        if (cell.classList.contains('given')) return;

        if (this.selectedCell) {
            this.selectedCell.classList.remove('selected');
        }

        this.selectedCell = cell;
        cell.classList.add('selected');
    }

    setCellValue(cell, value) {
        if (cell.classList.contains('given')) return;

        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        if (value === 0) {
            cell.textContent = '';
            cell.classList.remove('user-input', 'error', 'correct');
            this.board[row][col] = 0;
        } else {
            cell.textContent = value;
            cell.classList.add('user-input');
            cell.classList.remove('error', 'correct');
            this.board[row][col] = value;
        }
    }

    clearCell() {
        if (this.selectedCell && !this.selectedCell.classList.contains('given')) {
            this.setCellValue(this.selectedCell, 0);
        }
    }

    checkSolution() {
        let hasEmpty = false;
        let hasError = false;

        const cells = document.querySelectorAll('.cell');
        cells.forEach(cell => {
            cell.classList.remove('error', 'correct');
        });

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                const cell = document.querySelector(`[data-row="${i}"][data-col="${j}"]`);

                if (this.board[i][j] === 0) {
                    hasEmpty = true;
                } else if (this.board[i][j] !== this.solution[i][j]) {
                    if (!cell.classList.contains('given')) {
                        cell.classList.add('error');
                        hasError = true;
                    }
                } else if (!cell.classList.contains('given')) {
                    cell.classList.add('correct');
                }
            }
        }

        if (hasEmpty) {
            this.showMessage('The puzzle is not complete yet!', 'error');
        } else if (hasError) {
            this.showMessage('There are some errors. Keep trying!', 'error');
        } else {
            this.showMessage('Congratulations! You solved it!', 'success');
        }
    }

    giveHint() {
        const emptyCells = [];

        for (let i = 0; i < 9; i++) {
            for (let j = 0; j < 9; j++) {
                if (this.board[i][j] === 0) {
                    emptyCells.push([i, j]);
                }
            }
        }

        if (emptyCells.length === 0) {
            this.showMessage('No empty cells left!', 'error');
            return;
        }

        const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);

        this.board[row][col] = this.solution[row][col];
        cell.textContent = this.solution[row][col];
        cell.classList.add('given');
        cell.classList.remove('selected', 'user-input', 'error', 'correct');

        if (this.selectedCell === cell) {
            this.selectedCell = null;
        }

        this.showMessage('Here\'s a hint!', 'success');
    }

    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        messageElement.textContent = text;
        messageElement.className = `message ${type}`;

        setTimeout(() => {
            this.clearMessage();
        }, 3000);
    }

    clearMessage() {
        const messageElement = document.getElementById('message');
        messageElement.textContent = '';
        messageElement.className = 'message';
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
});

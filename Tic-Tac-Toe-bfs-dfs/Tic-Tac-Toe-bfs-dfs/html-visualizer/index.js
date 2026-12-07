/*
 * CISC 3130 Homework 5, Part 1B written answers
 *
 * Q1. BFS and DFS visit the same number of states. What is different about
 *     the order they visit them in?
 * A1. BFS and DFS both visit the same number of states because they explore
 *     every possible board from the starting board and the visited Set makes
 *     sure each board is only counted once. The main difference is the order
 *     they visit them in. BFS uses a queue so it checks every board that is
 *     one move away first, then two moves away and so on, going level by
 *     level. DFS on the other hand uses a stack so it keeps going down one
 *     path of play until the game ends then it goes back to the last branch
 *     it skipped.
 *
 * Q2. Why does the code keep a visited Set, and what is stored in it?
 * A2. I keep a visited Set because different move orders can lead to the
 *     exact same board, for example X at 0, O at 4, X at 1 compared to X at
 *     1, O at 4, X at 0. Without it the search would keep checking the same
 *     board over and over which wastes time and causes unnecessary work. The
 *     full game tree has 549,946 nodes but there are only 5,478 different
 *     board states. The Set stores a string representation of each board
 *     that has already been processed using JSON.stringify, because two
 *     arrays with the same cells are still different objects and a Set of
 *     arrays would not recognize them as duplicates.
 */

// search.js loads first and provides toSearchBoard, bfs, dfs and the helpers.

class GameState {
  constructor() {
    this.count = 0;
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
    this.whichPlayer = "X";
    this.moveStack = []; // stack of moves for Undo
  }
  reset() {
    this.count = 0;
    this.board = [
      ["", "", ""],
      ["", "", ""],
      ["", "", ""],
    ];
    this.whichPlayer = "X";
    this.moveStack = [];
  }
  // returns false if the square is taken
  makeMove(row, col) {
    if (this.board[row][col] !== "") return false;
    this.board[row][col] = this.whichPlayer;
    this.moveStack.push({ row, col, player: this.whichPlayer }); // push
    this.count++;
    this.whichPlayer = this.whichPlayer === "X" ? "O" : "X";
    return true;
  }
  // pop the last move, clear its square, give the turn back
  undo() {
    if (this.moveStack.length === 0) return false;
    const last = this.moveStack.pop(); // pop
    this.board[last.row][last.col] = "";
    this.whichPlayer = last.player;
    this.count--;
    return true;
  }
  checkWinner() {
    const b = this.board;
    for (let i = 0; i < 3; i++) {
      if (b[i][0] && b[i][0] === b[i][1] && b[i][1] === b[i][2]) return b[i][0];
      if (b[0][i] && b[0][i] === b[1][i] && b[1][i] === b[2][i]) return b[0][i];
    }
    if (b[0][0] && b[0][0] === b[1][1] && b[1][1] === b[2][2]) return b[0][0];
    if (b[0][2] && b[0][2] === b[1][1] && b[1][1] === b[2][0]) return b[0][2];
    return null;
  }
  // "X", "O", "Draw" (full board, no winner) or null while still playing.
  getResult() {
    const winner = this.checkWinner();
    if (winner) return winner;
    if (this.count === 9) return "Draw";
    return null;
  }
  isOver() {
    return this.getResult() !== null;
  }
  getCurrentPlayer() {
    return this.whichPlayer;
  }
  getBoard() {
    return this.board;
  }
  getCount() {
    return this.count;
  }
}

const startButton = document.querySelector(".strbtn");
const restartButton = document.querySelector(".restartbtn");
const undoButton = document.querySelector(".undobtn");
const bfsButton = document.querySelector(".bfsbtn");
const dfsButton = document.querySelector(".dfsbtn");
const hintButton = document.querySelector(".hintbtn");
const outcomeButton = document.querySelector(".outcomebtn");
const htmlboard = document.querySelector(".board");
const cells = document.querySelectorAll("td.cell");
const statusEl = document.getElementById("status");
const messageEl = document.getElementById("message");

// null until Start is pressed
let game = null;

function emptyBoard2D() {
  return [
    ["", "", ""],
    ["", "", ""],
    ["", "", ""],
  ];
}

// the board on screen (empty before Start)
function currentBoard() {
  return game ? game.getBoard() : emptyBoard2D();
}

function setMessage(text) {
  messageEl.textContent = text;
}

// redraws the squares, status line and Undo button from the game state
function render() {
  const b = currentBoard();
  cells.forEach((td) => {
    const value = b[+td.dataset.row][+td.dataset.col];
    td.textContent = value;
    td.classList.toggle("x", value === "X");
    td.classList.toggle("o", value === "O");
    td.classList.remove("hint");
  });

  if (!game) {
    statusEl.textContent = "Press Start to begin";
  } else {
    const result = game.getResult();
    if (result === "Draw") statusEl.textContent = "Draw";
    else if (result) statusEl.textContent = result + " wins";
    else statusEl.textContent = "Turn: " + game.getCurrentPlayer();
  }

  undoButton.disabled = !game || game.getCount() === 0;
}

startButton.addEventListener("click", function () {
  game = new GameState();
  setMessage("");
  render();
});

restartButton.addEventListener("click", function () {
  if (!game) game = new GameState();
  game.reset();
  setMessage("");
  render();
});

htmlboard.addEventListener("click", function (e) {
  const td = e.target.closest("td.cell");
  if (!td) return;
  if (!game) return; // game has not started
  if (game.isOver()) return; // game over: block clicks

  const moved = game.makeMove(+td.dataset.row, +td.dataset.col);
  if (!moved) return;
  setMessage("");
  render();
});

undoButton.addEventListener("click", function () {
  if (!game) return;
  if (game.undo()) {
    setMessage("");
    render();
  }
});

bfsButton.addEventListener("click", function () {
  const count = bfs(toSearchBoard(currentBoard()));
  setMessage("BFS visited " + count + " states");
});

dfsButton.addEventListener("click", function () {
  const count = dfs(toSearchBoard(currentBoard()));
  setMessage("DFS visited " + count + " states");
});

hintButton.addEventListener("click", function () {
  if (!game) {
    setMessage("Press Start first");
    return;
  }
  if (game.isOver()) {
    setMessage("The game is over");
    return;
  }

  const player = game.getCurrentPlayer();
  const hint = findFastestWinBFS(toSearchBoard(game.getBoard()));
  render();

  if (!hint) {
    setMessage("No win is reachable for " + player);
    return;
  }

  const row = Math.floor(hint.index / 3);
  const col = hint.index % 3;
  document
    .querySelector('td.cell[data-row="' + row + '"][data-col="' + col + '"]')
    .classList.add("hint");
  setMessage(
    "Hint: " +
      player +
      " can win in as few as " +
      hint.moves +
      (hint.moves === 1 ? " move" : " moves") +
      " by starting at the highlighted square",
  );
});

outcomeButton.addEventListener("click", function () {
  const r = countOutcomesDFS(toSearchBoard(currentBoard()));
  setMessage(
    "Finished boards from here: " +
      r.xWins +
      " X wins, " +
      r.oWins +
      " O wins, " +
      r.draws +
      " draws",
  );
});

render();

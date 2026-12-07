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

// Search code for the browser (script tag) and Node (require).
// Search boards are flat arrays of 9 cells holding "x", "o" or null.

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// converts the game's 2D board ("X", "O", "") to a flat search board
function toSearchBoard(board2D) {
  const flat = [];
  for (const row of board2D) {
    for (const cell of row) {
      flat.push(cell === "" ? null : cell.toLowerCase());
    }
  }
  return flat;
}

// every board you get when player takes one open square
function getNextState(board, player) {
  const state = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      const next = [...board];
      next[i] = player;
      state.push(next);
    }
  }
  return state;
}

// x or o goes next (x moves when the counts are equal)
function getNextPlayer(board) {
  const x = board.filter((c) => c === "x").length;
  const o = board.filter((c) => c === "o").length;
  return x === o ? "x" : "o";
}

// "x", "o", or null when nobody has three in a row.
function getWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] != null && board[a] === board[b] && board[b] === board[c]) {
      return board[a];
    }
  }
  return null;
}

function isGameOver(board) {
  return getWinner(board) !== null || board.every((c) => c !== null);
}

function printBoard(board) {
  for (let i = 0; i < 9; i += 3) {
    console.log(
      board
        .slice(i, i + 3)
        .map((c) => c ?? "-")
        .join(" | "),
    );
  }
  console.log("---------");
}

// BFS uses a queue (array plus head index). Returns the states visited.
function bfs(startboard, print = false) {
  const queue = [startboard];
  const visited = new Set();
  let head = 0;

  while (head < queue.length) {
    const board = queue[head++]; // dequeue from the front

    const key = JSON.stringify(board);
    if (visited.has(key)) continue;
    visited.add(key);

    if (print) {
      console.log("bfs");
      printBoard(board);
    }

    if (isGameOver(board)) continue;

    queue.push(...getNextState(board, getNextPlayer(board))); // enqueue
  }

  return visited.size;
}

// DFS uses a stack (push and pop). Returns the states visited.
function dfs(startboard, print = false) {
  const stack = [startboard];
  const visited = new Set();

  while (stack.length > 0) {
    const board = stack.pop(); // pop

    const key = JSON.stringify(board);
    if (visited.has(key)) continue;
    visited.add(key);

    if (print) {
      console.log("DFS");
      printBoard(board);
    }

    if (isGameOver(board)) continue;

    stack.push(...getNextState(board, getNextPlayer(board))); // push
  }

  return visited.size;
}

// DFS with a stack: counts the finished boards (X wins, O wins, draws)
function countOutcomesDFS(startboard) {
  const stack = [startboard];
  const visited = new Set();
  const result = { xWins: 0, oWins: 0, draws: 0 };

  while (stack.length > 0) {
    const board = stack.pop();

    const key = JSON.stringify(board);
    if (visited.has(key)) continue;
    visited.add(key);

    if (isGameOver(board)) {
      const winner = getWinner(board);
      if (winner === "x") result.xWins++;
      else if (winner === "o") result.oWins++;
      else result.draws++;
      continue;
    }

    stack.push(...getNextState(board, getNextPlayer(board)));
  }

  return result;
}

// BFS with a queue: the first board where the player wins has the fewest
// moves. Returns { index, moves } for the first move to play, or null.
function findFastestWinBFS(startboard) {
  if (isGameOver(startboard)) return null;

  const player = getNextPlayer(startboard);
  const queue = [{ board: startboard, first: -1, depth: 0 }];
  const visited = new Set();
  let head = 0;

  while (head < queue.length) {
    const node = queue[head++];

    const key = JSON.stringify(node.board);
    if (visited.has(key)) continue;
    visited.add(key);

    if (getWinner(node.board) === player) {
      return { index: node.first, moves: node.depth };
    }
    if (isGameOver(node.board)) continue; // opponent won, or draw

    const mover = getNextPlayer(node.board);
    for (let i = 0; i < 9; i++) {
      if (node.board[i] === null) {
        const next = [...node.board];
        next[i] = mover;
        queue.push({
          board: next,
          first: node.first === -1 ? i : node.first,
          depth: node.depth + 1,
        });
      }
    }
  }

  return null;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    toSearchBoard,
    getNextState,
    getNextPlayer,
    getWinner,
    isGameOver,
    printBoard,
    bfs,
    dfs,
    countOutcomesDFS,
    findFastestWinBFS,
  };
}

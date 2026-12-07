# Tic-Tac-Toe with BFS & DFS

CISC 3130 Homework 5, Part 1

Name: Pablo Reyes

## How to run

- Game: open `html-visualizer/index.html` in a browser (or use the VS Code Live Server extension). Press **Start** to begin.
- Search code in Node: `node testingbfsdfs.js`

Plain JavaScript, HTML and CSS only. No frameworks, no libraries.

## Files

| File | What it does |
| --- | --- |
| `html-visualizer/index.html` | Board, buttons, status line |
| `html-visualizer/index.js` | `GameState` class, click handling, buttons |
| `html-visualizer/search.js` | `toSearchBoard`, `bfs` (queue), `dfs` (stack), and the helpers for the Hint and Outcome features |
| `html-visualizer/style.css` | Styles |
| `testingbfsdfs.js` | Node runner that imports `search.js` |
| `app.js` | Binary tree warm-up from class (unchanged, not used) |

## The 3 features I chose (Part 1C)

1. **Hint button (BFS)** (feature 2)
2. **Outcome counter (DFS)** (feature 3)
3. **Undo with a stack** (feature 4)

How each one works:

- **Hint (BFS):** `findFastestWinBFS` searches level by level with a queue. The first board it reaches where the current player has won is the one with the fewest moves. Each queue entry remembers its first move, and that square is highlighted. If no win is reachable it says so. The opponent's moves in the search are not assumed to be smart, so the hint is the fastest win that is *possible*, not a guaranteed win.
- **Outcome counter (DFS):** `countOutcomesDFS` uses a stack to count the finished boards reachable from the board on screen. Empty board: 626 X wins, 316 O wins, 16 draws. Sample board: 16, 14, 0.
- **Undo:** `GameState` keeps a `moveStack`. `makeMove` pushes `{row, col, player}`, and `undo()` pops it, clears the square and gives the turn back. Undo also works after a win or draw, which reopens the game.

## Part 1A: the game

- Clicks are ignored until Start is pressed.
- X goes first and turns alternate, using `GameState.makeMove` and `getCurrentPlayer()`.
- After every move the game checks for a winner. The page shows "Turn: X", "X wins", "O wins" or "Draw".
- After a win or draw, clicks on the board are blocked.
- Restart clears every square, calls `reset()` and starts a new game.

## Part 1B: BFS and DFS

- `toSearchBoard(board2D)` converts the game's 2D array (`"X"`, `"O"`, `""`) into the flat 9-cell array (`"x"`, `"o"`, `null`).
- `bfs` and `dfs` each return the number of states visited. Printing is optional (`bfs(board, true)`).
- BFS keeps its queue (array plus head index). DFS keeps its stack (`push` / `pop`).
- **Run BFS** and **Run DFS** search from the board on screen and show, for example, "BFS visited 64 states".

| Starting board | BFS states | DFS states |
| --- | --- | --- |
| Empty board | 5478 | 5478 |
| `x x - / - o o / - - -` (sample) | 64 | 64 |

### Written answers

**BFS and DFS visit the same number of states. What is different about the order they visit them in?**

BFS and DFS both visit the same number of states because they explore every possible board from the starting board and the visited Set makes sure each board is only counted once. The main difference is the order they visit them in. BFS uses a queue so it checks every board that is one move away first, then two moves away and so on, going level by level. DFS on the other hand uses a stack so it keeps going down one path of play until the game ends then it goes back to the last branch it skipped.

**Why does the code keep a visited Set, and what is stored in it?**

I keep a visited Set because different move orders can lead to the exact same board, for example X at 0, O at 4, X at 1 compared to X at 1, O at 4, X at 0. Without it the search would keep checking the same board over and over which wastes time and causes unnecessary work. The full game tree has 549,946 nodes but there are only 5,478 different board states. The Set stores a string representation of each board that has already been processed using JSON.stringify, because two arrays with the same cells are still different objects and a Set of arrays would not recognize them as duplicates.

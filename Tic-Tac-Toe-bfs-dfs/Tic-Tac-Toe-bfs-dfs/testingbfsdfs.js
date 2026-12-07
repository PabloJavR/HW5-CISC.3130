// Node runner for html-visualizer/search.js. Run with: node testingbfsdfs.js
const { bfs, dfs, countOutcomesDFS } = require("./html-visualizer/search.js");

const sample = ["x", "x", null, null, "o", "o", null, null, null];
const empty = Array(9).fill(null);

console.log("==== BFS (sample board, printing every board) ====");
const bfsSample = bfs(sample, true);

console.log("==== DFS (sample board, printing every board) ====");
const dfsSample = dfs(sample, true);

console.log("\nSummary");
console.log("Sample board: BFS", bfsSample, "| DFS", dfsSample);
console.log("Empty board:  BFS", bfs(empty), "| DFS", dfs(empty));
console.log("Outcomes from empty board: ", countOutcomesDFS(empty));
console.log("Outcomes from sample board:", countOutcomesDFS(sample));

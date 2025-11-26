const socket = io("/", { path: "/socket.io" });

const grid = document.getElementById("grid");
const statusText = document.getElementById("status");
const joinBtn = document.getElementById("joinBtn");
const resetBtn = document.getElementById("resetBtn");

let roomId = "";
let myName = "";
let mySymbol = "";
let gameState = null;

// create board
for (let i = 0; i < 9; i++) {
  const c = document.createElement("div");
  c.className = "cell";
  c.dataset.index = i;
  c.onclick = () => {
    if (!gameState) return;
    socket.emit("move", { roomId, index: i });
  };
  grid.appendChild(c);
}

joinBtn.onclick = () => {
  roomId = document.getElementById("roomId").value;
  myName = document.getElementById("myName").value;

  if (!roomId || !myName) return alert("Missing fields");

  socket.emit("joinRoom", { roomId, name: myName });
};

socket.on("state", game => {
  gameState = game;
  updateBoard();
});

resetBtn.onclick = () => {
  socket.emit("reset", roomId);
};

function updateBoard() {
  if (!gameState) return;

  gameState.board.forEach((v, i) => {
    grid.children[i].innerText = v;
  });

  statusText.innerText = `Turn: ${gameState.turn}`;
}


import { Server } from "socket.io";

let io;

export default function handler(req, res) {
  if (!io) {
    io = new Server(res.socket.server, {
      path: "/socket.io",
      cors: { origin: "*" }
    });

    const rooms = {}; // roomId → { board, turn, players }

    io.on("connection", socket => {
      socket.on("joinRoom", ({ roomId, name }) => {
        socket.join(roomId);

        if (!rooms[roomId]) {
          rooms[roomId] = {
            board: Array(9).fill(""),
            turn: "X",
            players: {}
          };
        }

        rooms[roomId].players[socket.id] = name;

        io.to(roomId).emit("state", rooms[roomId]);
      });

      socket.on("move", ({ roomId, index }) => {
        let game = rooms[roomId];
        if (!game) return;

        if (game.board[index] === "") {
          game.board[index] = game.turn;
          game.turn = game.turn === "X" ? "O" : "X";
        }

        io.to(roomId).emit("state", game);
      });

      socket.on("reset", roomId => {
        if (!rooms[roomId]) return;
        rooms[roomId].board = Array(9).fill("");
        rooms[roomId].turn = "X";
        io.to(roomId).emit("state", rooms[roomId]);
      });

      socket.on("disconnect", () => {
        for (const roomId in rooms) {
          delete rooms[roomId].players[socket.id];
          io.to(roomId).emit("state", rooms[roomId]);
        }
      });
    });

    res.socket.server.io = io;
  }

  res.end();
}

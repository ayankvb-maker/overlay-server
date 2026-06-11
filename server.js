const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

const MAX_USERS = 4;

const players = {};

app.get("/", (req, res) => {
  res.send("Overlay Server Running");
});

io.on("connection", (socket) => {

  console.log(
    "Connected:",
    socket.id
  );

  socket.on(
    "join",
    (playerName) => {

      if (
        Object.keys(players).length >=
        MAX_USERS
      ) {

        socket.emit(
          "server-full"
        );

        return;
      }

      players[socket.id] = {
        id: socket.id,
        name: playerName,
        status: "available"
      };

      io.emit(
        "players-update",
        Object.values(players)
      );
    }
  );

  socket.on(
    "disconnect",
    () => {

      delete players[
        socket.id
      ];

      io.emit(
        "players-update",
        Object.values(players)
      );
    }
  );

});

const PORT =
  process.env.PORT || 3000;

server.listen(
  PORT,
  () => {
    console.log(
      "Server running on port",
      PORT
    );
  }
);
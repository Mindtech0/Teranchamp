const express = require("express");
const { Server } = require("socket.io");
const http = require("http");
const { Client } = require("whatsapp-web.js");
const qrcode = require("qrcode");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const sessions = {};

io.on("connection", (socket) => {
  const sessionCode = Math.random().toString(36).substring(2, 10).toUpperCase();
  socket.emit("code", sessionCode);

  const client = new Client();
  sessions[sessionCode] = client;

  client.on("qr", (qr) => {
    socket.emit("qr", qr);
  });

  client.on("ready", () => {
    console.log(`Client ${sessionCode} is ready`);
    client.sendMessage(client.info.wid._serialized, `Your bot is activated. Key: ${sessionCode}`);
  });

  client.initialize();
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
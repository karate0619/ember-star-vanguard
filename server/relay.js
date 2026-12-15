// 燼星騎士團 中繼伺服器（Node.js 版，協定與 net/relay_server.gd 相同）
// 安裝：npm install ws
// 執行：node relay.js 8061
// 雲端（Render、Fly.io、VPS…）可直接跑這個檔案；遊戲裡的伺服器位址填 wss://你的網域
const http = require("http");
const { WebSocketServer } = require("ws");

const port = Number(process.argv[2] || process.env.PORT || 8061);
// 一般網頁請求回一行字（雲端平台的健康檢查用）；遊戲用 WebSocket 連同一個位址
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(`ember relay ok, rooms=${rooms.size}, players=${peers.size}\n`);
});
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const MAX_PEERS = 4;
const wss = new WebSocketServer({ server });
const peers = new Map(); // id -> { ws, room }
const rooms = new Map(); // code -> { host, members: [] }
let nextId = 1;

const send = (id, msg) => {
  const p = peers.get(id);
  if (p && p.ws.readyState === 1) p.ws.send(typeof msg === "string" ? msg : JSON.stringify(msg));
};

function newCode() {
  for (;;) {
    let code = "";
    for (let i = 0; i < 4; i++) code += LETTERS[Math.floor(Math.random() * LETTERS.length)];
    if (!rooms.has(code)) return code;
  }
}

wss.on("connection", (ws) => {
  const id = nextId++;
  const peer = { ws, room: "" };
  peers.set(id, peer);
  ws.on("message", (data) => {
    let msg;
    try { msg = JSON.parse(data.toString()); } catch { return; }
    if (!msg || typeof msg !== "object") return;
    switch (msg.t) {
      case "create": {
        if (peer.room) return;
        const code = newCode();
        rooms.set(code, { host: id, members: [id] });
        peer.room = code;
        send(id, { t: "created", code, id });
        break;
      }
      case "join": {
        const code = String(msg.code || "").toUpperCase();
        const room = rooms.get(code);
        if (!room) return send(id, { t: "error", msg: `找不到房間 ${code}` });
        if (room.members.length >= MAX_PEERS) return send(id, { t: "error", msg: "房間已滿" });
        room.members.push(id);
        peer.room = code;
        send(id, { t: "joined", code, id, host: room.host });
        send(room.host, { t: "peer_joined", id });
        break;
      }
      case "to": {
        const target = peers.get(Number(msg.id));
        if (target && peer.room && target.room === peer.room) send(Number(msg.id), { t: "msg", from: id, d: msg.d });
        break;
      }
      case "all": {
        const room = rooms.get(peer.room);
        if (!room) return;
        const out = JSON.stringify({ t: "msg", from: id, d: msg.d });
        for (const m of room.members) if (m !== id) send(m, out);
        break;
      }
    }
  });
  ws.on("close", () => {
    peers.delete(id);
    const room = rooms.get(peer.room);
    if (!room) return;
    room.members = room.members.filter((m) => m !== id);
    if (room.host === id) {
      for (const m of room.members) send(m, { t: "closed" });
      rooms.delete(peer.room);
    } else {
      send(room.host, { t: "peer_left", id });
    }
  });
});

// 每 25 秒 ping 一次：雲端平台不會把閒置的連線切掉，也能清掉斷線的玩家
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.isAlive === false) { ws.terminate(); continue; }
    ws.isAlive = false;
    ws.ping();
  }
}, 25000);
wss.on("connection", (ws) => {
  ws.isAlive = true;
  ws.on("pong", () => { ws.isAlive = true; });
});

server.listen(port, () => console.log(`[relay] 燼星騎士團中繼伺服器啟動：ws://0.0.0.0:${port}`));

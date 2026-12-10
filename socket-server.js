// Socket.IO server, attached to the custom Node server (server.js).
const { Server } = require("socket.io");
const { jwtVerify } = require("jose");

function readCookie(header, name) {
  for (const part of (header || "").split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return null;
}

function attachSocket(httpServer) {
  const io = new Server(httpServer, { path: "/socket.io" });

  // Authenticate with the same httpOnly session cookie as the web app,
  // so a client can never choose which user's room it joins.
  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "session");
      // read lazily: Next.js loads .env files during app.prepare()
      if (!token || !process.env.JWT_SECRET) throw new Error("no session");

      const key = new TextEncoder().encode(process.env.JWT_SECRET);
      const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"] });
      const username = payload.userdata && payload.userdata.username;
      if (!username) throw new Error("no username");

      socket.data.username = String(username).toLowerCase();
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.data.username}`);
  });

  // API routes run in the same process and emit through this global
  globalThis.__io = io;
  return io;
}

module.exports = { attachSocket };

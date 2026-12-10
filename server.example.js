// Example custom server. server.js is git-ignored (it holds your IIS setup),
// so merge the two marked lines into your own server.js.
const { createServer } = require("http");
const next = require("next");
const { attachSocket } = require("./socket-server"); // <-- add

const dev = process.env.NODE_ENV !== "production";
const port = process.env.PORT || 3000; // a named pipe string under iisnode
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => handle(req, res));
  attachSocket(server); // <-- add (before server.listen)
  server.listen(port, () => console.log(`> Ready on ${port}`));
});


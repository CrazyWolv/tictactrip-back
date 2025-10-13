import * as http from "http";
import dotenv from "dotenv";

dotenv.config();

// NOTE: We intentionally export the server instance so tests can import it.
// The server will only .listen() when run directly (node dist/server.js or ts-node src/server.ts)
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = http.createServer(async (req, res) => {
  // Minimal handler while router not yet wired
  res.setHeader("Content-Type", "application/json");
  res.writeHead(200);
  res.end(JSON.stringify({ message: "Server up — router not wired yet" }));
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default server;
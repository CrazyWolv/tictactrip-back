import * as http from "http";
import dotenv from "dotenv";
import { Router } from "./router";

dotenv.config();

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const router = new Router();

const server = http.createServer(async (req, res) => {
  try {
    // For now we don't parse body; the router / controllers will handle it later
    await router.route(req as any, res as any);
  } catch (err) {
    console.error("Server error:", err);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Internal Server Error" }));
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default server;
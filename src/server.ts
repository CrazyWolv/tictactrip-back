import * as http from "http";
import dotenv from "dotenv";
import { Router } from "./router";
import { TokenController } from "./controllers/tokenController";
import { JustifyTextController } from "./controllers/justifyTextController";
import { AuthenticationMiddleware } from "./middlewares/authenticationMiddleware";
import { AuthenticationService } from "./services/authenticationService";
import { JustifyTextService } from "./services/justifyTextService";
import { RateLimitService } from "./services/rateLimitService";
import { readBody } from "./utils/readBody";
import { Request, Response } from "./types";

dotenv.config();

const authService = new AuthenticationService();
const rateLimitService = new RateLimitService();
const justifyService = new JustifyTextService();

const tokenController = new TokenController(authService);
const justifyController = new JustifyTextController(
  justifyService,
  rateLimitService
);
const authMiddleware = new AuthenticationMiddleware(authService);

const router = new Router(tokenController, justifyController, authMiddleware);

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const server = http.createServer(async (req, res) => {
  const typedReq = req as Request;
  if (typedReq.url === "/" && typedReq.method === "GET") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("Hello from TictacTrip Justify Text - server launched");
    return;
  }

  if (typedReq.method === "POST") {
    try {
      typedReq.body = await readBody(typedReq);
    } catch {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Invalid JSON" }));
      return;
    }
  }

  await router.route(typedReq, res as Response);

  // ✅ Ensure response ends even if a controller forgets
  if (!res.writableEnded) {
    res.end();
  }
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default server;

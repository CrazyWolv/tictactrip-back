import { Request, Response } from "./types";
import { TokenController } from "./controllers/tokenController";
import { JustifyTextController } from "./controllers/justifyTextController";
import { AuthenticationMiddleware } from "./middlewares/authenticationMiddleware";
import { ResponseUtils } from "./utils/responseUtils";

export class Router {
  constructor(
    private tokenController: TokenController,
    private justifyController: JustifyTextController,
    private authMiddleware: AuthenticationMiddleware
  ) {}

  async route(req: Request, res: Response): Promise<void> {
    const url = req.url || "";
    const method = (req.method || "").toUpperCase();

    // CORS headers
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );

    // Preflight request
    if (method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // Token endpoint
    if (url === "/api/token" && method === "POST") {
      await this.tokenController.handle(req, res);

      // Justify endpoint
    } else if (url === "/api/justify" && method === "POST") {
      this.authMiddleware.authenticate(req, res, async () => {
        await this.justifyController.handle(req, res);
      });
    } else {
      ResponseUtils.error(res, 404, "Not Found");
    }
  }
}

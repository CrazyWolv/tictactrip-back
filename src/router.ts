import { IncomingMessage, ServerResponse } from "http";
import { parse } from "url";

/**
 * Minimal Router class.
 * - Adds CORS headers.
 * - Handles OPTIONS for preflight.
 * - Exposes two simple routes:
 *    - GET /health -> 200 OK
 *    - Any other route -> 404 Not Found
 *
 * Controllers and more routes will be wired later.
 */
export class Router {
  async route(req: IncomingMessage & { body?: any; user?: any }, res: ServerResponse): Promise<void> {
    const parsed = parse(req.url || "", true);
    const pathname = parsed.pathname || "";
    const method = (req.method || "").toUpperCase();

    // Basic CORS
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    if (pathname === "/health" && method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok" }));
      return;
    }

    // Placeholder: real routes (e.g. /api/token, /api/justify) will be added later.
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not Found" }));
  }
}
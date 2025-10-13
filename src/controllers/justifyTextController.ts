import { Request, Response } from "../types";
import { JustifyTextService } from "../services/justifyTextService";
import { RateLimitService } from "../services/rateLimitService";
import { ResponseUtils } from "../utils/responseUtils";

export class JustifyTextController {
  constructor(
    private justifyService: JustifyTextService,
    private rateLimitService: RateLimitService
  ) {}

  async handle(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      return ResponseUtils.error(res, 401, "Unauthorized");
    }

    const contentType = req.headers["content-type"] || "";
    if (!contentType.includes("text/plain")) {
      return ResponseUtils.error(res, 400, "Content-Type must be text/plain");
    }

    const text =
      typeof req.body === "string"
        ? req.body
        : Buffer.isBuffer(req.body)
        ? req.body.toString()
        : String(req.body || "");

    if (text.trim().length === 0) {
      return ResponseUtils.error(res, 400, "Empty text");
    }

    const wordCount = this.justifyService.countWords(text);
    const allowed = this.rateLimitService.checkRateLimitAndUpdate(
      req.user.email,
      wordCount
    );

    if (!allowed) {
      return ResponseUtils.error(res, 402, "Payment Required");
    }

    const justified = this.justifyService.justify(text);
    return ResponseUtils.text(res, 200, justified);
  }
}

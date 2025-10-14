import { Request, Response } from "../types";
import { JustifyTextService } from "../services/justifyTextService";
import { RateLimitService } from "../services/rateLimitService";
import { ResponseUtils } from "../utils/responseUtils";

// Controller class for handling text justification requests
export class JustifyTextController {
  constructor(
    private justifyService: JustifyTextService,
    private rateLimitService: RateLimitService
  ) {}

  // Handle method to process text justification
  async handle(req: Request, res: Response): Promise<void> {
    // Check if user is authenticated
    if (!req.user) {
      return ResponseUtils.error(res, 401, "Unauthorized");
    }

    // Check if content type is text/plain
    const contentType = req.headers["content-type"] || "";
    if (!contentType.includes("text/plain")) {
      return ResponseUtils.error(res, 400, "Content-Type must be text/plain");
    }

    // Extract text from request body
    const text =
      typeof req.body === "string"
        ? req.body
        : Buffer.isBuffer(req.body)
        ? req.body.toString()
        : String(req.body || "");

    // Check for empty text
    if (text.trim().length === 0) {
      return ResponseUtils.error(res, 400, "Empty text");
    }

    // Count words in the text
    const wordCount = this.justifyService.countWords(text);

    // Check rate limit and update
    const allowed = this.rateLimitService.checkRateLimitAndUpdate(
      req.user.email,
      wordCount
    );

    // Handle payment required scenario
    if (!allowed) {
      return ResponseUtils.error(res, 402, "Payment Required");
    }

    // Justify the text
    const justified = this.justifyService.justify(text);
    return ResponseUtils.text(res, 200, justified);
  }
}

import { Request, Response } from "../types";
import { AuthenticationService } from "../services/authenticationService";
import { ResponseUtils } from "../utils/responseUtils";

export class TokenController {
  constructor(private authService: AuthenticationService) {}

  async handle(req: Request, res: Response): Promise<void> {
    try {
      const body = req.body as { email?: string };

      if (!body.email || body.email.trim() === "") {
        ResponseUtils.error(res, 400, "Email is required");
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
        ResponseUtils.error(res, 400, "Invalid email address");
        return;
      }

      const token = this.authService.generateToken(body.email);
      return ResponseUtils.json(res, 200, { token });
    } catch {
      // Handle malformed JSON or unexpected body
      return ResponseUtils.error(res, 400, "Invalid JSON");
    }
  }
}

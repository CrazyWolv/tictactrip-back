import { Request, Response } from "../types";
import { AuthenticationService } from "../services/authenticationService";
import { ResponseUtils } from "../utils/responseUtils";

export class AuthenticationMiddleware {
  constructor(private AuthenticationService: AuthenticationService) {}

  authenticate(req: Request, res: Response, next: () => void): void {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      ResponseUtils.error(res, 401, "Unauthorized: Missing or invalid token");
      return;
    }

    const token = authHeader.substring(7); // <- This will make sure to not take "Bearer" in "Bearer <token>"
    const email = this.AuthenticationService.validateToken(token);

    if (!email) {
      ResponseUtils.error(res, 401, "Unauthorized: Invalid token");
      return;
    }

    req.user = { email }; // used for rate limiting
    next();
  }
}

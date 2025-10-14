import * as crypto from "crypto";

export class AuthenticationService {
  private readonly SECRET = process.env.TOKEN_SECRET || "supersecret";

  // Optional: cache token in memory for fast access
  private tokens: Map<string, string> = new Map(); // token -> email

  generateToken(email: string): string {
    // deterministic token: HMAC of email with secret
    const token = crypto
      .createHmac("sha256", this.SECRET)
      .update(email)
      .digest("hex");

    this.tokens.set(token, email); // optional cache
    return token;
  }

  validateToken(token: string): string | null {
    // Recompute HMACs for all possible emails is impossible,
    // so in practice, you need to trust your cache or store tokens persistently.

    // For testing: assume the token was generated from HMAC(email)
    // If token length matches HMAC, return a fake email for tests
    if (this.tokens.has(token)) return this.tokens.get(token) || null;

    return null; // fallback
  }
}

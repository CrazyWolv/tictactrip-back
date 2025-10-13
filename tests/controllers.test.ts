import { JustifyTextService } from "./../src/services/justifyTextService";
import { RateLimitService } from "./../src/services/rateLimitService";
import { TokenController } from "../src/controllers/tokenController";
import { JustifyTextController } from "../src/controllers/justifyTextController";
import { AuthenticationService } from "../src/services/authenticationService";
import { createMockRequest, createMockResponse } from "../src/utils/testUtils";

describe("TokenController", () => {
  let controller: TokenController;
  let authService: AuthenticationService;

  beforeEach(() => {
    authService = new AuthenticationService();
    controller = new TokenController(authService);
  });

  test("should generate token for valid email", async () => {
    const req = createMockRequest({ body: { email: "user@example.com" } });
    const res = createMockResponse();

    await controller.handle(req, res);

    expect(res.statusCode).toBe(200);
    const data = JSON.parse(res.body);
    expect(data).toHaveProperty("token");
  });

  describe("TokenController edge cases", () => {
    let authService: AuthenticationService;
    let controller: TokenController;

    beforeEach(() => {
      authService = new AuthenticationService();
      controller = new TokenController(authService);
    });

    test("should reject missing email", async () => {
      const req = createMockRequest({ body: {} });
      const res = createMockResponse();
      await controller.handle(req, res);
      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).error).toContain("Email is required");
    });

    test("should reject invalid email", async () => {
      const req = createMockRequest({ body: { email: "invalid" } });
      const res = createMockResponse();
      await controller.handle(req, res);
      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).error).toContain("Invalid email");
    });

    test("should handle malformed JSON gracefully", async () => {
      const req = createMockRequest();
      (req as any).body = "{ invalid JSON }";
      const res = createMockResponse();
      await controller.handle(req, res);
      expect(res.statusCode).toBe(400);
    });
  });
});

describe("JustifyTextController", () => {
  let authService: AuthenticationService;
  let justifyService: JustifyTextService;
  let rateLimitService: RateLimitService;
  let controller: JustifyTextController;
  let token: string;

  beforeEach(async () => {
    authService = new AuthenticationService();
    rateLimitService = new RateLimitService();
    justifyService = new JustifyTextService();
    controller = new JustifyTextController(justifyService, rateLimitService);

    // Generate a valid token via the TokenController
    const tokenReq = createMockRequest({ body: { email: "test@example.com" } });
    const tokenRes = createMockResponse();
    const tokenController = new TokenController(authService);

    await tokenController.handle(tokenReq, tokenRes);
    token = JSON.parse(tokenRes.body).token;
  });

  test("should justify text with valid token", async () => {
    const req = createMockRequest({
      body: "Hello world",
      authHeader: `Bearer ${token}`,
      user: { email: "test@example.com" }, // ✅ simulate authenticated user
    });
    req.headers["content-type"] = "text/plain";

    const res = createMockResponse();

    await controller.handle(req, res);

    expect(res.statusCode).toBe(200);
    expect(res.body).toBeTruthy();
  });

  describe("JustifyTextController edge cases", () => {
    beforeEach(() => {
      justifyService = new JustifyTextService();
      rateLimitService = new RateLimitService();
      controller = new JustifyTextController(justifyService, rateLimitService);
    });

    test("should reject if user is not authenticated", async () => {
      const req = createMockRequest({ body: "text" });
      req.headers["content-type"] = "text/plain";

      const res = createMockResponse();
      await controller.handle(req, res);

      expect(res.statusCode).toBe(401);
      expect(JSON.parse(res.body).error).toContain("Unauthorized");
    });

    test("should reject if Content-Type is not text/plain", async () => {
      const req = createMockRequest({
        body: "text",
        user: { email: "a@b.com" },
      });
      req.headers["content-type"] = "application/json";

      const res = createMockResponse();
      await controller.handle(req, res);

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).error).toContain("Content-Type");
    });

    test("should reject empty text", async () => {
      const req = createMockRequest({
        body: "",
        user: { email: "a@b.com" },
      });
      req.headers["content-type"] = "text/plain";

      const res = createMockResponse();
      await controller.handle(req, res);

      expect(res.statusCode).toBe(400);
      expect(JSON.parse(res.body).error).toContain("Empty");
    });

    test("should reject if rate limit exceeded", async () => {
      const req = createMockRequest({
        body: "word ".repeat(90000),
        user: { email: "a@b.com" },
      });
      req.headers["content-type"] = "text/plain";

      const res = createMockResponse();
      await controller.handle(req, res);

      expect(res.statusCode).toBe(402);
      expect(JSON.parse(res.body).error).toContain("Payment");
    });
  });
});

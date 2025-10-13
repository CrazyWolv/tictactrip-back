import { AuthenticationMiddleware } from "../src/middlewares/AuthenticationMiddleware";
import { AuthenticationService } from "../src/services/authenticationService";
import { Request, Response } from "../src/types";

// Mock Response
const createMockResponse = (): Response => {
  const res: any = {
    statusCode: 0,
    headers: {} as Record<string, string>, // <-- initialized here
    body: "",
    writeHead: jest.fn(
      (statusCode: number, headers?: Record<string, string>) => {
        res.statusCode = statusCode;
        if (headers) {
          res.headers = { ...res.headers, ...headers };
        }
      }
    ),
    end: jest.fn((data?: string) => {
      res.body = data || "";
    }),
    setHeader: jest.fn((name: string, value: string) => {
      res.headers[name] = value;
    }),
  };
  return res as Response;
};

// Mock Request
const createMockRequest = (authHeader?: string): Request => {
  const req: any = {
    headers: authHeader ? { authorization: authHeader } : {},
    url: "",
    method: "",
  };
  return req as Request;
};

describe("AuthMiddleware", () => {
  let middleware: AuthenticationMiddleware;
  let authService: AuthenticationService;
  let mockNext: jest.Mock;

  beforeEach(() => {
    authService = new AuthenticationService();
    middleware = new AuthenticationMiddleware(authService);
    mockNext = jest.fn();
  });

  describe("authenticate", () => {
    test("should authenticate valid token", () => {
      const email = "user@example.com";
      const token = authService.generateToken(email);

      const req = createMockRequest(`Bearer ${token}`);
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(mockNext).toHaveBeenCalled();
      expect(req.user).toEqual({ email });
      expect(res.statusCode).toBe(0); // success
    });

    test("should reject missing Authorization header", () => {
      const req = createMockRequest();
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(mockNext).not.toHaveBeenCalled();
      expect(res.statusCode).toBe(401);

      const body = JSON.parse(res.body || "{}");
      expect(body.error).toContain("Unauthorized");
      expect(body.error).toContain("Missing or invalid token");
    });

    test("should reject invalid token", () => {
      const req = createMockRequest("Bearer invalid-token");
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(mockNext).not.toHaveBeenCalled();
      expect(res.statusCode).toBe(401);

      const body = JSON.parse(res.body || "{}");
      expect(body.error).toContain("Invalid token");
    });

    test("should reject Authorization header without Bearer prefix", () => {
      const email = "user@example.com";
      const token = authService.generateToken(email);

      const req = createMockRequest(token); // Missing "Bearer"
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(mockNext).not.toHaveBeenCalled();
      expect(res.statusCode).toBe(401);
    });

    test("should handle lowercase bearer keyword", () => {
      const email = "user@example.com";
      const token = authService.generateToken(email);

      const req = createMockRequest(`bearer ${token}`);
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(mockNext).not.toHaveBeenCalled();
      expect(res.statusCode).toBe(401);
    });

    test("should handle trailing or extra spaces in token", () => {
      const email = "user@example.com";
      const token = authService.generateToken(email);

      const req1 = createMockRequest(`Bearer  ${token}`);
      const res1 = createMockResponse();
      middleware.authenticate(req1, res1, mockNext);
      expect(mockNext).not.toHaveBeenCalled();
      expect(res1.statusCode).toBe(401);

      const req2 = createMockRequest(`Bearer ${token} `);
      const res2 = createMockResponse();
      middleware.authenticate(req2, res2, mockNext);
      expect(mockNext).not.toHaveBeenCalled();
      expect(res2.statusCode).toBe(401);
    });

    test("should set user property on request for valid token", () => {
      const email = "user@example.com";
      const token = authService.generateToken(email);

      const req = createMockRequest(`Bearer ${token}`);
      const res = createMockResponse();

      expect(req.user).toBeUndefined();

      middleware.authenticate(req, res, mockNext);

      expect(req.user).toBeDefined();
      expect(req.user?.email).toBe(email);
    });

    test("should return JSON error response", () => {
      const req = createMockRequest();
      const res = createMockResponse();

      middleware.authenticate(req, res, mockNext);

      expect(res.headers!["Content-Type"]).toBe("application/json");
      expect(() => JSON.parse(res.body)).not.toThrow();
    });
  });
});

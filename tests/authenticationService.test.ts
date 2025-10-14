import { AuthenticationService } from "../src/services/authenticationService";

describe("AuthService", () => {
  let service: AuthenticationService;

  beforeEach(() => {
    service = new AuthenticationService();
  });

  test("should generate token for valid email and validate it", () => {
    const email = "user@example.com";
    const token = service.generateToken(email);

    expect(token).toBeTruthy();
    expect(typeof token).toBe("string");
    expect(service.validateToken(token)).toBe(email);
  });

  test("should generate same token for the same email", () => {
    const email = "user@example.com";
    const token1 = service.generateToken(email);
    const token2 = service.generateToken(email);

    expect(token1).toBe(token2);
    expect(service.validateToken(token1)).toBe(email);
  });

  test("should generate different tokens for different emails", () => {
    const token1 = service.generateToken("user1@example.com");
    const token2 = service.generateToken("user2@example.com");

    expect(token1).not.toBe(token2);
    expect(service.validateToken(token1)).toBe("user1@example.com");
    expect(service.validateToken(token2)).toBe("user2@example.com");
  });

  test("should return null for invalid token", () => {
    expect(service.validateToken("invalid-token")).toBeNull();
  });
});

import { RateLimitService } from "../src/services/rateLimitService";

describe("RateLimitService", () => {
  let service: RateLimitService;

  beforeEach(() => {
    service = new RateLimitService();
  });

  describe("checkRateLimitAndUpdate", () => {
    test("should allow first request for new user", () => {
      const email = "user@example.com";
      const result = service.checkRateLimitAndUpdate(email, 100);

      expect(result).toBe(true);
    });

    test("should allow multiple requests within limit", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
      expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
      expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
    });

    test("should reject request exceeding daily limit", () => {
      const email = "user@example.com";

      // Use 79,000 words
      expect(service.checkRateLimitAndUpdate(email, 79000)).toBe(true);

      // Try to use 2,000 more words (total would be 81,000)
      expect(service.checkRateLimitAndUpdate(email, 2000)).toBe(false);
    });

    test("should allow exactly 80,000 words", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 80000)).toBe(true);
    });

    test("should reject 80,001 words", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 80001)).toBe(false);
    });

    test("should allow requests up to limit in multiple calls", () => {
      const email = "user@example.com";

      // 80 requests of 1000 words each
      for (let i = 0; i < 80; i++) {
        expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
      }

      // 81st request should fail
      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(false);
    });

    test("should track different users separately", () => {
      const email1 = "user1@example.com";
      const email2 = "user2@example.com";

      expect(service.checkRateLimitAndUpdate(email1, 79000)).toBe(true);
      expect(service.checkRateLimitAndUpdate(email2, 79000)).toBe(true);

      expect(service.checkRateLimitAndUpdate(email1, 2000)).toBe(false);
      expect(service.checkRateLimitAndUpdate(email2, 1000)).toBe(true);
    });

    test("should handle zero word count", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 0)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(80000);
    });

    test("should handle single word", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(79999);
    });

    test("should accumulate word count correctly", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 10000);
      service.checkRateLimitAndUpdate(email, 20000);
      service.checkRateLimitAndUpdate(email, 30000);

      expect(service.getRemainingWords(email)).toBe(20000);
    });

    test("should reject when cumulative count exceeds limit", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 40000);
      service.checkRateLimitAndUpdate(email, 40000);

      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(false);
    });
  });

  describe("getRemainingWords", () => {
    test("should return full limit for new user", () => {
      const email = "user@example.com";

      expect(service.getRemainingWords(email)).toBe(80000);
    });

    test("should return correct remaining words after usage", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 30000);
      expect(service.getRemainingWords(email)).toBe(50000);
    });

    test("should return zero when limit is reached", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 80000);
      expect(service.getRemainingWords(email)).toBe(0);
    });

    test("should return correct value after multiple requests", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 10000);
      expect(service.getRemainingWords(email)).toBe(70000);

      service.checkRateLimitAndUpdate(email, 20000);
      expect(service.getRemainingWords(email)).toBe(50000);

      service.checkRateLimitAndUpdate(email, 15000);
      expect(service.getRemainingWords(email)).toBe(35000);
    });

    test("should track remaining words for multiple users", () => {
      service.checkRateLimitAndUpdate("user1@example.com", 10000);
      service.checkRateLimitAndUpdate("user2@example.com", 20000);

      expect(service.getRemainingWords("user1@example.com")).toBe(70000);
      expect(service.getRemainingWords("user2@example.com")).toBe(60000);
    });
  });

  describe("daily reset", () => {
    test("should reset count on new day", () => {
      const email = "user@example.com";

      // Mock the date
      const originalDate = Date;
      const mockDate = new Date("2025-01-01");
      global.Date = class extends Date {
        constructor() {
          super();
          return mockDate;
        }
        static now() {
          return mockDate.getTime();
        }
      } as any;

      // Use words on day 1
      service.checkRateLimitAndUpdate(email, 79000);
      expect(service.getRemainingWords(email)).toBe(1000);

      // Change to day 2
      mockDate.setDate(mockDate.getDate() + 1);

      // Should have full limit again
      expect(service.getRemainingWords(email)).toBe(80000);
      expect(service.checkRateLimitAndUpdate(email, 50000)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(30000);

      // Restore original Date
      global.Date = originalDate;
    });
  });

  describe("edge cases", () => {
    test("should handle negative word count", () => {
      const email = "user@example.com";

      // Should still work (though this shouldn't happen in practice)
      expect(service.checkRateLimitAndUpdate(email, -1000)).toBe(true);
    });

    test("should handle very large word count", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 1000000)).toBe(false);
    });

    test("should handle fractional word count", () => {
      const email = "user@example.com";

      expect(service.checkRateLimitAndUpdate(email, 100.5)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(79899.5);
    });

    test("should handle empty email", () => {
      expect(service.checkRateLimitAndUpdate("", 1000)).toBe(true);
      expect(service.getRemainingWords("")).toBe(79000);
    });

    test("should handle special characters in email", () => {
      const email = "user+test@example.com";

      expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(79000);
    });

    test("should handle many concurrent users", () => {
      const users: string[] = [];
      for (let i = 0; i < 1000; i++) {
        users.push(`user${i}@example.com`);
      }

      users.forEach((email) => {
        expect(service.checkRateLimitAndUpdate(email, 1000)).toBe(true);
        expect(service.getRemainingWords(email)).toBe(79000);
      });
    });

    test("should handle rapid successive requests", () => {
      const email = "user@example.com";

      for (let i = 0; i < 100; i++) {
        service.checkRateLimitAndUpdate(email, 100);
      }

      expect(service.getRemainingWords(email)).toBe(70000);
    });
  });

  describe("limit boundary cases", () => {
    test("should allow request at exact boundary", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 79999);
      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(true);
      expect(service.getRemainingWords(email)).toBe(0);
    });

    test("should reject request that would exceed by 1", () => {
      const email = "user@example.com";

      service.checkRateLimitAndUpdate(email, 79999);
      expect(service.checkRateLimitAndUpdate(email, 2)).toBe(false);
    });

    test("should handle multiple requests at boundary", () => {
      const email = "user@example.com";

      // Use up to 79,999 words
      service.checkRateLimitAndUpdate(email, 79999);

      // Should allow 1 more word
      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(true);

      // Should reject any additional words
      expect(service.checkRateLimitAndUpdate(email, 1)).toBe(false);
    });
  });
});

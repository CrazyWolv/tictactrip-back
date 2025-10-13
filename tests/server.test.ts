import * as http from "http";
import { AddressInfo } from "net";

// Server factory import instead of static server
import { createServer } from "../src/server";
import { RateLimitService } from "../src/services/rateLimitService";

let testServer: http.Server;
let port: number;
let baseUrl: string;

jest.setTimeout(15000);

const makeRequest = (
  method: string,
  path: string,
  body?: any,
  headers?: Record<string, string>
): Promise<{
  statusCode: number;
  body: string;
  headers: http.IncomingHttpHeaders;
}> => {
  return new Promise((resolve, reject) => {
    const options: http.RequestOptions = {
      hostname: "localhost",
      port,
      path,
      method,
      headers: {
        ...headers,
        ...(body && !headers?.["Content-Type"]
          ? {
              "Content-Type":
                typeof body === "string" ? "text/plain" : "application/json",
            }
          : {}),
      },
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () =>
        resolve({
          statusCode: res.statusCode || 0,
          body: data,
          headers: res.headers,
        })
      );
    });

    req.on("error", reject);

    if (body) {
      req.write(typeof body === "string" ? body : JSON.stringify(body));
    }

    req.end();
  });
};

describe("Integration Tests", () => {
  let server: any;

  beforeEach((done) => {
    // Create fresh RateLimitService and server for each test
    const rateLimitService = new RateLimitService();
    delete require.cache[require.resolve("../src/server")]; // clear previous server
    const serverModule = require("../src/server");
    server = serverModule.createServer
      ? serverModule.createServer(rateLimitService)
      : serverModule.default;

    testServer = server.listen(0, () => {
      port = (server.address() as AddressInfo).port;
      baseUrl = `http://localhost:${port}`;
      done();
    });
  });

  afterEach((done) => {
    testServer.close(done);
  });

  describe("POST /api/justify", () => {
    let token: string;

    beforeEach(async () => {
      // Generate a token for the test user
      const response = await makeRequest("POST", "/api/token", {
        email: "test@example.com",
      });
      const data = JSON.parse(response.body);
      token = data.token;
    });

    test("should reject empty text", async () => {
      const response = await makeRequest("POST", "/api/justify", "", {
        Authorization: `Bearer ${token}`,
        "Content-Type": "text/plain",
      });

      expect(response.statusCode).toBe(400);
      const data = JSON.parse(response.body);
      expect(data.error).toContain("Empty text");
    });

    test("should allow exactly 80,000 words", async () => {
      const text = "word ".repeat(80000);
      const response = await makeRequest("POST", "/api/justify", text, {
        Authorization: `Bearer ${token}`,
        "Content-Type": "text/plain",
      });

      expect(response.statusCode).toBe(200);
    });
  });

  // Other integration tests (POST /api/token, other /justify tests) remain unchanged
});
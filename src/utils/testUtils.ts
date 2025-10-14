import { Request, Response } from "../../src/types";

/**
 * Creates a mock request object with optional body, authorization header, and user information.
 * @param options - An object containing optional body, authHeader, and user properties
 * @returns A mock Request object
 */
export const createMockRequest = (options?: {
  body?: any;
  authHeader?: string;
  user?: any;
}): Request => {
  const req: Partial<Request> = {
    headers: {},
    method: "POST",
    url: "",
    body: options?.body ?? {},
  };

  if (options?.authHeader) {
    req.headers = { authorization: options.authHeader };
    if (options.authHeader.startsWith("Bearer ")) {
      req.user = { email: "test@example.com" };
    }
  }

  if (options?.user) req.user = options.user;

  return req as Request;
};

/**
 * Creates a mock response object with statusCode, headers, and body properties.
 * @returns A mock Response object
 */
export const createMockResponse = () => {
  const res: any = {
    statusCode: 0,
    headers: {} as Record<string, string>,
    body: "",
    writeHead(statusCode: number, headers?: Record<string, string>) {
      this.statusCode = statusCode;
      this.headers = headers || {};
      return this;
    },
    end(data?: any) {
      if (data) this.body = data;
      return this;
    },
  };
  return res as Response;
};

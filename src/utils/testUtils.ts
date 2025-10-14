import { Request, Response } from "../../src/types";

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
    // ✅ automatically simulate decoded user for controllers
    if (options.authHeader.startsWith("Bearer ")) {
      req.user = { email: "test@example.com" };
    }
  }

  if (options?.user) req.user = options.user;

  return req as Request;
};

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

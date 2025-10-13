import { IncomingMessage, ServerResponse } from "http";

export interface Request<TBody = any> extends IncomingMessage {
  body?: TBody; // now body can be any type or inferred per controller
  params?: Record<string, string>;
  user?: { email: string };
}

export interface Response extends ServerResponse {
  body?: any;
  headers?: Record<string, string>;
}

export interface TokenRequest {
  email: string;
}

export interface RateLimitData {
  wordCount: number;
  date: string;
}

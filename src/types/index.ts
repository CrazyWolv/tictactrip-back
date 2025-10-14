import { IncomingMessage, ServerResponse } from "http";

export interface Request<TBody = any> extends IncomingMessage {
  body?: TBody;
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

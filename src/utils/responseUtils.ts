import { Response } from '../types';

export class ResponseUtils {
  static json(res: Response, statusCode: number, data: any): void {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  }

  static text(res: Response, statusCode: number, text: string): void {
    res.writeHead(statusCode, { 'Content-Type': 'text/plain' });
    res.end(text);
  }

  static error(res: Response, statusCode: number, message: string): void {
    this.json(res, statusCode, { error: message });
  }
}
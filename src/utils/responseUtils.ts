import { Response } from "../types";

/**
 * Utility class for handling different types of responses.
 */
export class ResponseUtils {
  /**
   * Sends a JSON response with the specified status code and data.
   * @param res - The response object
   * @param statusCode - The status code to send
   * @param data - The data to be sent as JSON
   */
  static json(res: Response, statusCode: number, data: any): void {
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  }

  /**
   * Sends a plain text response with the specified status code and text.
   * @param res - The response object
   * @param statusCode - The status code to send
   * @param text - The text to be sent as plain text
   */
  static text(res: Response, statusCode: number, text: string): void {
    res.writeHead(statusCode, { "Content-Type": "text/plain" });
    res.end(text);
  }

  /**
   * Sends an error response with the specified status code and error message.
   * This method internally calls the json method to send the error message as JSON.
   * @param res - The response object
   * @param statusCode - The status code to send
   * @param message - The error message to be sent
   */
  static error(res: Response, statusCode: number, message: string): void {
    this.json(res, statusCode, { error: message });
  }
}

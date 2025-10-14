import { IncomingMessage } from "http";

/**
 * Asynchronously reads the body of an IncomingMessage and parses it based on the content type.
 * If the content type is JSON, it parses the data as JSON; otherwise, it returns the raw data.
 * @param req - The IncomingMessage object from which to read the body
 * @returns A Promise that resolves with the parsed body data or rejects with an error
 */
export async function readBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      if (!data) return resolve({});

      const contentType = req.headers["content-type"] || "";
      try {
        if (contentType.includes("application/json")) {
          resolve(JSON.parse(data));
        } else {
          resolve(data);
        }
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });

    req.on("error", (err) => reject(err));
  });
}
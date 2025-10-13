import { readBody } from "../src/utils/readBody";
import { PassThrough } from "stream";
import { IncomingMessage } from "http";

describe("readBody", () => {
  it("should parse JSON body", async () => {
    const req = new PassThrough() as unknown as IncomingMessage;
    req.headers = { "content-type": "application/json" };

    process.nextTick(() => {
      req.emit("data", '{"name":"John"}');
      req.emit("end");
    });

    const result = await readBody(req);
    expect(result).toEqual({ name: "John" });
  });

  it("should parse plain text body", async () => {
    const req = new PassThrough() as unknown as IncomingMessage;
    req.headers = { "content-type": "text/plain" };

    process.nextTick(() => {
      req.emit("data", "Hello world");
      req.emit("end");
    });

    const result = await readBody(req);
    expect(result).toBe("Hello world");
  });

  it("should return empty object for empty body", async () => {
    const req = new PassThrough() as unknown as IncomingMessage;
    req.headers = {};

    process.nextTick(() => req.emit("end"));

    const result = await readBody(req);
    expect(result).toEqual({});
  });

  it("should reject invalid JSON", async () => {
    const req = new PassThrough() as unknown as IncomingMessage;
    req.headers = { "content-type": "application/json" };

    process.nextTick(() => {
      req.emit("data", "{ invalid");
      req.emit("end");
    });

    await expect(readBody(req)).rejects.toThrow();
  });
});

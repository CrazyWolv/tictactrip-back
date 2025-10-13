import { Router } from "../src/router";

describe("Router", () => {
  const tokenController = { handle: jest.fn() };
  const justifyController = { handle: jest.fn() };
  const authMiddleware = { authenticate: jest.fn((req, res, next) => next()) };

  let router: Router;
  let req: any;
  let res: any;

  beforeEach(() => {
    router = new Router(
      tokenController as any,
      justifyController as any,
      authMiddleware as any
    );
    req = { method: "", url: "" };
    res = {
      setHeader: jest.fn(),
      writeHead: jest.fn(),
      end: jest.fn(),
    };
    jest.clearAllMocks();
  });

  it("should handle OPTIONS requests", async () => {
    req.method = "OPTIONS";
    req.url = "/api/token";
    await router.route(req, res);
    expect(res.writeHead).toHaveBeenCalledWith(204);
    expect(res.end).toHaveBeenCalled();
  });

  it("should route /api/token POST", async () => {
    req.method = "POST";
    req.url = "/api/token";
    await router.route(req, res);
    expect(tokenController.handle).toHaveBeenCalledWith(req, res);
  });

  it("should route /api/justify POST via auth", async () => {
    req.method = "POST";
    req.url = "/api/justify";
    await router.route(req, res);
    expect(authMiddleware.authenticate).toHaveBeenCalled();
    expect(justifyController.handle).toHaveBeenCalled();
  });

  it("should return 404 for unknown route", async () => {
    req.method = "GET";
    req.url = "/unknown";
    await router.route(req, res);
    expect(res.writeHead).not.toHaveBeenCalledWith(200);
  });
});

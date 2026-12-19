import type { NextFunction, Request, RequestHandler, Response } from "express";

/**
 * Wraps an async route handler so rejected promises reach the error middleware.
 * Generic parameters mirror Express's RequestHandler, so typed params/body are preserved.
 * @param handler - Async request handler.
 * @returns A RequestHandler that forwards rejections to `next`.
 */
export function asyncHandler<
  P = Request["params"],
  ResBody = unknown,
  ReqBody = unknown,
  ReqQuery = Request["query"],
>(
  handler: (
    req: Request<P, ResBody, ReqBody, ReqQuery>,
    res: Response<ResBody>,
    next: NextFunction
  ) => Promise<unknown>
): RequestHandler<P, ResBody, ReqBody, ReqQuery> {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

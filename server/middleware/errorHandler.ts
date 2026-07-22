import type { NextFunction, Request, Response } from "express";
import { AppError, sendError } from "../shared/http";

/**
 * Terminal error handler. Mounted LAST (after all routes, including the SPA
 * fallback). Turns AppError into the uniform error contract and hides internal
 * details for unexpected errors. Never logs secrets.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof AppError) {
    sendError(res, err.status, err.code, err.message, err.details);
    return;
  }

  console.error("Unhandled error:", err);
  sendError(res, 500, "INTERNAL_ERROR", "Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.");
}

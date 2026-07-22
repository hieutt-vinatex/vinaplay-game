import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { sendError } from "../shared/http";

/**
 * Request-body validation middleware factory (zod). On success, replaces
 * req.body with the parsed/typed value; on failure returns the uniform
 * VALIDATION_ERROR envelope. Used by endpoints from Phase 2 onward.
 */
export function validateBody<T extends z.ZodType>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      sendError(res, 400, "VALIDATION_ERROR", "Dữ liệu gửi lên không hợp lệ.", result.error.issues);
      return;
    }
    req.body = result.data as z.infer<T>;
    next();
  };
}

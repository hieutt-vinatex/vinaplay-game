import type { Response } from "express";

/**
 * Uniform error contract for backend endpoints introduced from Phase 2 onward:
 *   { "error": { "code": STRING, "message": string, "details"?: unknown } }
 *
 * NOTE: the existing Gemini routes intentionally keep their original response
 * shapes ({ error: "..." }) so their contract is unchanged in Phase 1.
 */
export interface ErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export class AppError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function sendError(
  res: Response,
  status: number,
  code: string,
  message: string,
  details?: unknown,
): Response {
  const body: ErrorBody = { error: { code, message, ...(details !== undefined ? { details } : {}) } };
  return res.status(status).json(body);
}

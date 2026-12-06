import type { ErrorRequestHandler } from "express";
import AppError from "../utils/app_error";

const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.error,
    });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON body",
      errors: [{ field: "body", message: "Malformed JSON" }],
    });
  }
  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
    errors: [
      {
        field: "server",
        message: "Something went wrong",
      },
    ],
  });
};

export default globalErrorHandler;

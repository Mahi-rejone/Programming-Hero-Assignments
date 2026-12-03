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

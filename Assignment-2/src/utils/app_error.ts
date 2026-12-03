export type Terror = {
  field: string;
  message: string;
};

class AppError extends Error {
  public statusCode: number;
  public error: Terror[];

  constructor(statusCode: number, message: string, error: Terror[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;

    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export default AppError;

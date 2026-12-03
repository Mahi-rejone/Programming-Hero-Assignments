import type { Request, Response, NextFunction } from "express";
import sendResponse from "../../utils/send_response";
import { authService } from "./auth.service";

const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.signupUserIntoDB(req.body);
    return sendResponse(res, {
      statusCode: 201,
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};
const login=async (req: Request, res: Response, next: NextFunction) => {
  try{
    const result= await authService.loginUserIntoDB(req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: result,
  });
  }
  catch(error){
    return next(error);
  }
}
const generateAccessToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.generateJWTToken(req.cookies.refresh_token);
    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "Access token generated successfully",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}
export const authController = {
  signup,
  login,
  generateAccessToken,
};


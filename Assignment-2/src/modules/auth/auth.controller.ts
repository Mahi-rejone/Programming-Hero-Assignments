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
    const {refresh_token, ...user_data } = result

    res.cookie("refresh_token", refresh_token, {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Login successful",
    data: user_data,
  });
  }
  catch(error){
    return next(error);
  }
}
const generateAccessToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.generateJWTToken(req.cookies.refresh_token);
    res.cookie("access_token", result, {
      secure: false,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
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


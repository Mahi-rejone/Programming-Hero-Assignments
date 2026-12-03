import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import {env_config} from "../config/env";
import { pool } from "../db";
import type { Role } from "../types";
import AppError from "../utils/app_error";


const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let token = req.headers.authorization?.trim();
      if (!token) {
        return res
          .status(401)
          .json({ success: false, message: "Unauthorized: No token provided" });
      }
      if (token.startsWith("Bearer ")) {
        token = token.slice(7, token.length).trim();
      }
      const decodedToken = jwt.verify(token, env_config.jwt_secret) as jwt.JwtPayload;

      const user =await pool.query("SELECT * FROM users WHERE id = $1", [decodedToken.id]);
      if (user.rowCount === 0) {
        throw new AppError(404, "User not found");
      }
      if (!roles.includes(user.rows[0].role)) {
        throw new AppError(403, "Insufficient permissions");
      }
      req.user = {
        id: user.rows[0].id,
        role: user.rows[0].role,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
};
export default auth;
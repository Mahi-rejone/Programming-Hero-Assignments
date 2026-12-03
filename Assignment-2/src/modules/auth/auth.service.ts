import bcrypt from "bcryptjs";
import { authValidation } from "./auth.validation";
import { pool } from "../../db";
import AppError from "../../utils/app_error";
import { z } from "zod";
import { env_config } from "../../config/env";
import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";

type ISignup = z.infer<typeof authValidation.signup_validation_schema>;
type ILogin = z.infer<typeof authValidation.login_validation_schema>;

const signupUserIntoDB = async (payload: ISignup) => {
  const { name, email, password, role } = payload;

  const existing = await pool.query(`SELECT id FROM users WHERE email=$1`, [
    email,
  ]);

  if (existing.rowCount) {
    throw new AppError(409, "Email already registered", [
      {
        field: "email",
        message: "This email is already registered",
      },
    ]);
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
    INSERT INTO users (name, email, password, role)
    VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
    RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hashPassword, role ?? null],
  );

  return result.rows[0];
};

const loginUserIntoDB = async (payload: ILogin) => {
  const { email, password } = payload;

  const result = await pool.query(`select * from users where email = $1`, [
    email,
  ]);
  if (result.rowCount === 0) {
    throw new AppError(401, "Invalid credentials", [
      {
        field: "email",
        message: "No user found with this email",
      },
    ]);
  }
  const user = result.rows[0];
  const is_password_valid = await bcrypt.compare(password, user.password);
  if (!is_password_valid) {
    throw new AppError(401, "Invalid credentials", [
      {
        field: "password",
        message: "Incorrect password",
      },
    ]);
  }
  const jwt_payload = {
    id: user.id,
    role: user.role,  
  };
  const options: SignOptions = {
    expiresIn: env_config.jwt_expires_in,
  };
  const access_token = jwt.sign(jwt_payload, env_config.jwt_secret, options);
  const refresh_token = jwt.sign(
    jwt_payload,
    env_config.jwt_refresh_secret,
    { expiresIn: env_config.jwt_refresh_expires_in },
  );  
  return {
    access_token,
    refresh_token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const generateJWTToken = async (token: string) => {
  if (!token) {
    throw new AppError(400, "Token is required");
  }
  const decoded = (await jwt.verify(
    token,
    env_config.jwt_refresh_secret,
  )) as JwtPayload;

  const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [
    decoded.id,
  ]);
  if (result.rowCount === 0) {
    throw new AppError(404, "User not found");
  }
  if (result.rows[0].role !== decoded.role) {
    throw new AppError(403, "Invalid role for the user");
  }

  const user = result.rows[0];
  const jwt_payload = {
    id: user.id,
    role: user.role,
  };
    const options: SignOptions = {
      expiresIn: "1h",
    };
  const access_token = jwt.sign(jwt_payload, env_config.jwt_secret, options);
  return access_token;
};
export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
  generateJWTToken,
};

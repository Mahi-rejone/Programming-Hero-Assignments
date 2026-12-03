import dotenv from "dotenv"
import path from "path"
import type { StringValue } from "ms";

dotenv.config({
    path : path.join(process.cwd(), ".env"),
});

export const env_config = {
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expires_in: (process.env.JWT_EXPIRES_IN || "1h") as StringValue,
  jwt_refresh_secret: process.env.JWT_REFRESH_SECRET as string,
  jwt_refresh_expires_in: (process.env.JWT_REFRESH_EXPIRES_IN || "30d") as StringValue,
};
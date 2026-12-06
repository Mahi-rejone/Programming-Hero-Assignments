import { Pool, type PoolClient } from "pg";
import { env_config } from "./env";

export const pool = new Pool({ connectionString: env_config.database_url });

pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err.message);
});

export type Db = Pick<Pool, "query">;

export const withTransaction = async <T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
};

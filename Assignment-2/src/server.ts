import app from "./app";
import { env_config } from "./config/env";
import { initDB } from "./db";

const main = async () => {
  await initDB();
  app.listen(env_config.port, () => {
    console.log(`The server is running on the port ${env_config.port}`);
  });
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

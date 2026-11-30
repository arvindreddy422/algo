import * as dotenv from "dotenv";
import { createClient } from "@libsql/client";

// Precedence: existing process env > .env.local > .env
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

async function main() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) {
    console.error("TURSO_DATABASE_URL is not set");
    process.exit(1);
  }

  const client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });

  const total = await client.execute("SELECT COUNT(*) AS c FROM problems");
  const byDiff = await client.execute(
    "SELECT difficulty, COUNT(*) AS c FROM problems GROUP BY difficulty ORDER BY difficulty"
  );
  const maxId = await client.execute("SELECT MAX(id) AS m FROM problems");
  const sample = await client.execute(
    "SELECT id, title, difficulty, topics FROM problems WHERE id > 169 ORDER BY id LIMIT 10"
  );

  console.log("database:", url.startsWith("file:") ? url : url.replace(/\/\/.*@/, "//***@"));
  console.log("total problems:", total.rows[0]?.c);
  console.log("max id:", maxId.rows[0]?.m);
  console.log("by difficulty:");
  for (const row of byDiff.rows) {
    console.log(`  ${row.difficulty}: ${row.c}`);
  }
  console.log("sample new problems (id > 169):");
  for (const row of sample.rows) {
    console.log(`  #${row.id} [${row.difficulty}] ${row.title} ${row.topics}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

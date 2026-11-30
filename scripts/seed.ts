import * as dotenv from "dotenv";

// Precedence: existing process env > .env.local > .env
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

async function seed() {
  const { initDb } = await import("../db/init");
  console.log("Seeding catalogs and migrating progress...");
  await initDb();
  console.log("Seeding complete.");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});

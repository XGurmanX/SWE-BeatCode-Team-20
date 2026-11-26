import mysql from "mysql2/promise";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const directory = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.join(directory, "migrations");

const db = await mysql.createConnection({
  host: process.env.DB_HOST || "mysql",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE || "beatcode",
  multipleStatements: true
});

try {
  const [[lock]] = await db.query(
    "SELECT GET_LOCK('beatcode_migrations', 60) AS acquired"
  );

  if (lock.acquired !== 1) {
    throw new Error("Unable to acquire migration lock");
  }

  await db.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename VARCHAR(255) PRIMARY KEY,
      checksum CHAR(64) NOT NULL,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const files = (await fs.readdir(migrationsDirectory))
    .filter(file => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = await fs.readFile(
      path.join(migrationsDirectory, file),
      "utf8"
    );

    const checksum = createHash("sha256")
      .update(sql)
      .digest("hex");

    const [existing] = await db.execute(
      "SELECT checksum FROM schema_migrations WHERE filename = ?",
      [file]
    );

    if (existing.length) {
      if (existing[0].checksum !== checksum) {
        throw new Error(`Applied migration was modified: ${file}`);
      }

      console.log(`Skipping applied migration: ${file}`);
      continue;
    }

    console.log(`Applying migration: ${file}`);

    await db.query(sql);

    await db.execute(
      "INSERT INTO schema_migrations (filename, checksum) VALUES (?, ?)",
      [file, checksum]
    );
  }

  console.log("Synchronizing curriculum data...");

  const seed = await fs.readFile(
    path.join(directory, "seed.sql"),
    "utf8"
  );

  await db.beginTransaction();

  try {
    await db.query(seed);
    await db.commit();
  } catch (error) {
    await db.rollback();
    throw error;
  }

  console.log("Database update completed successfully");

} catch (error) {
  console.error("Database update failed:", error);
  process.exitCode = 1;
} finally {
  await db.end();
}

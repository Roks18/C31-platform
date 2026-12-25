import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const { Client } = pg;
const seedDir = path.resolve("supabase/seed");
const archive = process.env.ARCHIVE_ROOT;

if (!process.env.DATABASE_URL || !archive) {
  throw new Error("DATABASE_URL ou ARCHIVE_ROOT manquant.");
}

const tasks = JSON.parse(
  fs.readFileSync(path.join(seedDir, "tasks.json"), "utf8")
).value;

const files = fs.readdirSync(archive, { recursive: true, withFileTypes: true });
const htmlMap = new Map();

for (const entry of files) {
  if (entry.isFile() && /^tache_\d+\.html$/i.test(entry.name)) {
    const fullPath = path.join(entry.parentPath, entry.name);
    htmlMap.set(entry.name.toLowerCase(), fullPath);
  }
}

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await client.connect();
  await client.query("BEGIN");

  let updated = 0;
  let missing = 0;
  let alreadyFilled = 0;

  for (const task of tasks.filter(t => t.html_file)) {
    const filename = path.basename(task.html_file).toLowerCase();
    const filePath = htmlMap.get(filename);

    if (!filePath) {
      missing++;
      continue;
    }

    const html = fs.readFileSync(filePath, "utf8");

    const result = await client.query(
      `UPDATE public.tasks
       SET html_content = $1
       WHERE holberton_id = $2
         AND html_content IS NULL`,
      [html, task.id_source]
    );

    if (result.rowCount === 1) updated++;
    else alreadyFilled++;
  }

  const total = await client.query(`
    SELECT COUNT(*)::int AS total,
           COUNT(html_content)::int AS with_html
    FROM public.tasks
  `);

  await client.query("COMMIT");

  console.log("\n===== INJECTION HTML TERMINÉE =====");
  console.log("Nouveaux contenus intégrés :", updated);
  console.log("Déjà présents :", alreadyFilled);
  console.log("Fichiers manquants :", missing);
  console.log("Tâches en base :", total.rows[0].total);
  console.log("Tâches avec HTML :", total.rows[0].with_html);
}

main()
    .catch(async error => {
    console.error("\n===== ERREUR COMPLÈTE =====");
    console.error(error);
    console.error(error?.stack);
    try { await client.query("ROLLBACK"); } catch (rollbackError) {
      console.error("Rollback :", rollbackError);
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    try { await client.end(); } catch {}
  });

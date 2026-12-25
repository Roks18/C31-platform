import fs from "node:fs";
import path from "node:path";
import pg from "pg";

const { Client } = pg;
const dir = path.resolve("supabase/seed");

function load(name) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
  if (!Array.isArray(data.value)) throw new Error(`Format invalide : ${name}`);
  return data.value;
}

const categories = load("categories.json");
const projects = load("projects.json");
const tasks = load("tasks.json");
const resources = load("resources.json");

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function insertRows(sql, rows, values) {
  for (const row of rows) {
    await client.query(sql, values(row));
  }
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL manquante");

  if (categories.length !== 5 || projects.length !== 57 ||
      tasks.length !== 502 || resources.length !== 1386) {
    throw new Error("Les volumes des fichiers ne correspondent pas aux volumes attendus.");
  }

  await client.connect();
  await client.query("BEGIN");

  const existing = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM public.categories) AS categories,
      (SELECT COUNT(*) FROM public.projects) AS projects,
      (SELECT COUNT(*) FROM public.tasks) AS tasks,
      (SELECT COUNT(*) FROM public.resources) AS resources
  `);

  if (Object.values(existing.rows[0]).some(v => Number(v) !== 0)) {
    throw new Error("Les tables ne sont plus vides. Import interrompu.");
  }

  await insertRows(
    `INSERT INTO public.categories
      (id, source_order, name_original, source_metadata)
     VALUES (gen_random_uuid(), $1, $2, $3::jsonb)`,
    categories,
    r => [r.display_order, r.name_original, JSON.stringify({ source: r.source })]
  );

  await insertRows(
    `INSERT INTO public.projects
      (id, holberton_id, category_id, title_original, source_url,
       recovery_status, source_file, source_metadata)
     VALUES (gen_random_uuid(), $1, NULL, $2, $3, $4, $5, $6::jsonb)`,
    projects,
    r => [
      r.id_source, (r.title_original || `[Projet Holberton indisponible - ID ${r.id_source}]`), r.source_url,
      r.recovery_status, r.source_file,
      JSON.stringify(r.source_metadata ?? {})
    ]
  );

  await insertRows(
    `INSERT INTO public.tasks
      (id, holberton_id, project_holberton_id, title_original,
       source_url, recovery_status, html_file, html_content, source_metadata)
     VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, NULL, $7::jsonb)`,
    tasks,
    r => [
      r.id_source, r.project_parent_id, r.title_original,
      r.source_url, r.recovery_status, r.html_file,
      JSON.stringify(r.source_metadata ?? {})
    ]
  );

  await insertRows(
    `INSERT INTO public.resources
      (id, resource_type, url_original, source_metadata)
     VALUES (gen_random_uuid(), $1, $2, $3::jsonb)`,
    resources,
    r => [r.resource_type, r.url_original, JSON.stringify({})]
  );

  const result = await client.query(`
    SELECT 'categories' AS table_name, COUNT(*)::int AS total FROM public.categories
    UNION ALL SELECT 'projects', COUNT(*)::int FROM public.projects
    UNION ALL SELECT 'tasks', COUNT(*)::int FROM public.tasks
    UNION ALL SELECT 'resources', COUNT(*)::int FROM public.resources
  `);

  await client.query("COMMIT");
  console.log("IMPORT TERMINÉ :");
  console.table(result.rows);
}

main()
  .catch(async error => {
    console.error("IMPORT ANNULÉ :", error.message);
    try { await client.query("ROLLBACK"); } catch {}
    process.exitCode = 1;
  })
  .finally(async () => {
    try { await client.end(); } catch {}
  });



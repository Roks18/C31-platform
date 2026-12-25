import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github.css";
import { supabase } from "../../lib/supabase";
import {
  getProgress,
  isFavorite,
  recordVisit,
  saveProgress,
  toggleFavorite,
  type ProgressStatus,
} from "../../services/userActivity";

type Project = {
  holberton_id: number;
  title_original: string;
};

type Task = {
  holberton_id: number;
  title_original: string;
  html_content: string | null;
};

function cleanTitle(value: string) {
  return value
    .replace(/^(Project|Task):\s*/i, "")
    .replace(/\s*\|\s*Holberton.*$/i, "")
    .trim();
}

function extractMarkdown(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const markdownData = doc.querySelector(".task-markdown-data");

  if (markdownData?.textContent) {
    try {
      const parsed: unknown = JSON.parse(markdownData.textContent);

      if (typeof parsed === "string") {
        return parsed;
      }
    } catch {
      // Utilisation du contenu visible si le JSON est invalide.
    }
  }

  return (
    doc.querySelector(".task-description-content")?.textContent?.trim() ||
    doc.querySelector(".task-description-markdown")?.textContent?.trim() ||
    ""
  );
}

export default function ProjectDetailPage() {
  const { projectId } = useParams();

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [favorite, setFavorite] = useState(false);
  const [progressStatus, setProgressStatus] =
    useState<ProgressStatus>("not_started");
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityMessage, setActivityMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      setProject(null);
      setTasks([]);

      if (!supabase) {
        setError("Connexion à la base de données indisponible.");
        setLoading(false);
        return;
      }

      const id = Number(projectId);

      if (!Number.isSafeInteger(id) || id <= 0) {
        setError("Identifiant de projet invalide.");
        setLoading(false);
        return;
      }

      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("holberton_id,title_original")
        .eq("holberton_id", id)
        .maybeSingle();

      if (cancelled) return;

      if (projectError) {
        setError("Impossible de charger le projet : " + projectError.message);
        setLoading(false);
        return;
      }

      if (!projectData) {
        setLoading(false);
        return;
      }

      setProject(projectData);

      const { data: taskData, error: taskError } = await supabase
        .from("tasks")
        .select("holberton_id,title_original,html_content")
        .eq("project_holberton_id", id)
        .order("holberton_id", { ascending: true });

      if (cancelled) return;

      if (taskError) {
        setError("Impossible de charger les tâches : " + taskError.message);
      } else {
        setTasks(taskData ?? []);
      }

      setLoading(false);
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (!project) return;

    let cancelled = false;
    const targetId = String(project.holberton_id);

    async function loadActivity() {
      const [favoriteResult, progressResult] = await Promise.all([
        isFavorite("project", targetId),
        getProgress("project", targetId),
      ]);

      if (cancelled) return;

      setFavorite(favoriteResult);

      if (
        progressResult?.status === "not_started" ||
        progressResult?.status === "in_progress" ||
        progressResult?.status === "completed"
      ) {
        setProgressStatus(progressResult.status);
      }

      await recordVisit("project", targetId);
    }

    loadActivity();

    return () => {
      cancelled = true;
    };
  }, [project]);

  async function handleFavorite() {
    if (!project || activityLoading) return;

    setActivityLoading(true);
    setActivityMessage("");

    const result = await toggleFavorite(
      "project",
      String(project.holberton_id),
    );

    if (result.error) {
      setActivityMessage(result.error);
    } else if (result.favorited !== undefined) {
      setFavorite(result.favorited);
    }

    setActivityLoading(false);
  }

  async function handleProgress(status: ProgressStatus) {
    if (!project || activityLoading) return;

    setActivityLoading(true);
    setActivityMessage("");

    const percentage =
      status === "completed" ? 100 :
      status === "in_progress" ? 50 : 0;

    const result = await saveProgress(
      "project",
      String(project.holberton_id),
      status,
      percentage,
    );

    if (result.error) {
      setActivityMessage(result.error);
    } else {
      setProgressStatus(status);
    }

    setActivityLoading(false);
  }

  if (loading) {
    return (
      <main className="p-8 text-slate-500">
        Chargement du projet...
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 p-8">
        <Link to="/programme" className="text-blue-700 hover:underline">
          ← Retour au programme
        </Link>
        <p className="rounded-xl bg-red-50 p-5 text-red-700">{error}</p>
      </main>
    );
  }

  if (!project) {
    return (
      <main className="mx-auto max-w-5xl space-y-4 p-8">
        <Link to="/programme" className="text-blue-700 hover:underline">
          ← Retour au programme
        </Link>
        <p className="text-slate-600">Projet introuvable.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl space-y-8 px-5 py-8">
        <Link
          to="/programme"
          className="inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          ← Retour au programme
        </Link>

        <header className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Programme Holberton · Projet #{project.holberton_id}
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {cleanTitle(project.title_original)}
          </h1>

          <p className="mt-4 text-sm text-slate-500">
            {tasks.length} tâches · Contenu original récupéré
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleFavorite}
              disabled={activityLoading}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {favorite ? "★ Dans mes favoris" : "☆ Ajouter aux favoris"}
            </button>

            <select
              value={progressStatus}
              disabled={activityLoading}
              onChange={(event) =>
                handleProgress(event.target.value as ProgressStatus)
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700"
            >
              <option value="not_started">Non commencé</option>
              <option value="in_progress">En cours</option>
              <option value="completed">Terminé</option>
            </select>
          </div>

          {activityMessage && (
            <p className="mt-3 text-sm text-red-600">
              {activityMessage}
            </p>
          )}
        </header>

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Parcours du projet
          </h2>
          <span className="text-sm text-slate-500">
            {tasks.length} étapes
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            Aucune tâche n'est actuellement enregistrée pour ce projet.
            Les informations du projet restent disponibles.
          </div>
        ) : (
          <section className="space-y-6">
            {tasks.map((task, index) => {
              const markdown = task.html_content
                ? extractMarkdown(task.html_content)
                : "";

              return (
                <article
                  key={task.holberton_id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex items-start gap-4 border-b border-slate-100 px-6 py-5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-700">
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Tâche #{task.holberton_id}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">
                        {cleanTitle(task.title_original)}
                      </h3>
                    </div>
                  </div>

                  <div className="px-6 py-6">
                    {markdown ? (
                      <div
                        className="max-w-none break-words text-[15px] leading-7 text-slate-700
                        [&_h1]:mb-4 [&_h1]:mt-8 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-900
                        [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900
                        [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-900
                        [&_p]:my-4
                        [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6
                        [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6
                        [&_li]:pl-1
                        [&_strong]:font-bold [&_strong]:text-slate-900
                        [&_blockquote]:my-5 [&_blockquote]:border-l-4 [&_blockquote]:border-blue-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600
                        [&_a]:font-medium [&_a]:text-blue-700 [&_a]:underline
                        [&_table]:my-5 [&_table]:w-full [&_table]:border-collapse
                        [&_th]:border [&_th]:bg-slate-100 [&_th]:p-3 [&_th]:text-left
                        [&_td]:border [&_td]:p-3
                        [&_pre]:my-5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-950 [&_pre]:p-5 [&_pre]:text-sm [&_pre]:leading-6 [&_pre]:text-slate-100
                        [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_code]:text-blue-800
                        [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100
                        [&_img]:my-5 [&_img]:max-w-full [&_img]:rounded-xl"
                      >
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeHighlight]}
                          components={{
                            a: ({ ...props }) => (
                              <a
                                {...props}
                                target="_blank"
                                rel="noopener noreferrer"
                              />
                            ),
                          }}
                        >
                          {markdown}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-amber-50 p-5 text-sm text-amber-900">
                        Le contenu détaillé de cette tâche n'a pas été récupéré.
                        Ses informations disponibles restent conservées.
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

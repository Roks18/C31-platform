import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  ArrowLeft, BookOpen, CheckCircle2, XCircle,
  LoaderCircle, Lightbulb, Send, Clock3
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import "highlight.js/styles/github-dark.css";

type Course = {
  id: string;
  title: string;
  description: string | null;
  difficulty: string | null;
};

type Section = {
  id: string;
  position: number;
  title: string;
  content: string;
};

type Exercise = {
  id: string;
  section_id: string;
  position: number;
  exercise_type: string;
  title: string;
  prompt: string;
  options: string[];
  instructions: string | null;
  expected_output: string | null;
  evaluation_mode: string;
  rubric: unknown[];
  max_score: number | null;
  time_limit_minutes: number | null;
  allow_hints: boolean;
  hints: unknown[];
};

type Result = {
  correct?: boolean;
  explanation?: string;
  submitted?: boolean;
  review_status?: string;
  message?: string;
  rate_limited?: boolean;
};

const activityNames: Record<string, string> = {
  multiple_choice: "QCM",
  short_answer: "Réponse courte",
  output_prediction: "Prédiction de résultat",
  code_reading: "Lecture de code",
  debugging: "Débogage",
  guided_lab: "Atelier guidé",
  terminal_lab: "Travaux pratiques terminal",
  case_study: "Étude de cas",
  project: "Projet",
  assessment: "Évaluation",
};

function asText(value: unknown): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    return String(item.text ?? item.label ?? item.title ?? "");
  }
  return String(value ?? "");
}

export default function LearnCoursePage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<Record<string, Result>>({});
  const [visibleHints, setVisibleHints] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sending, setSending] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!supabase || !courseId) {
        setError("La plateforme ou le cours est indisponible.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      const { data: courseData, error: courseError } = await supabase
        .from("learning_courses")
        .select("id,title,description,difficulty")
        .eq("id", courseId)
        .eq("status", "published")
        .maybeSingle();

      if (courseError || !courseData) {
        if (active) {
          setError("Ce cours est introuvable ou n'est pas publié.");
          setLoading(false);
        }
        return;
      }

      const { data: sectionData, error: sectionError } = await supabase
        .from("learning_sections")
        .select("id,position,title,content")
        .eq("course_id", courseId)
        .order("position");

      if (sectionError) {
        if (active) {
          setError("Impossible de charger les leçons.");
          setLoading(false);
        }
        return;
      }

      const sectionIds = (sectionData ?? []).map((item) => item.id);
      let exerciseData: Exercise[] = [];

      if (sectionIds.length > 0) {
        const { data, error: exerciseError } = await supabase
          .from("learning_exercises")
          .select(
            "id,section_id,position,exercise_type,title,prompt,options,instructions,expected_output,evaluation_mode,rubric,max_score,time_limit_minutes,allow_hints,hints"
          )
          .in("section_id", sectionIds)
          .eq("status", "published")
          .order("position");

        if (exerciseError) {
          if (active) {
            setError("Impossible de charger les activités.");
            setLoading(false);
          }
          return;
        }

        exerciseData = (data ?? []).map((item) => ({
          ...item,
          options: Array.isArray(item.options) ? item.options : [],
          rubric: Array.isArray(item.rubric) ? item.rubric : [],
          hints: Array.isArray(item.hints) ? item.hints : [],
        })) as Exercise[];
      }

      if (active) {
        setCourse(courseData);
        setSections((sectionData ?? []) as Section[]);
        setExercises(exerciseData);
        setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [courseId]);

  async function submitExercise(exercise: Exercise) {
    if (!supabase) return;

    const answer = answers[exercise.id]?.trim();
    if (!answer) {
      setResults((old) => ({
        ...old,
        [exercise.id]: { message: "Écris ta réponse avant de l'envoyer." },
      }));
      return;
    }

    setSending(exercise.id);
    setResults((old) => {
      const next = { ...old };
      delete next[exercise.id];
      return next;
    });

    const action =
      exercise.exercise_type === "multiple_choice" ? "check" : "submit";

    const { data, error: submitError } = await supabase.functions.invoke(
      "check-learning-exercise",
      {
        body: {
          action,
          exercise_id: exercise.id,
          answer,
        },
      }
    );

    setSending(null);

    if (submitError) {
      const status = (submitError as { context?: { status?: number } })
        .context?.status;

      setResults((old) => ({
        ...old,
        [exercise.id]: {
          message:
            status === 429
              ? "Trop de tentatives. Attends un peu avant de réessayer."
              : "Impossible d'envoyer ta réponse. Vérifie ta connexion et réessaie.",
        },
      }));
      return;
    }

    if (data?.error) {
      setResults((old) => ({
        ...old,
        [exercise.id]: { message: data.error },
      }));
      return;
    }

    setResults((old) => ({
      ...old,
      [exercise.id]: data as Result,
    }));
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoaderCircle className="animate-spin" size={30} />
        <span className="ml-3">Chargement du cours...</span>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <p className="text-red-500">{error || "Cours introuvable."}</p>
        <Link to="/apprendre" className="mt-4 inline-flex items-center gap-2">
          <ArrowLeft size={18} /> Retour aux cours
        </Link>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <Link
        to="/apprendre"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={18} /> Retour aux cours
      </Link>

      <header className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-3 flex items-center gap-2 text-sm text-blue-600">
          <BookOpen size={18} /> Parcours d'apprentissage
        </div>
        <h1 className="text-3xl font-bold">{course.title}</h1>
        {course.description && (
          <p className="mt-3 leading-7 text-gray-600 dark:text-gray-300">
            {course.description}
          </p>
        )}
        {course.difficulty && (
          <span className="mt-4 inline-block rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {course.difficulty}
          </span>
        )}
      </header>

      {sections.map((section) => {
        const sectionExercises = exercises.filter(
          (exercise) => exercise.section_id === section.id
        );

        return (
          <section key={section.id} className="space-y-6">
            <div className="border-b border-gray-200 pb-3 dark:border-gray-700">
              <p className="text-sm text-blue-600">
                Leçon {section.position}
              </p>
              <h2 className="mt-1 text-2xl font-bold">{section.title}</h2>
            </div>

            <article className="prose prose-slate max-w-none rounded-xl border border-gray-200 bg-white p-5 dark:prose-invert dark:border-gray-700 dark:bg-gray-900">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
                {section.content}
              </ReactMarkdown>
            </article>

            {sectionExercises.map((exercise) => {
              const isQcm = exercise.exercise_type === "multiple_choice";
              const result = results[exercise.id];
              const hints = exercise.hints.map(asText).filter(Boolean);
              const options = exercise.options.map(asText).filter(Boolean);
              const rubric = exercise.rubric.map(asText).filter(Boolean);

              return (
                <article
                  key={exercise.id}
                  className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
                        {activityNames[exercise.exercise_type] ?? "Activité"}
                      </span>
                      <h3 className="mt-1 text-xl font-bold">{exercise.title}</h3>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                      {exercise.time_limit_minutes && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
                          <Clock3 size={14} />
                          {exercise.time_limit_minutes} min
                        </span>
                      )}
                      {exercise.max_score !== null && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
                          {exercise.max_score} points
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="leading-7">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {exercise.prompt}
                    </ReactMarkdown>
                  </div>

                  {exercise.instructions && (
                    <div className="rounded-lg bg-blue-50 p-4 text-sm leading-6 text-blue-950 dark:bg-blue-950 dark:text-blue-100">
                      <strong>Consignes</strong>
                      <div className="mt-2">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {exercise.instructions}
                        </ReactMarkdown>
                      </div>
                    </div>
                  )}

                  {rubric.length > 0 && (
                    <div className="rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
                      <strong>Critères d'évaluation</strong>
                      <ul className="mt-2 list-disc space-y-1 pl-5">
                        {rubric.map((criterion, index) => (
                          <li key={index}>{criterion}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {isQcm ? (
                    <div className="space-y-3">
                      {options.map((option, index) => (
                        <label
                          key={index}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition ${
                            answers[exercise.id] === option
                              ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
                              : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                          }`}
                        >
                          <input
                            type="radio"
                            name={exercise.id}
                            value={option}
                            checked={answers[exercise.id] === option}
                            disabled={!!result?.correct || result?.correct === false}
                            onChange={() =>
                              setAnswers((old) => ({
                                ...old,
                                [exercise.id]: option,
                              }))
                            }
                            className="mt-1"
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">
                        Ta réponse
                      </label>
                      <textarea
                        value={answers[exercise.id] ?? ""}
                        onChange={(event) =>
                          setAnswers((old) => ({
                            ...old,
                            [exercise.id]: event.target.value,
                          }))
                        }
                        disabled={!!result?.submitted}
                        rows={
                          ["debugging", "code_reading", "terminal_lab", "project"].includes(
                            exercise.exercise_type
                          )
                            ? 12
                            : 6
                        }
                        maxLength={4000}
                        placeholder={
                          ["debugging", "code_reading", "terminal_lab", "project"].includes(
                            exercise.exercise_type
                          )
                            ? "Écris ton code, tes commandes ou ta démarche ici..."
                            : "Rédige ta réponse ici..."
                        }
                        className={`w-full rounded-xl border border-gray-300 bg-white p-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-950 ${
                          ["debugging", "code_reading", "terminal_lab", "project"].includes(
                            exercise.exercise_type
                          )
                            ? "font-mono"
                            : ""
                        }`}
                      />
                      <p className="text-right text-xs text-gray-500">
                        {(answers[exercise.id] ?? "").length}/4000 caractères
                      </p>
                    </div>
                  )}

                  {exercise.allow_hints && hints.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleHints((old) => ({
                            ...old,
                            [exercise.id]: !old[exercise.id],
                          }))
                        }
                        className="inline-flex items-center gap-2 text-sm font-medium text-amber-600"
                      >
                        <Lightbulb size={17} />
                        {visibleHints[exercise.id] ? "Masquer les indices" : "Afficher les indices"}
                      </button>
                      {visibleHints[exercise.id] && (
                        <ul className="mt-3 space-y-2 rounded-lg bg-amber-50 p-4 text-sm dark:bg-amber-950">
                          {hints.map((hint, index) => (
                            <li key={index}>{hint}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => submitExercise(exercise)}
                    disabled={sending === exercise.id || !!result?.submitted || (isQcm && typeof result?.correct === "boolean")}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sending === exercise.id ? (
                      <LoaderCircle className="animate-spin" size={17} />
                    ) : (
                      <Send size={17} />
                    )}
                    {isQcm ? "Vérifier ma réponse" : "Envoyer mon travail"}
                  </button>

                  {result?.correct === true && (
                    <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={18} /> Bonne réponse !
                      </div>
                      {result.explanation && <p className="mt-2">{result.explanation}</p>}
                    </div>
                  )}

                  {result?.correct === false && (
                    <div className="rounded-lg bg-red-50 p-4 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">
                      <div className="flex items-center gap-2 font-semibold">
                        <XCircle size={18} /> Ce n'est pas encore la bonne réponse.
                      </div>
                      {result.explanation && <p className="mt-2">{result.explanation}</p>}
                    </div>
                  )}

                  {result?.submitted && (
                    <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800 dark:bg-green-950 dark:text-green-200">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 size={18} /> Travail envoyé
                      </div>
                      <p className="mt-2">
                        {result.message ?? "Ta réponse a été enregistrée pour évaluation."}
                      </p>
                    </div>
                  )}

                  {result?.message && !result.submitted && (
                    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                      {result.message}
                    </p>
                  )}
                </article>
              );
            })}
          </section>
        );
      })}

      {sections.length === 0 && (
        <p className="rounded-xl border border-gray-200 p-6 text-gray-500">
          Ce cours ne contient pas encore de leçon publiée.
        </p>
      )}
    </main>
  );
}

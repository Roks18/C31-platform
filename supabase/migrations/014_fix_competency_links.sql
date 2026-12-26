BEGIN;

INSERT INTO public.learning_activity_competencies (
  exercise_id,
  competency_id,
  target_level,
  weight,
  is_required
)
SELECT
  e.id,
  (e.metadata->>'competency_id')::uuid,
  2,
  1.0,
  true
FROM public.learning_exercises e
WHERE e.metadata->>'source' = 'migration_013'
  AND e.metadata ? 'competency_id'
  AND NOT EXISTS (
    SELECT 1
    FROM public.learning_activity_competencies lac
    WHERE lac.exercise_id = e.id
      AND lac.competency_id = (e.metadata->>'competency_id')::uuid
  );

COMMIT;

BEGIN;

INSERT INTO public.learning_activity_competencies (
  exercise_id,
  competency_id,
  target_level,
  weight,
  is_required
)
SELECT
  '01300001-0000-4000-8000-000000000007'::uuid,
  id,
  2,
  1.0,
  true
FROM public.learning_competencies
WHERE code = 'GIT-10'
ON CONFLICT DO NOTHING;

COMMIT;

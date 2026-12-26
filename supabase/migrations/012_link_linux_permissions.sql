BEGIN;

INSERT INTO public.learning_activity_competencies
  (exercise_id, competency_id, target_level, weight, is_required)
SELECT
  'c3100001-1000-4000-8000-000000000003'::uuid,
  '45ef52dc-677a-484d-b35d-4fcf561bcc9c'::uuid,
  2,
  1.0,
  true
WHERE NOT EXISTS (
  SELECT 1
  FROM public.learning_activity_competencies
  WHERE exercise_id = 'c3100001-1000-4000-8000-000000000003'::uuid
    AND competency_id = '45ef52dc-677a-484d-b35d-4fcf561bcc9c'::uuid
);

COMMIT;

BEGIN;

-- Supprimer les cinq associations incorrectes
DELETE FROM public.learning_activity_competencies lac
USING (VALUES
  ('01300001-0000-4000-8000-000000000001'::uuid, '7466c29b-88cf-45e1-ac5a-4751d4624c3f'::uuid),
  ('01300001-0000-4000-8000-000000000004'::uuid, '29654eae-f2d9-420f-a2e6-5c786464c45b'::uuid),
  ('01300001-0000-4000-8000-000000000005'::uuid, '781f076c-7daa-4ebe-b802-037e17908efb'::uuid),
  ('01300001-0000-4000-8000-000000000006'::uuid, '192f76af-0a6d-45e0-9d8b-60748c5fa419'::uuid),
  ('01300001-0000-4000-8000-000000000007'::uuid, 'e9cee542-a1f8-4d2d-9555-83964c220e45'::uuid),
  ('01300001-0000-4000-8000-000000000011'::uuid, '1e8a5fca-ad62-47af-a946-7666eedbe464'::uuid)
) AS incorrect(exercise_id, competency_id)
WHERE lac.exercise_id = incorrect.exercise_id
  AND lac.competency_id = incorrect.competency_id;

-- Ajouter les associations correctes
INSERT INTO public.learning_activity_competencies (
  exercise_id, competency_id, target_level, weight, is_required
)
VALUES
  ('01300001-0000-4000-8000-000000000001', '54f02f2c-3070-46c8-a4c5-c1a7e51bc0af', 2, 1.0, true),
  ('01300001-0000-4000-8000-000000000004', '3d46a6b5-3a6c-41fa-aa1c-0652ca6a3906', 2, 1.0, true),
  ('01300001-0000-4000-8000-000000000005', '63ea9aa7-b8d3-4dcc-8b8e-839be22d503b', 2, 1.0, true),
  ('01300001-0000-4000-8000-000000000006', 'b27c0cb2-41b2-4b7f-9680-e992695256c1', 2, 1.0, true),
  ('01300001-0000-4000-8000-000000000011', 'd57d371d-0c01-4314-a60a-690b31754665', 2, 1.0, true)
ON CONFLICT DO NOTHING;

COMMIT;

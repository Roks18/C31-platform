BEGIN;

CREATE OR REPLACE FUNCTION public.update_competency_progress_from_attempt()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    v_exercise_type text;
    v_exercise_title text;
    v_max_score numeric;
    v_ratio numeric;
    v_mapping RECORD;
    v_level smallint;
    v_evidence_id uuid;
BEGIN
    IF NEW.user_id IS NULL THEN
        RETURN NEW;
    END IF;

    SELECT exercise_type, title, max_score
    INTO v_exercise_type, v_exercise_title, v_max_score
    FROM public.learning_exercises
    WHERE id = NEW.exercise_id
      AND status = 'published';

    IF NOT FOUND THEN
        RETURN NEW;
    END IF;

    IF v_exercise_type = 'multiple_choice' THEN
        IF NEW.is_correct IS DISTINCT FROM TRUE THEN
            RETURN NEW;
        END IF;
        v_ratio := NULL;
        v_level := 1;
    ELSE
        IF NEW.review_status IS DISTINCT FROM 'reviewed'
           OR NEW.score IS NULL
           OR v_max_score IS NULL
           OR v_max_score <= 0 THEN
            RETURN NEW;
        END IF;

        v_ratio := LEAST(GREATEST(NEW.score / v_max_score, 0), 1);

        IF v_ratio < 0.60 THEN
            RETURN NEW;
        ELSIF v_ratio < 0.80 THEN
            v_level := 1;
        ELSE
            v_level := 2;
        END IF;
    END IF;

    FOR v_mapping IN
        SELECT competency_id, target_level
        FROM public.learning_activity_competencies
        WHERE exercise_id = NEW.exercise_id
    LOOP
        IF v_exercise_type = 'multiple_choice' THEN
            v_level := 1;
        ELSIF v_ratio >= 0.80 THEN
            v_level := LEAST(GREATEST(v_mapping.target_level, 1), 2);
        ELSE
            v_level := 1;
        END IF;

        INSERT INTO public.learning_competency_evidence (
            user_id,
            competency_id,
            demonstrated_level,
            evidence_type,
            source_exercise_id,
            evidence_description,
            evaluator_feedback
        )
        VALUES (
            NEW.user_id,
            v_mapping.competency_id,
            v_level,
            CASE
                WHEN v_exercise_type = 'multiple_choice'
                    THEN 'multiple_choice'
                ELSE 'practical'
            END,
            NEW.exercise_id,
            CASE
                WHEN v_exercise_type = 'multiple_choice'
                    THEN 'QCM réussi : ' || COALESCE(v_exercise_title, 'Exercice')
                ELSE 'Exercice pratique corrigé : ' || COALESCE(v_exercise_title, 'Exercice')
            END,
            NEW.feedback
        )
        RETURNING id INTO v_evidence_id;

        INSERT INTO public.learning_competency_progress (
            user_id,
            competency_id,
            current_level,
            last_evidence_id,
            updated_at
        )
        VALUES (
            NEW.user_id,
            v_mapping.competency_id,
            v_level,
            v_evidence_id,
            now()
        )
        ON CONFLICT (user_id, competency_id)
        DO UPDATE SET
            current_level = GREATEST(
                learning_competency_progress.current_level,
                EXCLUDED.current_level
            ),
            last_evidence_id = CASE
                WHEN EXCLUDED.current_level >= learning_competency_progress.current_level
                THEN EXCLUDED.last_evidence_id
                ELSE learning_competency_progress.last_evidence_id
            END,
            updated_at = now();
    END LOOP;

    RETURN NEW;
END;
$$;

COMMIT;

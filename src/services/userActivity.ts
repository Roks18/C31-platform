import { supabase } from '../lib/supabase'

export type TargetType =
  | 'project'
  | 'task'
  | 'course'
  | 'section'
  | 'guide'
  | 'library'
  | 'glossary'
  | 'tool'

export type ProgressStatus = 'not_started' | 'in_progress' | 'completed'

async function getCurrentUser() {
  if (!supabase) return null

  const { data, error } = await supabase.auth.getUser()

  if (error || !data.user) return null

  return data.user
}

// FAVORIS

export async function isFavorite(targetType: TargetType, targetId: string) {
  if (!supabase) return false

  const user = await getCurrentUser()
  if (!user) return false

  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .maybeSingle()

  return !error && Boolean(data)
}

export async function toggleFavorite(targetType: TargetType, targetId: string) {
  if (!supabase) return { error: 'Supabase non configuré.' }

  const user = await getCurrentUser()
  if (!user) return { error: 'Connecte-toi pour gérer tes favoris.' }

  const { data, error } = await supabase
    .from('favorites')
    .select('id')
    .eq('user_id', user.id)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .maybeSingle()

  if (error) return { error: error.message }

  if (data) {
    const { error: deleteError } = await supabase
      .from('favorites')
      .delete()
      .eq('id', data.id)

    return { error: deleteError?.message ?? null, favorited: false }
  }

  const { error: insertError } = await supabase
    .from('favorites')
    .insert({
      user_id: user.id,
      target_type: targetType,
      target_id: targetId,
    })

  return { error: insertError?.message ?? null, favorited: !insertError }
}

// PROGRESSION

export async function saveProgress(
  targetType: TargetType,
  targetId: string,
  status: ProgressStatus,
  percentage: number,
) {
  if (!supabase) return { error: 'Supabase non configuré.' }

  const user = await getCurrentUser()
  if (!user) return { error: 'Connecte-toi pour enregistrer ta progression.' }

  const safePercentage = Math.min(100, Math.max(0, Math.round(percentage)))

  const { error } = await supabase
    .from('progress')
    .upsert(
      {
        user_id: user.id,
        target_type: targetType,
        target_id: targetId,
        status,
        percentage: safePercentage,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,target_type,target_id' },
    )

  return { error: error?.message ?? null }
}

export async function getProgress(targetType: TargetType, targetId: string) {
  if (!supabase) return null

  const user = await getCurrentUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('progress')
    .select('status, percentage, updated_at')
    .eq('user_id', user.id)
    .eq('target_type', targetType)
    .eq('target_id', targetId)
    .maybeSingle()

  return error ? null : data
}

// HISTORIQUE

export async function recordVisit(targetType: TargetType, targetId: string) {
  if (!supabase) return { error: 'Supabase non configuré.' }

  const user = await getCurrentUser()
  if (!user) return { error: null }

  const { error } = await supabase
    .from('activity_history')
    .insert({
      user_id: user.id,
      target_type: targetType,
      target_id: targetId,
    })

  return { error: error?.message ?? null }
}

export async function getRecentHistory(limit = 10) {
  if (!supabase) return []

  const user = await getCurrentUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('activity_history')
    .select('target_type, target_id, visited_at')
    .eq('user_id', user.id)
    .order('visited_at', { ascending: false })
    .limit(Math.max(1, Math.min(50, limit)))

  return error ? [] : data
}

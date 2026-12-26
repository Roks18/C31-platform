import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { AuthContext } from './authContextObject'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(() => Boolean(supabase))
  const [loadedRole, setLoadedRole] = useState<{ userId: string; role: string | null } | null>(null)
  const userId = session?.user.id
  const role = loadedRole && loadedRole.userId === userId ? loadedRole.role : null

  useEffect(() => {
    if (!supabase) return

    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (mounted) {
        setSession(currentSession)
        setLoading(false)
      }
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return
      if (!error) setSession(data.session)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!supabase || !userId) return

    let mounted = true

    supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (mounted) setLoadedRole({ userId, role: error ? null : data?.role ?? null })
      })

    return () => {
      mounted = false
    }
  }, [userId])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) return { error: 'Supabase n’est pas configuré.' }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    return { error: error?.message ?? null }
  }, [])

  const signUp = useCallback(async (
    email: string,
    password: string,
    displayName: string,
  ) => {
    if (!supabase) return { error: 'Supabase n’est pas configuré.' }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: displayName,
        },
      },
    })

    return { error: error?.message ?? null }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return { error: 'Supabase n’est pas configuré.' }

    const { error } = await supabase.auth.signOut()
    return { error: error?.message ?? null }
  }, [])

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      session,
      loading,
      role,
      isAdmin: role === 'admin',
      signIn,
      signUp,
      signOut,
    }),
    [session, loading, role, signIn, signUp, signOut],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

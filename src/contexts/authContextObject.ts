import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

type AuthResult = {
  error: string | null
}

type AuthContextType = {
  user: User | null
  session: Session | null
  loading: boolean
  role: string | null
  isAdmin: boolean
  signIn: (email: string, password: string) => Promise<AuthResult>
  signUp: (email: string, password: string, displayName: string) => Promise<AuthResult>
  signOut: () => Promise<AuthResult>
}

export const AuthContext = createContext<AuthContextType | null>(null)

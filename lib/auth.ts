import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export interface AuthError {
  message: string;
  code?: string;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  company?: string;
}

export async function signUp({ email, password, fullName, company }: SignUpData): Promise<{ error: AuthError | null }> {
  const redirectUrl = `${window.location.origin}/`;
  
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrl,
      data: {
        full_name: fullName,
        company: company || ''
      }
    }
  });
  
  if (error) {
    return { error: { message: error.message, code: error.code } };
  }
  
  return { error: null };
}

export async function signIn(email: string, password: string): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  if (error) {
    let message = error.message;
    if (error.message === 'Invalid login credentials') {
      message = 'Invalid email or password. Please check your credentials and try again.';
    }
    return { error: { message, code: error.code } };
  }
  
  return { error: null };
}

export async function signOut(): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { error: { message: error.message } };
  }
  return { error: null };
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getSession(): Promise<Session | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function resetPassword(email: string): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/#/auth?mode=reset`
  });
  
  if (error) {
    return { error: { message: error.message } };
  }
  
  return { error: null };
}
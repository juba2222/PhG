import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import type { User, Session } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  pharmacyId: string | null; // Extracted from user metadata
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pharmacyId, setPharmacyId] = useState<string | null>(null);

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && localStorage.getItem('pharma_demo_session') === 'true') {
        const demoUser = { id: 'demo-u1', email: 'demo@pharmacy.com', user_metadata: { pharmacy_id: 'trial-1' } };
        setSession({ user: demoUser } as any);
        setUser(demoUser as any);
        setPharmacyId('trial-1');
      } else {
        setSession(session);
        setUser(session?.user ?? null);
        setPharmacyId(session?.user?.user_metadata?.pharmacy_id ?? 'trial-1');
      }
      setIsLoading(false);
    }).catch(() => {
      if (localStorage.getItem('pharma_demo_session') === 'true') {
        const demoUser = { id: 'demo-u1', email: 'demo@pharmacy.com', user_metadata: { pharmacy_id: 'trial-1' } };
        setSession({ user: demoUser } as any);
        setUser(demoUser as any);
        setPharmacyId('trial-1');
      } else {
        setPharmacyId('trial-1');
      }
      setIsLoading(false);
    });

    // Handle LocalStorage Demo Session
    const demoUser = { id: 'demo-u1', email: 'demo@pharmacy.com', user_metadata: { pharmacy_id: 'trial-1' } };
    // If we want to simulate a session for testing
    // setSession({ access_token: 'abc', user: demoUser } as any);
    // setUser(demoUser as any);

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setPharmacyId(session?.user?.user_metadata?.pharmacy_id ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    localStorage.removeItem('pharma_demo_session');
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, isLoading, signOut, pharmacyId }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

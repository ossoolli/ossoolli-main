import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, Session } from '@supabase/supabase-js';

// JWT Claims are usually stored in app_metadata or user_metadata in Supabase
interface AuthContextType {
    user: User | null;
    session: Session | null;
    role: string | null;
    loading: boolean;
    signIn: (email: string, pass: string) => Promise<{ error: any }>;
    signOut: () => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getInitialSession = async () => {
            const { data: { session } } = await supabase.auth.getSession();
            setSession(session);
            setUser(session?.user ?? null);
            // In a real Identity phase, role might be in app_metadata. Here we check user_metadata as fallback
            setRole(session?.user?.app_metadata?.role || session?.user?.user_metadata?.role || null);
            setLoading(false);
        };

        getInitialSession();

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setRole(session?.user?.app_metadata?.role || session?.user?.user_metadata?.role || null);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const signIn = async (email: string, pass: string) => {
        return supabase.auth.signInWithPassword({ email, password: pass });
    };

    const signOut = async () => {
        // We clean up localStorage fallback just in case some legacy component relies on it temporarily
        localStorage.removeItem('userRole'); 
        localStorage.removeItem('userName');
        return supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, session, role, loading, signIn, signOut }}>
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

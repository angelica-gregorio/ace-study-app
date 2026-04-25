import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signInWithRedirect } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { doc, getDocFromServer, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  authError: null,
  signIn: async () => {},
  signOut: async () => {},
  clearAuthError: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // Test connection on mount per instructions
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
         if(error instanceof Error && error.message.includes('the client is offline')) {
           console.error("Please check your Firebase configuration.");
         }
      }
    };
    testConnection();

    const ensureUserProfile = async (currentUser: User) => {
      const userRef = doc(db, 'users', currentUser.uid);
      try {
        const userSnap = await getDocFromServer(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            email: currentUser.email,
            createdAt: serverTimestamp()
          });
        }
      } catch (e) {
        console.error('Error creating user profile', e);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser) {
        // Don't block login state on Firestore network/rules issues.
        void ensureUserProfile(currentUser);
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async () => {
    setAuthError(null);
    try {
      const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;
      if (isEmbedded) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const errorCode =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : 'unknown';

      if (errorCode === 'auth/popup-blocked') {
        // Fallback to redirect when the browser blocks popups.
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      const messageByCode: Record<string, string> = {
        'auth/unauthorized-domain': 'This domain is not authorized in Firebase Auth. Add it under Authentication > Settings > Authorized domains.',
        'auth/operation-not-allowed': 'Google sign-in is disabled in Firebase Auth. Enable Google provider in Authentication > Sign-in method.',
        'auth/invalid-api-key': 'Firebase API key is invalid. Check VITE_FIREBASE_API_KEY in your .env.local file.',
        'auth/configuration-not-found': 'Google sign-in provider is not fully configured in Firebase Auth. Enable Google and save a support email.',
        'auth/web-storage-unsupported': 'Browser storage is blocked/unsupported. Try Chrome/Edge normal window (not private mode) and disable strict tracking blockers for localhost.',
        'auth/network-request-failed': 'Network request failed during sign in. Check VPN/adblock/proxy and try again.',
        'auth/popup-closed-by-user': 'Sign-in popup was closed before completion. Please try again.',
      };

      const friendlyMessage = `${messageByCode[errorCode] || 'Sign in failed. Check browser console for details and verify Firebase Auth configuration.'} (code: ${errorCode})`;
      setAuthError(friendlyMessage);
      console.error('Error signing in', error);
    }
  };

  const signOut = async () => {
    try {
      await auth.signOut();
      setAuthError(null);
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, signIn, signOut, clearAuthError: () => setAuthError(null) }}>
      {children}
    </AuthContext.Provider>
  );
};

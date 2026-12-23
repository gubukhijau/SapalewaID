import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/utils';
import type { UserProfile } from '../types';

export const AUTH_REDIRECT_STORAGE_KEY = 'sapalewa_auth_redirect';

function getAuthErrorCode(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err && typeof err.code === 'string') {
    return err.code;
  }
  return '';
}

function isSafeInternalPath(path?: string): path is string {
  return Boolean(path && path.startsWith('/') && !path.startsWith('//'));
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: (redirectTo?: string) => Promise<'popup' | 'redirect'>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string, whatsapp?: string) => Promise<void>;
  sendResetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (patch: { name: string; whatsapp: string; address: string; photoUrl: string }) => Promise<void>;
  getIdToken: () => Promise<string | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  authReady: false,
  isAdmin: false,
  loginWithGoogle: async () => 'popup',
  loginWithEmail: async () => {},
  registerWithEmail: async () => {},
  sendResetPassword: async () => {},
  logout: async () => {},
  updateUserProfile: async () => {},
  getIdToken: async () => null,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const checkAdminAndProfile = useCallback(async (fbUser: User) => {
    const emailLower = (fbUser.email || '').toLowerCase();
    const isBootstrapped = Boolean(fbUser.emailVerified && emailLower === BOOTSTRAPPED_ADMIN_EMAIL);

    let adminFlag = isBootstrapped;
    if (!adminFlag && fbUser.emailVerified) {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', fbUser.uid));
        if (adminSnap.exists()) {
          adminFlag = true;
        }
      } catch {
        adminFlag = false;
      }
    }
    setIsAdmin(adminFlag);

    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        setProfile(snap.data() as UserProfile);
      } else {
        const newProfile: UserProfile = {
          uid: fbUser.uid,
          name: fbUser.displayName || (emailLower ? emailLower.split('@')[0] : 'Pelanggan'),
          email: fbUser.email || '',
          whatsapp: '',
          photoUrl: fbUser.photoURL || '',
          address: '',
          role: adminFlag ? 'ADMIN' : 'CUSTOMER',
          active: true,
        };
        await setDoc(userRef, {
          ...newProfile,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile(newProfile);
      }
    } catch {
      // Safe fallback representation in memory if profile fetch temporarily unavailable
      setProfile({
        uid: fbUser.uid,
        name: fbUser.displayName || 'Pelanggan',
        email: fbUser.email || '',
        whatsapp: '',
        photoUrl: fbUser.photoURL || '',
        address: '',
        role: adminFlag ? 'ADMIN' : 'CUSTOMER',
        active: true,
      });
    }
  }, []);

  useEffect(() => {
    testConnection().catch(() => {});
    getRedirectResult(auth)
      .then(async (result) => {
        if (result?.user) {
          await checkAdminAndProfile(result.user);
        }
      })
      .catch(() => {
        // Ignore stale or unsupported redirect state on boot
      });
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setUser(fbUser);
      if (fbUser) {
        await checkAdminAndProfile(fbUser);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [checkAdminAndProfile]);

  const loginWithGoogle = useCallback(
    async (redirectTo?: string): Promise<'popup' | 'redirect'> => {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        await checkAdminAndProfile(cred.user);
        return 'popup';
      } catch (err) {
        const code = getAuthErrorCode(err);
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          if (isSafeInternalPath(redirectTo)) {
            try {
              sessionStorage.setItem(AUTH_REDIRECT_STORAGE_KEY, redirectTo);
            } catch {
              // Storage unavailable in restricted browsers
            }
          }
          await signInWithRedirect(auth, googleProvider);
          return 'redirect';
        }
        throw err;
      }
    },
    [checkAdminAndProfile],
  );

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await checkAdminAndProfile(cred.user);
  }, [checkAdminAndProfile]);

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string, whatsapp = '') => {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      const userRef = doc(db, 'users', cred.user.uid);
      const docData: UserProfile = {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        photoUrl: '',
        address: '',
        role: 'CUSTOMER',
        active: true,
      };
      await setDoc(userRef, {
        ...docData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile(docData);
      setIsAdmin(false);
    },
    [],
  );

  const sendResetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const updateUserProfile = useCallback(
    async (patch: { name: string; whatsapp: string; address: string; photoUrl: string }) => {
      if (!user) throw new Error('Silakan login terlebih dahulu.');
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        name: patch.name.trim().slice(0, 120),
        whatsapp: patch.whatsapp.trim().slice(0, 32),
        address: patch.address.trim().slice(0, 400),
        photoUrl: patch.photoUrl.trim().slice(0, 500),
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) => (prev ? { ...prev, ...patch } : null));
    },
    [user],
  );

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await checkAdminAndProfile(auth.currentUser);
    }
  }, [checkAdminAndProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendResetPassword,
        logout,
        updateUserProfile,
        getIdToken,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

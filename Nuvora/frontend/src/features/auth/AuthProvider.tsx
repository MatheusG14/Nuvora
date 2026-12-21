import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, hasValidConfig } from '../../lib/firebase';
import type { AuthStatus, SessionUser } from '../../types';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useToast } from '../toast/ToastProvider';
import { isValidEmail } from '../../lib/validators';

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: SessionUser | null;
  status: AuthStatus;
  signInWithGoogle: () => Promise<void>;
  /** Conta local simulada (sandbox) — disponível mesmo sem Firebase. */
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<AuthResult>;
  sendPasswordReset: (email: string) => Promise<AuthResult>;
  updateProfileName: (name: string) => void;
  changePassword: (current: string, next: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  isConfigured: boolean;
  isLocalAccount: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapAuthError(code: string): string {
  switch (code) {
    case 'auth/network-request-failed':
      return 'Falha de conexão. Verifique sua internet e tente novamente.';
    case 'auth/popup-blocked':
      return 'O popup foi bloqueado pelo navegador. Tentando outro método…';
    case 'auth/cancelled-popup-request':
    case 'auth/popup-closed-by-user':
      return ''; // cancelamento silencioso
    case 'auth/account-exists-with-different-credential':
      return 'Já existe uma conta com este e-mail usando outro provedor.';
    case 'auth/unauthorized-domain':
      return 'Este domínio não está autorizado no Firebase. Adicione-o no Console.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
    default:
      return 'Não foi possível entrar. Tente novamente.';
  }
}

/* ---------- Autenticação local simulada (sandbox) ----------
   Contas ficam em localStorage com senha hasheada (SHA-256).
   NÃO usar em produção — substituir por backend/Firebase Auth. */

const USERS_KEY = 'nuvora_users';
const SESSION_KEY = 'nuvora_session';

interface LocalAccount {
  uid: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface LocalSession {
  uid: string;
  name: string;
  email: string;
}

function loadAccounts(): LocalAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as LocalAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: LocalAccount[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

function loadSession(): LocalSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as LocalSession) : null;
  } catch {
    return null;
  }
}

function saveSession(session: LocalSession | null) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

async function hashPassword(password: string): Promise<string> {
  try {
    const data = new TextEncoder().encode(`nuvora-salt:${password}`);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    // fallback simples quando crypto.subtle indisponível (contexto não seguro)
    let h = 5381;
    const s = `nuvora-salt:${password}`;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return `fnv-${h.toString(16)}`;
  }
}

function sessionToUser(session: LocalSession): SessionUser {
  return {
    uid: session.uid,
    displayName: session.name,
    email: session.email,
    photoURL: null,
    providerId: 'local',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [localSession, setLocalSession] = useState<LocalSession | null>(loadSession);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const isMobile = useIsMobile();
  const { showToast } = useToast();
  const isConfigured = hasValidConfig();

  const user: SessionUser | null = firebaseUser ?? (localSession ? sessionToUser(localSession) : null);

  useEffect(() => {
    if (!auth) {
      setStatus(localSession ? 'authenticated' : 'unauthenticated');
      return;
    }

    // Captura resultado de redirect (mobile)
    void getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          showToast(`Bem-vindo(a), ${result.user.displayName ?? 'usuário'}!`);
        }
      })
      .catch((err: unknown) => {
        const code =
          err && typeof err === 'object' && 'code' in err
            ? String((err as { code: string }).code)
            : '';
        const msg = mapAuthError(code);
        if (msg) showToast(msg, 'warning');
      });

    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      setStatus(u || localSession ? 'authenticated' : 'unauthenticated');
    });
    return unsub;
  }, [showToast, localSession]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      showToast(
        'Login com Google indisponível: Firebase não configurado. Use e-mail e senha ou preencha as variáveis VITE_FIREBASE_* no .env.',
        'warning',
      );
      return;
    }

    try {
      if (isMobile) {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        showToast(`Bem-vindo(a), ${result.user.displayName ?? 'usuário'}!`);
      }
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code: string }).code)
          : '';

      if (code === 'auth/popup-blocked' && auth && googleProvider) {
        showToast('Popup bloqueado. Redirecionando…', 'info');
        await signInWithRedirect(auth, googleProvider);
        return;
      }

      const msg = mapAuthError(code);
      if (msg) showToast(msg, 'warning');
    }
  }, [isMobile, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Informe um e-mail válido.' };
      if (!password) return { ok: false, error: 'Informe sua senha.' };

      const account = loadAccounts().find((a) => a.email === cleanEmail);
      if (!account) {
        return { ok: false, error: 'Não encontramos uma conta com este e-mail. Crie sua conta.' };
      }
      const hash = await hashPassword(password);
      if (hash !== account.passwordHash) {
        return { ok: false, error: 'Senha incorreta. Tente novamente.' };
      }
      const session: LocalSession = { uid: account.uid, name: account.name, email: account.email };
      saveSession(session);
      setLocalSession(session);
      setStatus('authenticated');
      showToast(`Bem-vindo(a), ${account.name.split(' ')[0]}!`);
      return { ok: true };
    },
    [showToast],
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();
      if (cleanName.length < 3) return { ok: false, error: 'Informe seu nome completo.' };
      if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Informe um e-mail válido.' };
      if (password.length < 6) return { ok: false, error: 'A senha deve ter pelo menos 6 caracteres.' };

      const accounts = loadAccounts();
      if (accounts.some((a) => a.email === cleanEmail)) {
        return { ok: false, error: 'Já existe uma conta com este e-mail. Faça login.' };
      }
      const account: LocalAccount = {
        uid: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        email: cleanEmail,
        passwordHash: await hashPassword(password),
        createdAt: new Date().toISOString(),
      };
      saveAccounts([...accounts, account]);
      const session: LocalSession = { uid: account.uid, name: account.name, email: account.email };
      saveSession(session);
      setLocalSession(session);
      setStatus('authenticated');
      showToast(`Conta criada! Bem-vindo(a), ${cleanName.split(' ')[0]}!`);
      return { ok: true };
    },
    [showToast],
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) return { ok: false, error: 'Informe um e-mail válido.' };
      const exists = loadAccounts().some((a) => a.email === cleanEmail);
      if (!exists) {
        return { ok: false, error: 'Não encontramos uma conta com este e-mail.' };
      }
      // Simulado: nenhum e-mail real é enviado
      showToast('Link de recuperação simulado. Em produção, um e-mail seria enviado.', 'info');
      return { ok: true };
    },
    [showToast],
  );

  const updateProfileName = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (clean.length < 3 || !localSession) return;
      const updated = { ...localSession, name: clean };
      saveSession(updated);
      setLocalSession(updated);
      const accounts = loadAccounts().map((a) =>
        a.uid === updated.uid ? { ...a, name: clean } : a,
      );
      saveAccounts(accounts);
      showToast('Nome atualizado.', 'success');
    },
    [localSession, showToast],
  );

  const changePassword = useCallback(
    async (current: string, next: string): Promise<AuthResult> => {
      if (!localSession) {
        return { ok: false, error: 'Esta conta usa login externo. A troca de senha não está disponível.' };
      }
      if (next.length < 6) return { ok: false, error: 'A nova senha deve ter pelo menos 6 caracteres.' };
      const accounts = loadAccounts();
      const account = accounts.find((a) => a.uid === localSession.uid);
      if (!account) return { ok: false, error: 'Conta não encontrada.' };
      const currentHash = await hashPassword(current);
      if (currentHash !== account.passwordHash) {
        return { ok: false, error: 'Senha atual incorreta.' };
      }
      const nextHash = await hashPassword(next);
      saveAccounts(
        accounts.map((a) =>
          a.uid === account.uid ? { ...a, passwordHash: nextHash } : a,
        ),
      );
      showToast('Senha alterada com sucesso.', 'success');
      return { ok: true };
    },
    [localSession, showToast],
  );

  const signOut = useCallback(async () => {
    saveSession(null);
    setLocalSession(null);
    if (auth) {
      try {
        await firebaseSignOut(auth);
      } catch {
        // ignore — sessão local já foi encerrada
      }
    }
    setStatus('unauthenticated');
    showToast('Você saiu da conta.', 'info');
  }, [showToast]);

  const value = useMemo(
    () => ({
      user,
      status,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      updateProfileName,
      changePassword,
      signOut,
      isConfigured,
      isLocalAccount: user?.providerId === 'local',
    }),
    [
      user,
      status,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      sendPasswordReset,
      updateProfileName,
      changePassword,
      signOut,
      isConfigured,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}

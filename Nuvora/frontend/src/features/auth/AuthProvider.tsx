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
import type { AuthStatus } from '../../types';
import { useIsMobile } from '../../hooks/useMediaQuery';
import { useToast } from '../toast/ToastProvider';

interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  isConfigured: boolean;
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const isMobile = useIsMobile();
  const { showToast } = useToast();
  const isConfigured = hasValidConfig();

  useEffect(() => {
    if (!auth) {
      setStatus('unauthenticated');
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
      setUser(u);
      setStatus(u ? 'authenticated' : 'unauthenticated');
    });
    return unsub;
  }, [showToast]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth || !googleProvider) {
      showToast(
        'Firebase não configurado. Preencha as variáveis VITE_FIREBASE_* no .env.',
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

  const signOut = useCallback(async () => {
    if (!auth) return;
    try {
      await firebaseSignOut(auth);
      showToast('Você saiu da conta.', 'info');
    } catch {
      showToast('Erro ao sair. Tente novamente.', 'warning');
    }
  }, [showToast]);

  const value = useMemo(
    () => ({ user, status, signInWithGoogle, signOut, isConfigured }),
    [user, status, signInWithGoogle, signOut, isConfigured],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}

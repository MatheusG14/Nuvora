import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { Logo } from '../../components/ui/Logo';
import { Skeleton } from '../../components/ui/Skeleton';

export function LoginPage() {
  const { status, signInWithGoogle, isConfigured } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const redirect = params.get('redirect') || '/minha-conta';

  useEffect(() => {
    if (status === 'authenticated') {
      navigate(redirect, { replace: true });
    }
  }, [status, navigate, redirect]);

  if (status === 'loading') {
    return (
      <main className="login-page">
        <Skeleton height={280} width={360} borderRadius={20} />
      </main>
    );
  }

  return (
    <main id="main-content" className="login-page">
      <div className="login-card">
        <Logo size={48} />
        <h1>Entrar na Nuvora</h1>
        <p className="login-subtitle">
          Acesse sua conta para finalizar compras, ver pedidos e sincronizar
          favoritos.
        </p>

        {!isConfigured && (
          <p className="login-warning" role="alert">
            Firebase não configurado. Preencha as variáveis{' '}
            <code>VITE_FIREBASE_*</code> no arquivo <code>.env</code>.
          </p>
        )}

        <button
          type="button"
          className="btn-google"
          onClick={() => void signInWithGoogle()}
          disabled={!isConfigured || status === 'loading'}
        >
          <GoogleLogo />
          Continuar com Google
        </button>

        <p className="login-terms">
          Ao continuar, você concorda com nossos{' '}
          <Link to="/">Termos de Uso</Link> e{' '}
          <Link to="/">Política de Privacidade</Link>.
        </p>

        <Link to="/" className="login-back">
          ← Voltar à loja
        </Link>
      </div>
    </main>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z"
      />
      <path
        fill="#FBBC05"
        d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957C.348 6.175 0 7.55 0 9s.348 2.825.957 4.039l3.007-2.332z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.961L3.964 7.293C4.672 5.163 6.656 3.58 9 3.58z"
      />
    </svg>
  );
}

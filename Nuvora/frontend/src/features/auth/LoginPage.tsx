import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { Logo } from '../../components/ui/Logo';
import { Skeleton } from '../../components/ui/Skeleton';

type Mode = 'login' | 'signup' | 'reset';

export function LoginPage() {
  const {
    status,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    sendPasswordReset,
    isConfigured,
  } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const redirect = params.get('redirect') || '/minha-conta';

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const switchMode = (m: Mode) => {
    setMode(m);
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);

    if (mode === 'reset') {
      const res = await sendPasswordReset(email);
      setSubmitting(false);
      if (res.ok) {
        setInfo('Se a conta existir, você receberá as instruções de recuperação (simulado).');
        setMode('login');
      } else {
        setError(res.error ?? 'Não foi possível enviar.');
      }
      return;
    }

    const res =
      mode === 'login'
        ? await signInWithEmail(email, password)
        : await signUpWithEmail(name, email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error ?? 'Não foi possível continuar.');
    }
    // sucesso → status muda para authenticated → useEffect redireciona
  };

  return (
    <main id="main-content" className="login-page">
      <div className="login-card">
        <Logo size={48} />
        <h1>{mode === 'signup' ? 'Criar conta' : 'Entrar na Nuvora'}</h1>
        <p className="login-subtitle">
          {mode === 'signup'
            ? 'Cadastre-se para acompanhar pedidos e favoritos.'
            : 'Acesse sua conta para finalizar compras e ver pedidos.'}
        </p>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => switchMode('signup')}
          >
            Criar conta
          </button>
        </div>

        {mode !== 'reset' && (
          <form onSubmit={handleSubmit} noValidate className="auth-form">
            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="auth-name">Nome completo</label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {mode === 'login' && (
              <div className="form-field">
                <label htmlFor="auth-password">Senha</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            )}
            {mode === 'signup' && (
              <div className="form-field">
                <label htmlFor="auth-password">Senha</label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Mínimo de 6 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            {info && (
              <p className="field-hint" role="status">
                {info}
              </p>
            )}

            <button type="submit" className="btn-primary btn-block" disabled={submitting}>
              {submitting
                ? 'Aguarde…'
                : mode === 'login'
                  ? 'Entrar'
                  : 'Criar conta'}
            </button>

            {mode === 'login' && (
              <button
                type="button"
                className="btn-link"
                onClick={() => switchMode('reset')}
              >
                Esqueci minha senha
              </button>
            )}
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleSubmit} noValidate className="auth-form">
            <p className="login-subtitle">
              Informe seu e-mail para receber o link de recuperação (simulado).
            </p>
            <div className="form-field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            {info && (
              <p className="field-hint" role="status">
                {info}
              </p>
            )}
            <button type="submit" className="btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Enviando…' : 'Enviar link de recuperação'}
            </button>
            <button
              type="button"
              className="btn-link"
              onClick={() => switchMode('login')}
            >
              ← Voltar para o login
            </button>
          </form>
        )}

        <div className="auth-divider">
          <span>ou</span>
        </div>

        {!isConfigured && (
          <p className="login-warning" role="note">
            Conta local de demonstração — os dados ficam apenas neste
            navegador. Para produção, configure o Firebase.
          </p>
        )}

        <button
          type="button"
          className="btn-google"
          onClick={() => void signInWithGoogle()}
        >
          <GoogleLogo />
          Continuar com Google
        </button>

        <p className="login-terms">
          Ao continuar, você concorda com nossos{' '}
          <Link to="/termos">Termos de Uso</Link> e{' '}
          <Link to="/privacidade">Política de Privacidade</Link>.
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

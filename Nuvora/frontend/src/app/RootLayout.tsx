import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, NavLink, useLocation, useNavigation } from 'react-router-dom';
import { Logo } from '../components/ui/Logo';
import { BagIcon, UserIcon, HomeIcon, GridIcon, HeartIcon, SearchIcon } from '../components/ui/Icons';
import { CartDrawer } from '../features/cart/CartDrawer';
import { ToastViewport } from '../components/ui/Toast';
import { SplashScreen } from '../components/ui/SplashScreen';
import { useCart } from '../features/cart/CartProvider';
import { useAuth } from '../features/auth/AuthProvider';
import { useFavorites } from '../features/favorites/FavoritesProvider';
import { useIsMobile } from '../hooks/useMediaQuery';

export function RootLayout() {
  const [splash, setSplash] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);
  const { count, openCart } = useCart();
  const { user, status, signOut } = useAuth();
  const { favorites } = useFavorites();
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigation = useNavigation();

  // Scroll to top on route change
  useEffect(() => {
    if (navigation.state === 'idle') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, navigation.state]);

  const onSplashDone = useCallback(() => setSplash(false), []);

  const initials = (user?.displayName ?? 'U')
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <>
      {splash && <SplashScreen onComplete={onSplashDone} />}

      <a href="#main-content" className="skip-link">
        Ir para o conteúdo
      </a>

      <header className="site-header">
        <div className="header-inner">
          <button
            type="button"
            className="btn-hamburger"
            aria-label="Menu"
            aria-expanded={mobileMenu}
            onClick={() => setMobileMenu((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>

          <Link to="/" className="header-logo" aria-label="Nuvora — início">
            <Logo size={36} />
          </Link>

          <nav className={`header-nav ${mobileMenu ? 'open' : ''}`} aria-label="Principal">
            <NavLink to="/" end onClick={() => setMobileMenu(false)}>
              Início
            </NavLink>
            <NavLink to="/produtos" onClick={() => setMobileMenu(false)}>
              Coleção
            </NavLink>
            {status === 'authenticated' ? (
              <>
                <NavLink to="/minha-conta" onClick={() => setMobileMenu(false)}>
                  Minha conta
                </NavLink>
                <button
                  type="button"
                  className="nav-link-btn"
                  onClick={() => {
                    setMobileMenu(false);
                    void signOut();
                  }}
                >
                  Sair
                </button>
              </>
            ) : (
              <NavLink to="/entrar" onClick={() => setMobileMenu(false)}>
                Entrar
              </NavLink>
            )}
          </nav>

          <div className="header-actions">
            <Link to="/produtos" className="btn-icon" aria-label="Buscar">
              <SearchIcon />
            </Link>
            {status === 'authenticated' ? (
              <Link to="/minha-conta" className="btn-icon user-avatar-btn" aria-label="Minha conta">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="" width={28} height={28} className="header-avatar" />
                ) : (
                  <span className="header-avatar-initials">{initials}</span>
                )}
              </Link>
            ) : (
              <Link to="/entrar" className="btn-icon" aria-label="Entrar">
                <UserIcon />
              </Link>
            )}
            <button
              type="button"
              className="btn-icon cart-btn"
              onClick={openCart}
              aria-label={`Sacola com ${count} itens`}
            >
              <BagIcon />
              {count > 0 && <span className="cart-badge">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <div className="page-content">
        <Outlet />
      </div>

      <footer className="site-footer">
        <div className="footer-inner">
          <Logo size={32} />
          <p className="footer-tagline">Tecnologia e lifestyle premium.</p>
          <p className="footer-copy">© {new Date().getFullYear()} Nuvora. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* Bottom tab bar — mobile */}
      {isMobile && (
        <nav className="bottom-tab-bar" aria-label="Navegação inferior">
          <NavLink to="/" end>
            <HomeIcon />
            <span>Início</span>
          </NavLink>
          <NavLink to="/produtos">
            <GridIcon />
            <span>Coleção</span>
          </NavLink>
          <NavLink to="/minha-conta/favoritos">
            <HeartIcon filled={favorites.length > 0} />
            <span>Favoritos</span>
          </NavLink>
          <button type="button" onClick={openCart}>
            <BagIcon />
            <span>Sacola</span>
            {count > 0 && <span className="tab-badge">{count}</span>}
          </button>
          <NavLink to={status === 'authenticated' ? '/minha-conta' : '/entrar'}>
            <UserIcon />
            <span>Conta</span>
          </NavLink>
        </nav>
      )}

      <CartDrawer />
      <ToastViewport />
    </>
  );
}

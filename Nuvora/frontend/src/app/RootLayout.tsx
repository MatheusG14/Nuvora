import { useState, useEffect, useLayoutEffect, useCallback, useRef, type ReactNode } from 'react';
import { Outlet, Link, NavLink, useLocation, useNavigation } from 'react-router-dom';
import { Logo } from '../components/ui/Logo';
import {
  BagIcon,
  UserIcon,
  HomeIcon,
  GridIcon,
  SearchIcon,
  HeartIcon,
  SettingsIcon,
  ChevronRightIcon,
  ArrowLeftIcon,
  StarIcon,
  TagIcon,
  LogoutIcon,
} from '../components/ui/Icons';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { CATEGORIES } from '../data/products';
import { CartDrawer } from '../features/cart/CartDrawer';
import { ToastViewport } from '../components/ui/Toast';
import { SplashScreen } from '../components/ui/SplashScreen';
import { useCart } from '../features/cart/CartProvider';
import { useAuth } from '../features/auth/AuthProvider';

interface SubNavItem {
  label: string;
  to?: string;
  icon?: ReactNode;
  action?: 'signout';
  children?: SubNavItem[];
}

interface MenuLevel {
  title: string;
  items: SubNavItem[];
}

export function RootLayout() {
  const [splash, setSplash] = useState(true);
  const [scrollNavHidden, setScrollNavHidden] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [menu, setMenu] = useState<{ key: string; stack: MenuLevel[] } | null>(null);
  const [fabOpen, setFabOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);
  const { count, openCart } = useCart();
  const { user, status, signOut } = useAuth();
  const location = useLocation();
  const navigation = useNavigation();
  const isCheckout = location.pathname.startsWith('/checkout');
  const isAuthenticated = status === 'authenticated';

  /* A barra não se esconde na rolagem enquanto um submenu estiver aberto
     nem enquanto o usuário a reabriu pelo ícone flutuante (FAB). */
  const navHidden = keyboardOpen || (scrollNavHidden && !fabOpen && !menu);

  // Scroll to top on route change
  useEffect(() => {
    if (navigation.state === 'idle') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, navigation.state]);

  // Esconde a nav ao rolar p/ baixo e reexibe ao rolar p/ cima
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y > lastY && y > 80) setScrollNavHidden(true);
        else if (y < lastY) setScrollNavHidden(false);
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Indicador deslizante do item ativo na barra flutuante */
  useLayoutEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      if (!nav) return;
      const active = nav.querySelector<HTMLElement>('a.active');
      if (active) {
        setIndicator({ x: active.offsetLeft, w: active.offsetWidth });
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [location.pathname, location.search, status, menu]);

  /* Fecha o submenu e o modo FAB ao trocar de rota */
  useEffect(() => {
    setMenu(null);
    setFabOpen(false);
  }, [location.pathname, location.search]);

  /* Fecha com Esc e mantém o foco dentro do painel */
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(null);
    };
    document.addEventListener('keydown', onKey);
    // Foca o primeiro item do nível atual para navegação por teclado
    const first = panelRef.current?.querySelector<HTMLElement>('button, a');
    first?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [menu]);

  // Esconde a nav enquanto o teclado virtual estiver aberto (inputs em foco)
  useEffect(() => {
    const isEditable = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      el.closest('input, textarea, select, [contenteditable="true"]') !== null;

    const onFocusIn = (e: FocusEvent) => {
      if (isEditable(e.target)) setKeyboardOpen(true);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (isEditable(e.target)) setKeyboardOpen(false);
    };

    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, []);

  const onSplashDone = useCallback(() => setSplash(false), []);

  /* ---------- Submenus da barra flutuante ---------- */
  const enc = encodeURIComponent;

  const categoryChildren = (cat: string): SubNavItem[] => [
    { label: 'Ver categoria', to: `/produtos?categoria=${enc(cat)}`, icon: <GridIcon /> },
    {
      label: 'Melhor avaliados',
      to: `/produtos?categoria=${enc(cat)}&ordem=top-rated`,
      icon: <StarIcon />,
    },
    {
      label: 'Menor preço',
      to: `/produtos?categoria=${enc(cat)}&ordem=price-low`,
      icon: <TagIcon />,
    },
  ];

  const categoriasRoot: MenuLevel = {
    title: 'Categorias',
    items: [
      ...CATEGORIES.map((c) => ({
        label: c,
        icon: <CategoryIcon name={c} />,
        children: categoryChildren(c),
      })),
      { label: 'Todas as categorias', to: '/categorias', icon: <GridIcon /> },
    ],
  };

  const contaRoot: MenuLevel = {
    title: 'Conta',
    items: [
      { label: 'Minha conta', to: '/minha-conta', icon: <HomeIcon /> },
      { label: 'Pedidos', to: '/minha-conta/pedidos', icon: <BagIcon /> },
      { label: 'Favoritos', to: '/minha-conta/favoritos', icon: <HeartIcon filled={false} /> },
      { label: 'Configurações', to: '/minha-conta/configuracoes', icon: <SettingsIcon /> },
      { label: 'Sair da conta', action: 'signout', icon: <LogoutIcon /> },
    ],
  };

  const toggleMenu = (key: string, root: MenuLevel) => {
    setMenu((m) => (m?.key === key ? null : { key, stack: [root] }));
  };

  const pushLevel = (item: SubNavItem) => {
    if (!item.children) return;
    setMenu((m) =>
      m ? { ...m, stack: [...m.stack, { title: item.label, items: item.children! }] } : m,
    );
  };

  const goBack = () => {
    setMenu((m) => {
      if (!m) return m;
      if (m.stack.length <= 1) return null;
      return { ...m, stack: m.stack.slice(0, -1) };
    });
  };

  const runItemAction = (action?: SubNavItem['action']) => {
    if (action === 'signout') void signOut();
  };

  const currentLevel = menu ? menu.stack[menu.stack.length - 1] : null;
  const currentPath = location.pathname + location.search;

  /* Ícone do FAB conforme a rota atual */
  const fabIcon = (() => {
    const p = location.pathname;
    if (p === '/') return <HomeIcon />;
    if (p.startsWith('/categorias') || p.startsWith('/produtos')) return <GridIcon />;
    if (p.startsWith('/busca')) return <SearchIcon />;
    if (p.startsWith('/pedido') || p.startsWith('/checkout')) return <BagIcon />;
    if (p.startsWith('/minha-conta') || p.startsWith('/entrar')) return <UserIcon />;
    if (p.startsWith('/admin')) return <SettingsIcon />;
    return <HomeIcon />;
  })();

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
          <Link to="/" className="header-logo" aria-label="Nuvora — início">
            <Logo size={36} />
          </Link>

          <div className="header-actions">
            <Link to="/busca" className="btn-icon" aria-label="Buscar">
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
              {count > 0 && <span key={count} className="cart-badge">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <div className="page-content" key={location.pathname}>
        <Outlet />
      </div>

      <footer className="site-footer">
        <div className="footer-inner">
          <Logo size={32} />
          <p className="footer-tagline">Tecnologia e lifestyle premium.</p>
          <p className="footer-copy">© {new Date().getFullYear()} Nuvora. Todos os direitos reservados.</p>
        </div>
      </footer>

      {/* Navegação flutuante — oculta no checkout */}
      <nav
        ref={navRef}
        className={`bottom-tab-bar ${navHidden || isCheckout ? 'is-hidden' : ''}`}
        aria-label="Navegação principal"
      >
        {indicator && (
          <span
            className="tab-indicator"
            style={{ transform: `translateX(${indicator.x}px)`, width: indicator.w }}
            aria-hidden="true"
          />
        )}
        <NavLink to="/" end>
          <HomeIcon />
          <span>Início</span>
        </NavLink>
        <NavLink
          to="/categorias"
          className={({ isActive }) =>
            [isActive && 'active', menu?.key === 'categorias' && 'menu-open']
              .filter(Boolean)
              .join(' ')
          }
          aria-expanded={menu?.key === 'categorias'}
          aria-haspopup="true"
          onClick={(e) => {
            e.preventDefault();
            toggleMenu('categorias', categoriasRoot);
          }}
        >
          <GridIcon />
          <span>Categorias</span>
        </NavLink>
        <NavLink to="/busca">
          <SearchIcon />
          <span>Busca</span>
        </NavLink>
        <button type="button" onClick={openCart}>
          <BagIcon />
          <span>Carrinho</span>
          {count > 0 && <span key={count} className="tab-badge">{count}</span>}
        </button>
        {isAuthenticated ? (
          <NavLink
            to="/minha-conta"
            className={({ isActive }) =>
              [isActive && 'active', menu?.key === 'conta' && 'menu-open']
                .filter(Boolean)
                .join(' ')
            }
            aria-expanded={menu?.key === 'conta'}
            aria-haspopup="true"
            onClick={(e) => {
              e.preventDefault();
              toggleMenu('conta', contaRoot);
            }}
          >
            <UserIcon />
            <span>Conta</span>
          </NavLink>
        ) : (
          <NavLink to="/entrar" end>
            <UserIcon />
            <span>Conta</span>
          </NavLink>
        )}
      </nav>

      {/* Ícone flutuante: aparece quando a barra se recolhe na rolagem.
          Toque reabre o menu completo. */}
      {scrollNavHidden && !keyboardOpen && !isCheckout && !menu && (
        <button
          type="button"
          className="nav-fab"
          onClick={() => setFabOpen((v) => !v)}
          aria-label={fabOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          aria-expanded={fabOpen}
        >
          {fabIcon}
        </button>
      )}

      {/* Submenu flutuante — mesmo estilo da barra, abre acima dela */}
      {menu && currentLevel && (
        <>
          <div
            className="nav-submenu-backdrop"
            onClick={() => setMenu(null)}
            aria-hidden="true"
          />
          <div
            ref={panelRef}
            className="nav-submenu"
            aria-label={`${currentLevel.title} — submenu`}
          >
            <div className="nav-submenu-header">
              <button
                type="button"
                className="nav-submenu-back"
                onClick={goBack}
                aria-label={menu.stack.length > 1 ? 'Voltar ao nível anterior' : 'Fechar submenu'}
              >
                <ArrowLeftIcon />
              </button>
              <span className="nav-submenu-title">{currentLevel.title}</span>
            </div>
            <ul className="nav-submenu-list" key={currentLevel.title}>
              {currentLevel.items.map((item, i) => (
                <li key={item.label}>
                  {item.children ? (
                    <button
                      type="button"
                      className="nav-submenu-item"
                      style={{ animationDelay: `${i * 30}ms` }}
                      onClick={() => pushLevel(item)}
                    >
                      <span className="nav-submenu-icon">{item.icon}</span>
                      <span className="nav-submenu-label">{item.label}</span>
                      <span className="nav-submenu-chevron" aria-hidden="true">
                        <ChevronRightIcon />
                      </span>
                    </button>
                  ) : item.action ? (
                    <button
                      type="button"
                      className="nav-submenu-item"
                      style={{ animationDelay: `${i * 30}ms` }}
                      onClick={() => {
                        runItemAction(item.action);
                        setMenu(null);
                      }}
                    >
                      <span className="nav-submenu-icon">{item.icon}</span>
                      <span className="nav-submenu-label">{item.label}</span>
                    </button>
                  ) : (
                    <Link
                      to={item.to ?? '/'}
                      className={`nav-submenu-item ${currentPath === item.to ? 'active' : ''}`}
                      style={{ animationDelay: `${i * 30}ms` }}
                      onClick={() => setMenu(null)}
                    >
                      <span className="nav-submenu-icon">{item.icon}</span>
                      <span className="nav-submenu-label">{item.label}</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      <CartDrawer />
      <ToastViewport />
    </>
  );
}

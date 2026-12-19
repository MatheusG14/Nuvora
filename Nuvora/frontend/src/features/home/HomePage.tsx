import { Link, useNavigate } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';
import { ProductCard } from '../catalog/ProductCard';

const CATEGORY_CHIPS = [
  { name: 'Áudio', icon: '🔊' },
  { name: 'Setup', icon: '💻' },
  { name: 'Casa', icon: '🏠' },
  { name: 'Wearables', icon: '⌚' },
] as const;

export function HomePage() {
  const navigate = useNavigate();

  return (
    <main id="main-content">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-kicker">Premium E-commerce 2026</span>
          <h1 className="hero-title">
            O futuro da tecnologia <br />
            <span className="text-accent">na sua mão.</span>
          </h1>
          <p className="hero-subtitle">
            Descubra uma curadoria exclusiva de dispositivos que elevam sua
            rotina. Minimalismo, performance e design sofisticado.
          </p>
          <Link to="/produtos" className="btn-primary">
            Explorar Coleção
          </Link>
        </div>
      </section>

      <section className="block">
        <div className="category-scroll">
          {CATEGORY_CHIPS.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="category-card"
              onClick={() =>
                navigate(`/produtos?categoria=${encodeURIComponent(cat.name)}`)
              }
            >
              <div className="category-icon" aria-hidden="true">
                {cat.icon}
              </div>
              <div>
                <strong>{cat.name}</strong>
                <p className="category-count">
                  {PRODUCTS.filter((p) => p.category === cat.name).length} itens
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="block">
        <div className="section-title-row">
          <div>
            <span className="hero-kicker">Curadoria</span>
            <h2>Destaques da Semana</h2>
          </div>
          <Link to="/produtos" className="text-accent">
            Ver tudo →
          </Link>
        </div>
        <div className="product-carousel-container">
          <div className="product-carousel-row">
            {PRODUCTS.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

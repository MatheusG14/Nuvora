import { Link } from 'react-router-dom';
import { PRODUCTS, CATEGORIES } from '../../data/products';
import { CategoryIcon } from '../../components/ui/CategoryIcon';

export function CategoriesPage() {
  return (
    <main id="main-content" className="categories-page">
      <header className="catalog-header">
        <h1>Categorias</h1>
        <p className="catalog-count">Explore por categoria</p>
      </header>
      <div className="categories-grid">
        {CATEGORIES.map((cat) => {
          const count = PRODUCTS.filter((p) => p.category === cat).length;
          return (
            <Link
              key={cat}
              to={`/produtos?categoria=${encodeURIComponent(cat)}`}
              className="category-tile"
            >
              <span className="category-icon" aria-hidden="true">
                <CategoryIcon name={cat} />
              </span>
              <span className="category-tile-info">
                <strong>{cat}</strong>
                <span className="category-count">
                  {count} {count === 1 ? 'produto' : 'produtos'}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { getProductById, PRODUCTS } from '../../data/products';
import { formatCurrency } from '../../lib/format';
import { useCart } from '../cart/CartProvider';
import { useFavorites } from '../favorites/FavoritesProvider';
import { ProductCard } from '../catalog/ProductCard';
import { HeartIcon } from '../../components/ui/Icons';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const product = getProductById(Number(id));
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

  if (!product) {
    return <Navigate to="/produtos" replace />;
  }

  const fav = isFavorite(product.id);
  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id,
  ).slice(0, 4);

  return (
    <main id="main-content" className="product-detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Início</Link>
        <span aria-hidden="true"> / </span>
        <Link to="/produtos">Coleção</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-detail-grid">
        <div className="product-gallery">
          <img
            src={product.image}
            alt={product.name}
            width={600}
            height={600}
            decoding="async"
          />
          {product.tag && <span className="product-tag">{product.tag}</span>}
        </div>

        <div className="product-detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div className="product-rating">
            <span className="stars">★ {product.rating.toFixed(1)}</span>
            <span className="review-count">
              ({product.reviewCount} avaliações)
            </span>
          </div>

          <div className="product-prices">
            <span className="price-current price-lg">
              {formatCurrency(product.price)}
            </span>
            {product.oldPrice && (
              <span className="price-old">
                {formatCurrency(product.oldPrice)}
              </span>
            )}
          </div>

          <p className="product-description">{product.description}</p>

          <ul className="product-specs">
            {product.specs.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <div className="product-actions">
            <div className="qty-controls qty-lg">
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Diminuir"
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                className="qty-btn"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Aumentar"
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn-primary btn-add-detail"
              disabled={!product.inStock}
              onClick={() => addItem(product, qty)}
            >
              {product.inStock ? 'Adicionar à sacola' : 'Indisponível'}
            </button>

            <button
              type="button"
              className={`btn-icon wishlist-btn-detail ${fav ? 'active' : ''}`}
              onClick={() => toggleFavorite(product.id)}
              aria-label={fav ? 'Remover dos favoritos' : 'Favoritar'}
            >
              <HeartIcon filled={fav} />
            </button>
          </div>
        </div>
      </div>

      {/* Sticky CTA mobile */}
      <div className="product-sticky-cta">
        <span className="price-current">{formatCurrency(product.price)}</span>
        <button
          type="button"
          className="btn-primary"
          disabled={!product.inStock}
          onClick={() => addItem(product, qty)}
        >
          Adicionar à sacola
        </button>
      </div>

      {related.length > 0 && (
        <section className="block related-section">
          <h2>Você também pode gostar</h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

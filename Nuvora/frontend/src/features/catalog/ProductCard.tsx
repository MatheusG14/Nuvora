import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { formatCurrency } from '../../lib/format';
import { HeartIcon, BagIcon } from '../../components/ui/Icons';
import { useCart } from '../cart/CartProvider';
import { useFavorites } from '../favorites/FavoritesProvider';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(product.id);

  return (
    <article className="product-card">
      <button
        type="button"
        className={`wishlist-btn ${fav ? 'active' : ''}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(product.id);
        }}
        aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
      >
        <HeartIcon filled={fav} />
      </button>

      <Link to={`/produto/${product.id}`} className="product-image-wrap">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          width={400}
          height={400}
        />
        {product.tag && <span className="product-tag">{product.tag}</span>}
        {!product.inStock && <span className="product-tag out-of-stock">Esgotado</span>}
      </Link>

      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <Link to={`/produto/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <div className="product-rating" aria-label={`Avaliação ${product.rating} de 5`}>
          <span className="stars">★ {product.rating.toFixed(1)}</span>
          <span className="review-count">({product.reviewCount})</span>
        </div>
        <div className="product-price-row">
          <div className="product-prices">
            <span className="price-current tnum">{formatCurrency(product.price)}</span>
            {product.oldPrice && (
              <span className="price-old tnum">{formatCurrency(product.oldPrice)}</span>
            )}
          </div>
        </div>
        <button
          type="button"
          className="btn-add-cart"
          disabled={!product.inStock}
          onClick={() => addItem(product, 1)}
        >
          <BagIcon />
          {product.inStock ? 'Adicionar à sacola' : 'Esgotado'}
        </button>
      </div>
    </article>
  );
}

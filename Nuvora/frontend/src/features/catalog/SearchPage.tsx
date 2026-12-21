import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { PRODUCTS } from '../../data/products';
import { ProductCard } from './ProductCard';
import { SearchIcon } from '../../components/ui/Icons';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [input, setInput] = useState(q);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term),
    );
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(input.trim() ? { q: input.trim() } : {});
  };

  return (
    <main id="main-content" className="search-page">
      <form className="search-bar" onSubmit={submit} role="search">
        <SearchIcon />
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Buscar produtos…"
          aria-label="Buscar produtos"
          autoFocus
        />
      </form>

      {q.trim() ? (
        <>
          <header className="catalog-header">
            <h1>Resultados para “{q.trim()}”</h1>
            <p className="catalog-count">
              {results.length} {results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
            </p>
          </header>
          {results.length === 0 ? (
            <div className="catalog-empty">
              <p>Nenhum produto encontrado para essa busca.</p>
              <Link to="/produtos" className="btn-primary">
                Ver toda a coleção
              </Link>
            </div>
          ) : (
            <div className="product-grid">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="catalog-empty">
          <p>Digite um termo para buscar na coleção.</p>
        </div>
      )}
    </main>
  );
}

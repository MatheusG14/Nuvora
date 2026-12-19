import { useMemo, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PRODUCTS, CATEGORIES } from '../../data/products';
import { ProductCard } from './ProductCard';
import { FilterIcon, CloseIcon } from '../../components/ui/Icons';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import type { SortOrder } from '../../types';

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useBodyScrollLock(mobileFilterOpen);

  const q = searchParams.get('q') ?? '';
  const categoria = searchParams.get('categoria') ?? '';
  const preco = Number(searchParams.get('preco') ?? '2000');
  const ordem = (searchParams.get('ordem') as SortOrder) || 'newest';

  const selectedCategories = categoria
    ? categoria.split(',').filter(Boolean)
    : [];

  const setParam = useCallback(
    (key: string, value: string | null) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value === null || value === '') next.delete(key);
        else next.set(key, value);
        return next;
      }, { replace: true });
    },
    [setSearchParams],
  );

  const toggleCategory = (cat: string) => {
    const set = new Set(selectedCategories);
    if (set.has(cat)) set.delete(cat);
    else set.add(cat);
    setParam('categoria', Array.from(set).join(',') || null);
  };

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.description.toLowerCase().includes(q.toLowerCase());
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.includes(p.category);
      const matchesPrice = p.price <= preco;
      return matchesSearch && matchesCategory && matchesPrice;
    }).sort((a, b) => {
      if (ordem === 'price-high') return b.price - a.price;
      if (ordem === 'price-low') return a.price - b.price;
      if (ordem === 'top-rated') return b.rating - a.rating;
      return 0;
    });
  }, [q, selectedCategories, preco, ordem]);

  const resetFilters = () => {
    setSearchParams({});
  };

  const filterPanel = (
    <>
      <div className="filter-section">
        <h3 className="filter-title">Buscar</h3>
        <input
          type="search"
          className="filter-input"
          placeholder="O que você procura?"
          value={q}
          onChange={(e) => setParam('q', e.target.value || null)}
          enterKeyHint="search"
        />
      </div>

      <div className="filter-section">
        <h3 className="filter-title">Categoria</h3>
        {CATEGORIES.map((cat) => (
          <label key={cat} className="filter-check">
            <input
              type="checkbox"
              checked={selectedCategories.includes(cat)}
              onChange={() => toggleCategory(cat)}
            />
            <span>{cat}</span>
          </label>
        ))}
      </div>

      <div className="filter-section">
        <h3 className="filter-title">Preço até {preco >= 2000 ? 'R$ 2.000+' : `R$ ${preco}`}</h3>
        <input
          type="range"
          min={200}
          max={2000}
          step={50}
          value={preco}
          onChange={(e) => setParam('preco', e.target.value)}
          className="filter-range"
        />
      </div>

      <div className="filter-section">
        <h3 className="filter-title">Ordenar</h3>
        <select
          className="filter-select"
          value={ordem}
          onChange={(e) => setParam('ordem', e.target.value)}
        >
          <option value="newest">Mais recentes</option>
          <option value="price-low">Menor preço</option>
          <option value="price-high">Maior preço</option>
          <option value="top-rated">Melhor avaliados</option>
        </select>
      </div>

      <button type="button" className="btn-secondary btn-block" onClick={resetFilters}>
        Limpar filtros
      </button>
    </>
  );

  return (
    <main id="main-content" className="catalog-container">
      <div className="mobile-filter-bar">
        <button
          type="button"
          className="btn-mobile-filter"
          onClick={() => setMobileFilterOpen(true)}
        >
          <FilterIcon /> Filtrar e Ordenar ({filtered.length})
        </button>
      </div>

      <aside className={`filter-sidebar ${mobileFilterOpen ? 'mobile-open' : ''}`}>
        <div className="filter-mobile-header">
          <h3>Filtros</h3>
          <button
            type="button"
            className="btn-close-filter"
            onClick={() => setMobileFilterOpen(false)}
            aria-label="Fechar filtros"
          >
            <CloseIcon />
          </button>
        </div>
        {filterPanel}
        {mobileFilterOpen && (
          <button
            type="button"
            className="btn-primary btn-block filter-apply"
            onClick={() => setMobileFilterOpen(false)}
          >
            Ver {filtered.length} resultados
          </button>
        )}
      </aside>

      {mobileFilterOpen && (
        <div
          className="filter-overlay open"
          onClick={() => setMobileFilterOpen(false)}
        />
      )}

      <section className="catalog-grid-wrap">
        <header className="catalog-header">
          <h1>Coleção</h1>
          <p className="catalog-count">{filtered.length} produtos</p>
        </header>
        {filtered.length === 0 ? (
          <div className="catalog-empty">
            <p>Nenhum produto encontrado com esses filtros.</p>
            <button type="button" className="btn-primary" onClick={resetFilters}>
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

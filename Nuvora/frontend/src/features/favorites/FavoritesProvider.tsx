import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { PRODUCTS } from '../../data/products';
import { useToast } from '../toast/ToastProvider';

interface FavoritesContextValue {
  favorites: number[];
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
  setFavorites: (ids: number[]) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

const STORAGE_KEY = 'nuvora_favs';

function loadFavs(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavoritesState] = useState<number[]>(loadFavs);
  const { showToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const setFavorites = useCallback((ids: number[]) => {
    setFavoritesState(ids);
  }, []);

  const isFavorite = useCallback(
    (id: number) => favorites.includes(id),
    [favorites],
  );

  const toggleFavorite = useCallback(
    (id: number) => {
      const product = PRODUCTS.find((p) => p.id === id);
      setFavoritesState((prev) => {
        if (prev.includes(id)) {
          if (product) showToast(`${product.name} removido dos favoritos.`, 'info');
          return prev.filter((f) => f !== id);
        }
        if (product) showToast(`${product.name} adicionado aos favoritos!`);
        return [...prev, id];
      });
    },
    [showToast],
  );

  const value = useMemo(
    () => ({ favorites, isFavorite, toggleFavorite, setFavorites }),
    [favorites, isFavorite, toggleFavorite, setFavorites],
  );

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  );
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites deve ser usado dentro de FavoritesProvider');
  return ctx;
}

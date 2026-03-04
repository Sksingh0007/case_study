import { useState, useEffect } from "react";
import { getFavorites } from "../../api/favoriteApi";
import ProductCard from "../../components/product/ProductCard";
import Spinner from "../../components/common/Spinner";
import Footer from "../../components/layout/Footer";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFavorites = () => {
    setLoading(true);
    getFavorites()
      .then((r) => setFavorites(r.data))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFavorites();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">Favourites</h1>
          <p className="text-sm text-stone-500 mt-1">
            Products you've saved for later
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-stone-100">
            <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-red-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-stone-700">
              No favourites yet
            </h3>
            <p className="text-stone-400 text-sm mt-1">
              Heart a product to save it here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {favorites.map((fav) => (
              <ProductCard
                key={fav.id}
                product={fav.product}
                isFavorited={true}
                onFavoriteChange={fetchFavorites}
              />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

import ProductCard from "./ProductCard";
import Spinner from "../common/Spinner";

export default function ProductGrid({
  products,
  loading,
  favorites = [],
  onFavoriteChange,
}) {
  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center">
          <svg
            className="w-8 h-8 text-slate-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-stone-600 font-semibold">No products found</p>
          <p className="text-stone-400 text-sm mt-1">
            Try adjusting your search or filter
          </p>
        </div>
      </div>
    );
  }

  const favIds = new Set(favorites.map((f) => f.product_id));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          isFavorited={favIds.has(product.id)}
          onFavoriteChange={onFavoriteChange}
        />
      ))}
    </div>
  );
}

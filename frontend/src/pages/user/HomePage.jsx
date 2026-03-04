import { useState, useEffect, useCallback } from "react";
import { getProducts, getCategories } from "../../api/productApi";
import { getFavorites } from "../../api/favoriteApi";
import ProductGrid from "../../components/product/ProductGrid";
import ProductFilter from "../../components/product/ProductFilter";
import ProductSearch from "../../components/product/ProductSearch";
import Footer from "../../components/layout/Footer";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCategory) params.category_id = selectedCategory;
      if (search.trim()) params.search = search.trim();
      const res = await getProducts(params);
      setProducts(res.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  const fetchFavorites = async () => {
    try {
      const res = await getFavorites();
      setFavorites(res.data);
    } catch {
      setFavorites([]);
    }
  };

  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data))
      .catch(() => {});
    fetchFavorites();
  }, []);

  useEffect(() => {
    const t = setTimeout(fetchProducts, 300);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">All Products</h1>
          <p className="text-sm text-stone-400 mt-1">
            Discover products from all our brands
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mb-6">
          <ProductSearch onSearch={setSearch} />
          {!loading && (
            <span className="text-sm text-stone-400 shrink-0">
              {products.length} result{products.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {categories.length > 0 && (
          <div className="mb-6">
            <ProductFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </div>
        )}

        <ProductGrid
          products={products}
          loading={loading}
          favorites={favorites}
          onFavoriteChange={fetchFavorites}
        />
      </main>
      <Footer />
    </div>
  );
}

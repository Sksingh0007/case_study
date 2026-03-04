export default function ProductFilter({
  categories,
  selectedCategory,
  onCategoryChange,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => onCategoryChange(null)}
        className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-150 ${
          !selectedCategory
            ? "bg-amber-400 text-stone-900 shadow-sm"
            : "bg-white border border-stone-200 text-stone-500 hover:border-amber-300 hover:text-stone-900"
        }`}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() =>
            onCategoryChange(cat.id === selectedCategory ? null : cat.id)
          }
          className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-150 ${
            selectedCategory === cat.id
              ? "bg-amber-400 text-stone-900 shadow-sm"
              : "bg-white border border-stone-200 text-stone-500 hover:border-amber-300 hover:text-stone-900"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}

export default function Input({
  label,
  error,
  className = "",
  containerClass = "",
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${containerClass}`}>
      {label && (
        <label className="text-sm font-semibold text-gray-700">{label}</label>
      )}
      <input
        className={`
          w-full px-3 py-2.5 rounded-amazon border text-sm text-gray-900 placeholder-gray-400
          bg-white transition-all duration-150
          focus:outline-none focus:ring-2 focus:ring-amazon-500 focus:border-amazon-500
          disabled:bg-gray-50 disabled:cursor-not-allowed
          ${error ? "border-red-400 focus:ring-red-300" : "border-gray-300"}
          ${className}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}

export default function Toast({ message, type = "success", onClose }) {
  const styles = {
    success: "bg-emerald-50 text-emerald-800 border-emerald-200",
    error: "bg-red-50 text-red-800 border-red-200",
    info: "bg-blue-50 text-blue-800 border-blue-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
  };

  const icons = {
    success: "✓",
    error: "✕",
    info: "ℹ",
    warning: "⚠",
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium min-w-64 cursor-pointer ${styles[type]}`}
      onClick={onClose}
    >
      <span className="text-base leading-none">{icons[type]}</span>
      <span className="flex-1">{message}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
        className="opacity-50 hover:opacity-100 transition-opacity ml-2 text-xs"
      >
        ✕
      </button>
    </div>
  );
}

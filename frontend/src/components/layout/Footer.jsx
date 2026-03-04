export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-300 bg-[#232f3e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2">
        <span className="text-sm font-bold text-white">
          <span className="text-[#ff9900]">Prime</span>Market
        </span>
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} PrimeMarket. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

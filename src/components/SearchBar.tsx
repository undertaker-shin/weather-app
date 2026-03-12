import { Search } from "lucide-react";

export function SearchBar({
  value,
  onChange,
  onSubmit,
  loading,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-glass-border bg-glass-bg/70 shadow-glass backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="grid size-9 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
          <Search className="size-4 text-sky-200" />
        </div>

        <div className="flex-1">
          <label className="sr-only" htmlFor="city">
            Tìm thành phố
          </label>
          <input
            id="city"
            placeholder="Tìm thành phố… (VD: Hà Nội, Tokyo)"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-300/70 focus:outline-none"
            autoComplete="off"
            inputMode="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSubmit();
            }}
          />
        </div>

        <button
          type="button"
          className="rounded-xl bg-sky-400/15 px-3 py-2 text-sm font-medium text-sky-100 ring-1 ring-sky-300/20 transition hover:bg-sky-400/20 hover:ring-sky-200/30"
          onClick={onSubmit}
          disabled={loading}
        >
          {loading ? "Đang tải…" : "Tìm"}
        </button>
      </div>
    </div>
  );
}


import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cartStore";

export function Header() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialQ = params.get("q") ?? "";
  const [q, setQ] = useState(initialQ);
  const totalItems = useCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0)
  );

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    const value = q.trim();
    navigate(`/search?q=${encodeURIComponent(value)}&page=1`);
  }

  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-4">
        <div className="font-bold text-lg">Marques Pratas</div>

        <form onSubmit={onSearch} className="flex-1 flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar produtos..."
            className="w-full rounded-md border px-3 py-2"
          />
          <Button type="submit">Buscar</Button>
        </form>

        <Button onClick={() => navigate("/cart")}>
          Carrinho{totalItems > 0 ? ` (${totalItems})` : ""}
        </Button>
      </div>
    </header>
  );
}

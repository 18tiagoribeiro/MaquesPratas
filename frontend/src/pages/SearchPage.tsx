import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { fetchCategories, fetchProducts } from "@/services/api";

const SORT_LABELS: Record<string, string> = {
    price_asc: "Menor preço",
    price_desc: "Maior preço",
    name_asc: "A - Z",
    name_desc: "Z - A",
};

type PaginationItem = number | "ellipsis";

function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
    const visiblePages = [1, currentPage - 1, currentPage, currentPage + 1, totalPages]
        .filter((page) => page >= 1 && page <= totalPages)
        .filter((page, index, pages) => pages.indexOf(page) === index)
        .sort((a, b) => a - b);

    const items: PaginationItem[] = [];

    visiblePages.forEach((page, index) => {
        const previousPage = visiblePages[index - 1];

        if (previousPage && page - previousPage === 2) {
            items.push(previousPage + 1);
        } else if (previousPage && page - previousPage > 2) {
            items.push("ellipsis");
        }

        items.push(page);
    });

    return items;
}

export default function SearchPage() {
    const [params, setParams] = useSearchParams();

    const q = params.get("q") ?? "";
    const page = Number(params.get("page") ?? "1");
    const sort = params.get("sort") ?? "relevance";
    const minFilter = params.get("min") ?? "";
    const maxFilter = params.get("max") ?? "";

    const [minPrice, setMinPrice] = useState(minFilter);
    const [maxPrice, setMaxPrice] = useState(maxFilter);

    const productsQuery = useQuery({
        queryKey: ["products"],
        queryFn: fetchProducts,
    });
    const categoriesQuery = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    const pageSize = 12;

    // 1) filtra
    const filtered = useMemo(() => {
        const min = minFilter ? Number(minFilter) : null;
        const max = maxFilter ? Number(maxFilter) : null;

        return (productsQuery.data ?? []).filter((p) => {
            const matchesQ = q ? p.name.toLowerCase().includes(q.toLowerCase()) : true;
            const matchesMin = min !== null ? p.price >= min : true;
            const matchesMax = max !== null ? p.price <= max : true;
            return matchesQ && matchesMin && matchesMax;
        });
    }, [productsQuery.data, q, minFilter, maxFilter]);

    // 2) ordena
    const filteredSorted = useMemo(() => {
        const list = [...filtered];

        switch (sort) {
            case "price_asc":
                list.sort((a, b) => a.price - b.price);
                break;
            case "price_desc":
                list.sort((a, b) => b.price - a.price);
                break;
            case "name_asc":
                list.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "name_desc":
                list.sort((a, b) => b.name.localeCompare(a.name));
                break;
            default:
                // relevance: mantém a ordem original
                break;
        }

        return list;
    }, [filtered, sort]);

    // 3) pagina
    const totalPages = Math.max(1, Math.ceil(filteredSorted.length / pageSize));
    const currentPage = Math.min(Math.max(1, page), totalPages);
    const paginationItems = getPaginationItems(currentPage, totalPages);

    const items = filteredSorted.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    function applyFilters() {
        setParams((prev) => {
            if (minPrice) prev.set("min", minPrice);
            else prev.delete("min");

            if (maxPrice) prev.set("max", maxPrice);
            else prev.delete("max");

            prev.set("page", "1");
            return prev;
        });
    }

    function goToPage(p: number) {
        setParams((prev) => {
            prev.set("page", String(p));
            return prev;
        });
    }

    function setSort(value: string) {
        setParams((prev) => {
            prev.set("sort", value);
            prev.set("page", "1");
            return prev;
        });
    }

    function clearParam(key: "q" | "min" | "max" | "sort") {
        setParams((prev) => {
            prev.delete(key);
            prev.set("page", "1");
            return prev;
        });

        if (key === "min") {
            setMinPrice("");
        }

        if (key === "max") {
            setMaxPrice("");
        }
    }

    function clearAll() {
        setParams((prev) => {
            prev.delete("q");
            prev.delete("min");
            prev.delete("max");
            prev.delete("sort");
            prev.set("page", "1");
            return prev;
        });
        setMinPrice("");
        setMaxPrice("");
    }


    return (
        <div className="min-h-screen bg-white">
            <Header />

            <div className="mx-auto max-w-6xl p-6">
                <h1 className="text-2xl font-bold">Busca {q ? `por "${q}"` : ""}</h1>

                <div className="mt-3 flex flex-wrap items-center gap-2">
  {q && (
    <button
      onClick={() => clearParam("q")}
      className="rounded-full border px-3 py-1 text-sm hover:bg-gray-50"
      title="Remover busca"
    >
      Busca: "{q}" ✕
    </button>
  )}

  {params.get("min") && (
    <button
      onClick={() => clearParam("min")}
      className="rounded-full border px-3 py-1 text-sm hover:bg-gray-50"
      title="Remover preço mínimo"
    >
      Min: R$ {params.get("min")} ✕
    </button>
  )}

  {params.get("max") && (
    <button
      onClick={() => clearParam("max")}
      className="rounded-full border px-3 py-1 text-sm hover:bg-gray-50"
      title="Remover preço máximo"
    >
      Max: R$ {params.get("max")} ✕
    </button>
  )}

  {sort !== "relevance" && (
    <button
      onClick={() => clearParam("sort")}
      className="rounded-full border px-3 py-1 text-sm hover:bg-gray-50"
      title="Voltar para relevância"
    >
      Ordem: {SORT_LABELS[sort] ?? sort} ✕
    </button>
  )}

  {(q || params.get("min") || params.get("max") || sort !== "relevance") && (
    <button
      onClick={clearAll}
      className="rounded-full border px-3 py-1 text-sm font-medium hover:bg-gray-50"
    >
      Limpar tudo
    </button>
  )}
</div>


                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
                    {/* filtros */}
                    <aside className="md:col-span-1">
                        <div className="rounded-lg border p-4">
                            <p className="font-semibold">Filtrar</p>

                            <div className="mt-4 space-y-3">
                                <div>
                                    <label className="text-sm">Preço mínimo</label>
                                    <input
                                        value={minPrice}
                                        onChange={(e) => setMinPrice(e.target.value)}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        placeholder="ex: 20"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm">Preço máximo</label>
                                    <input
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                        className="mt-1 w-full rounded-md border px-3 py-2"
                                        placeholder="ex: 100"
                                    />
                                </div>

                                <Button className="w-full" onClick={applyFilters}>
                                    Aplicar
                                </Button>
                            </div>
                        </div>

                        <div className="mt-4 rounded-lg border p-4">
                            <p className="font-semibold">Categorias</p>

                            {categoriesQuery.isLoading && (
                                <p className="mt-3 text-sm text-gray-500">
                                    Carregando categorias...
                                </p>
                            )}

                            {categoriesQuery.isError && (
                                <div className="mt-3">
                                    <p className="text-sm text-red-600">
                                        Não foi possível carregar as categorias.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => void categoriesQuery.refetch()}
                                        className="mt-2 text-sm font-medium underline"
                                    >
                                        Tentar novamente
                                    </button>
                                </div>
                            )}

                            {categoriesQuery.data?.length === 0 && (
                                <p className="mt-3 text-sm text-gray-500">
                                    Nenhuma categoria cadastrada.
                                </p>
                            )}

                            {categoriesQuery.data && categoriesQuery.data.length > 0 && (
                                <ul className="mt-3 space-y-2 text-sm text-gray-700">
                                    {categoriesQuery.data.map((category) => (
                                        <li key={category.id}>{category.name}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>

                    {/* resultados */}
                    <main className="md:col-span-3">
                        <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-gray-600">
                                {productsQuery.isLoading
                                    ? "Carregando produtos..."
                                    : `${filteredSorted.length} produtos encontrados`}
                            </p>

                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Ordenar:</span>
                                <select
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className="rounded-md border px-3 py-2 text-sm"
                                >
                                    <option value="relevance">Relevância</option>
                                    <option value="price_asc">Menor preço</option>
                                    <option value="price_desc">Maior preço</option>
                                    <option value="name_asc">A - Z</option>
                                    <option value="name_desc">Z - A</option>
                                </select>
                            </div>
                        </div>

                        {productsQuery.isLoading && (
                            <div className="mt-4 rounded-lg border border-dashed px-6 py-16 text-center text-gray-500">
                                Carregando produtos...
                            </div>
                        )}

                        {productsQuery.isError && (
                            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-6 py-12 text-center">
                                <p className="font-medium text-red-700">
                                    Não foi possível carregar os produtos.
                                </p>
                                <p className="mt-1 text-sm text-red-600">
                                    Verifique se a API está disponível e tente novamente.
                                </p>
                                <Button
                                    type="button"
                                    onClick={() => void productsQuery.refetch()}
                                    className="mt-4"
                                >
                                    Tentar novamente
                                </Button>
                            </div>
                        )}

                        {productsQuery.isSuccess && items.length === 0 && (
                            <div className="mt-4 rounded-lg border border-dashed px-6 py-16 text-center">
                                <p className="font-medium text-gray-800">
                                    Nenhum produto encontrado
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    Tente remover ou alterar os filtros da busca.
                                </p>
                            </div>
                        )}

                        {productsQuery.isSuccess && items.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                                {items.map((product) => (
                                    <ProductCard key={product.id} product={product} />
                                ))}
                            </div>
                        )}

                        {productsQuery.isSuccess && filteredSorted.length > 0 && totalPages > 1 && (
                        <nav
                            className="mt-8 flex flex-wrap items-center justify-center gap-2"
                            aria-label="Paginação dos produtos"
                        >
                            <Button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Anterior
                            </Button>

                            {paginationItems.map((item, index) =>
                                item === "ellipsis" ? (
                                    <span
                                        key={`ellipsis-${index}`}
                                        className="flex h-9 min-w-9 items-center justify-center text-gray-500"
                                        aria-hidden="true"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <Button
                                        key={item}
                                        onClick={() => goToPage(item)}
                                        aria-label={`Ir para a página ${item}`}
                                        aria-current={item === currentPage ? "page" : undefined}
                                        className={
                                            item === currentPage
                                                ? "h-9 min-w-9 px-3 hover:opacity-100"
                                                : "h-9 min-w-9 border bg-white px-3 text-gray-700 hover:bg-gray-100 hover:opacity-100"
                                        }
                                    >
                                        {item}
                                    </Button>
                                )
                            )}

                            <Button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Próxima
                            </Button>
                        </nav>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

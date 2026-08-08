import type { Product } from "@/types/product";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cartStore";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

export function ProductCard({ product }: { product: Product }) {
    const installmentPrice = product.price / 3;
    const addProduct = useCartStore((state) => state.addProduct);

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg">
            <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 to-gray-200 text-gray-500">
                {product.imageUrl ? (
                    <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                        <svg
                            viewBox="0 0 64 64"
                            aria-hidden="true"
                            className="h-12 w-12 sm:h-16 sm:w-16"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path d="M18 23 25 13h14l7 10-14 27L18 23Z" />
                            <path d="m18 23 14 8 14-8M25 13l7 18 7-18" />
                        </svg>
                        <span className="text-xs font-medium sm:text-sm">Foto em breve</span>
                    </div>
                )}

                {!product.inStock && (
                    <span className="absolute left-2 top-2 rounded-full bg-gray-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white sm:left-3 sm:top-3 sm:px-2.5 sm:text-xs">
                        Esgotado
                    </span>
                )}

                {product.freeShipping && product.inStock && (
                    <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-1 text-[10px] font-semibold text-white sm:left-3 sm:top-3 sm:px-2.5 sm:text-xs">
                        Frete grátis
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h2 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 text-gray-800 sm:text-base">
                    {product.name}
                </h2>
                <p className="mt-3 text-lg font-bold text-gray-950 sm:text-xl">
                    {priceFormatter.format(product.price)}
                </p>
                <p className="mt-1 text-xs text-gray-600 sm:text-sm">
                    3x de {priceFormatter.format(installmentPrice)} sem juros
                </p>

                <Button
                    type="button"
                    className="mt-4 w-full px-2 text-xs disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
                    onClick={() => addProduct(product)}
                    disabled={!product.inStock}
                >
                    {product.inStock ? "Adicionar ao carrinho" : "Produto esgotado"}
                </Button>
            </div>
        </article>
    );
}

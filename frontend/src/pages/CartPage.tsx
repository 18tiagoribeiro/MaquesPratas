import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cartStore";

const priceFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(
    /\D/g,
    ""
);

export default function CartPage() {
    const items = useCartStore((state) => state.items);
    const removeProduct = useCartStore((state) => state.removeProduct);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const clearCart = useCartStore((state) => state.clearCart);

    const total = items.reduce(
        (sum, item) => sum + item.product.price * item.quantity,
        0
    );

    const productLines = items
        .map((item) => `- ${item.product.name} (${item.quantity}x)`)
        .join("\n");

    const message = `Olá!\n\nGostaria de comprar:\n\n${productLines}\n\nTotal: ${priceFormatter.format(total)}`;
    const whatsappUrl = whatsappNumber
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
        : null;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <h1 className="text-2xl font-bold text-gray-950">Meu carrinho</h1>

                    {items.length > 0 && (
                        <button
                            type="button"
                            onClick={clearCart}
                            className="text-sm font-medium text-gray-600 transition-colors hover:text-red-600"
                        >
                            Limpar carrinho
                        </button>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
                        <p className="text-lg font-semibold text-gray-900">
                            Seu carrinho está vazio
                        </p>
                        <p className="mt-2 text-sm text-gray-600">
                            Encontre uma joia especial para adicionar ao carrinho.
                        </p>
                        <Link
                            to="/search?q=brinco&page=1"
                            className="mt-6 inline-flex rounded-md bg-black px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90"
                        >
                            Continuar comprando
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                        <section className="space-y-4" aria-label="Produtos no carrinho">
                            {items.map(({ product, quantity }) => {
                                const subtotal = product.price * quantity;

                                return (
                                    <article
                                        key={product.id}
                                        className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:gap-5"
                                    >
                                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-gray-50 to-gray-200 text-xs text-gray-400 sm:h-24 sm:w-24">
                                            {product.imageUrl ? (
                                                <img
                                                    src={product.imageUrl}
                                                    alt={product.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                "Sem foto"
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-col justify-between gap-2 sm:flex-row">
                                                <div>
                                                    <h2 className="font-semibold text-gray-900">
                                                        {product.name}
                                                    </h2>
                                                    <p className="mt-1 text-sm text-gray-600">
                                                        {priceFormatter.format(product.price)} cada
                                                    </p>
                                                </div>
                                                <p className="font-bold text-gray-950">
                                                    {priceFormatter.format(subtotal)}
                                                </p>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                                <div
                                                    className="inline-flex items-center rounded-md border"
                                                    aria-label={`Quantidade de ${product.name}`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(product.id, quantity - 1)
                                                        }
                                                        className="h-9 w-9 text-lg text-gray-700 hover:bg-gray-100"
                                                        aria-label="Diminuir quantidade"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="min-w-9 text-center text-sm font-medium">
                                                        {quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateQuantity(product.id, quantity + 1)
                                                        }
                                                        className="h-9 w-9 text-lg text-gray-700 hover:bg-gray-100"
                                                        aria-label="Aumentar quantidade"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeProduct(product.id)}
                                                    className="text-sm font-medium text-red-600 hover:text-red-700"
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </section>

                        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5 lg:sticky lg:top-6">
                            <h2 className="text-lg font-semibold text-gray-950">
                                Resumo do pedido
                            </h2>
                            <div className="mt-5 flex items-center justify-between border-t pt-5 text-sm text-gray-600">
                                <span>Subtotal</span>
                                <span>{priceFormatter.format(total)}</span>
                            </div>
                            <div className="mt-4 flex items-center justify-between border-t pt-4">
                                <span className="font-medium text-gray-700">Total</span>
                                <span className="text-xl font-bold text-gray-950">
                                    {priceFormatter.format(total)}
                                </span>
                            </div>

                            {whatsappUrl ? (
                                <a
                                    href={whatsappUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                                >
                                    Finalizar no WhatsApp
                                </a>
                            ) : (
                                <Button
                                    type="button"
                                    disabled
                                    className="mt-5 w-full py-3 disabled:cursor-not-allowed disabled:opacity-50"
                                    title="Configure VITE_WHATSAPP_NUMBER"
                                >
                                    Finalizar no WhatsApp
                                </Button>
                            )}

                            {!whatsappUrl && (
                                <p className="mt-2 text-xs text-amber-700">
                                    Configure o número da loja para habilitar o WhatsApp.
                                </p>
                            )}
                        </aside>
                    </div>
                )}
            </main>
        </div>
    );
}

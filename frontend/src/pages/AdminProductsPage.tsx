import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
    createProduct,
    deleteProduct,
    fetchCategories,
    fetchProducts,
    updateProduct,
    type ProductInput,
    type ProductResponse,
} from "@/services/api";

type ProductForm = {
    name: string;
    description: string;
    price: string;
    inStock: boolean;
    categoryId: string;
};

function createEmptyForm(): ProductForm {
    return {
        name: "",
        description: "",
        price: "",
        inStock: true,
        categoryId: "",
    };
}

const priceFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

export default function AdminProductsPage() {
    const queryClient = useQueryClient();
    const [form, setForm] = useState<ProductForm>(createEmptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);

    const productsQuery = useQuery({ queryKey: ["products"], queryFn: fetchProducts });
    const categoriesQuery = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    const saveMutation = useMutation({
        mutationFn: ({ id, product }: { id: number | null; product: ProductInput }) =>
            id === null ? createProduct(product) : updateProduct(id, product),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
            resetForm();
        },
    });

    const deleteMutation = useMutation({
        mutationFn: deleteProduct,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });

    function resetForm() {
        setForm(createEmptyForm());
        setEditingId(null);
        saveMutation.reset();
    }

    function editProduct(product: ProductResponse) {
        setEditingId(product.id);
        setForm({
            name: product.name,
            description: product.description ?? "",
            price: String(product.price),
            inStock: product.inStock,
            categoryId: String(product.category.id),
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function submitProduct(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        saveMutation.mutate({
            id: editingId,
            product: {
                name: form.name.trim(),
                description: form.description.trim() || null,
                price: Number(form.price),
                inStock: form.inStock,
                categoryId: Number(form.categoryId),
            },
        });
    }

    function confirmDelete(product: ProductResponse) {
        if (window.confirm(`Remover o produto “${product.name}”?`)) {
            deleteMutation.mutate(product.id);
        }
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-6xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link to="/admin" className="text-sm text-gray-500 hover:text-black">
                            ← Painel
                        </Link>
                        <h1 className="mt-2 text-2xl font-bold text-gray-950">
                            Produtos
                        </h1>
                    </div>
                    <Link
                        to="/search?page=1"
                        className="text-sm font-medium text-gray-600 hover:text-black"
                    >
                        Ver loja
                    </Link>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(300px,1fr)_minmax(0,2fr)]">
                    <section className="h-fit rounded-xl border border-gray-200 bg-white p-5">
                        <h2 className="text-lg font-semibold">
                            {editingId === null ? "Novo produto" : "Editar produto"}
                        </h2>

                        <form onSubmit={submitProduct} className="mt-5 space-y-4">
                            <label className="block text-sm font-medium text-gray-700">
                                Nome
                                <input
                                    required
                                    maxLength={160}
                                    value={form.name}
                                    onChange={(event) =>
                                        setForm({ ...form, name: event.target.value })
                                    }
                                    className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
                                />
                            </label>

                            <label className="block text-sm font-medium text-gray-700">
                                Descrição
                                <textarea
                                    rows={4}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({ ...form, description: event.target.value })
                                    }
                                    className="mt-1 w-full resize-y rounded-md border px-3 py-2 font-normal"
                                />
                            </label>

                            <label className="block text-sm font-medium text-gray-700">
                                Preço
                                <input
                                    required
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.price}
                                    onChange={(event) =>
                                        setForm({ ...form, price: event.target.value })
                                    }
                                    className="mt-1 w-full rounded-md border px-3 py-2 font-normal"
                                />
                            </label>

                            <label className="block text-sm font-medium text-gray-700">
                                Categoria
                                <select
                                    required
                                    value={form.categoryId}
                                    onChange={(event) =>
                                        setForm({ ...form, categoryId: event.target.value })
                                    }
                                    disabled={categoriesQuery.isLoading}
                                    className="mt-1 w-full rounded-md border bg-white px-3 py-2 font-normal disabled:opacity-50"
                                >
                                    <option value="">Selecione</option>
                                    {categoriesQuery.data?.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                <input
                                    type="checkbox"
                                    checked={form.inStock}
                                    onChange={(event) =>
                                        setForm({ ...form, inStock: event.target.checked })
                                    }
                                    className="h-4 w-4"
                                />
                                Produto em estoque
                            </label>

                            {saveMutation.isError && (
                                <p className="text-sm text-red-600">
                                    Não foi possível salvar o produto.
                                </p>
                            )}

                            {categoriesQuery.isError && (
                                <p className="text-sm text-red-600">
                                    Não foi possível carregar as categorias.
                                </p>
                            )}

                            <div className="flex flex-wrap gap-2">
                                <Button type="submit" disabled={saveMutation.isPending}>
                                    {saveMutation.isPending
                                        ? "Salvando..."
                                        : editingId === null
                                          ? "Cadastrar"
                                          : "Salvar alterações"}
                                </Button>
                                {editingId !== null && (
                                    <Button
                                        type="button"
                                        onClick={resetForm}
                                        className="border bg-white text-gray-700 hover:bg-gray-100 hover:opacity-100"
                                    >
                                        Cancelar
                                    </Button>
                                )}
                            </div>
                        </form>
                    </section>

                    <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                        <div className="border-b px-5 py-4">
                            <h2 className="font-semibold">Produtos cadastrados</h2>
                        </div>

                        {productsQuery.isLoading && (
                            <p className="p-6 text-sm text-gray-500">Carregando produtos...</p>
                        )}

                        {productsQuery.isError && (
                            <div className="p-6 text-sm text-red-600">
                                <p>Não foi possível carregar os produtos.</p>
                                <button
                                    type="button"
                                    onClick={() => void productsQuery.refetch()}
                                    className="mt-2 font-medium underline"
                                >
                                    Tentar novamente
                                </button>
                            </div>
                        )}

                        {productsQuery.data?.length === 0 && (
                            <p className="p-6 text-sm text-gray-500">
                                Nenhum produto cadastrado.
                            </p>
                        )}

                        {productsQuery.data && productsQuery.data.length > 0 && (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[640px] text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-600">
                                        <tr>
                                            <th className="px-5 py-3 font-medium">Produto</th>
                                            <th className="px-5 py-3 font-medium">Categoria</th>
                                            <th className="px-5 py-3 font-medium">Preço</th>
                                            <th className="px-5 py-3 font-medium">Estoque</th>
                                            <th className="px-5 py-3 text-right font-medium">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {productsQuery.data.map((product) => (
                                            <tr key={product.id}>
                                                <td className="px-5 py-4 font-medium text-gray-900">
                                                    {product.name}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {product.category.name}
                                                </td>
                                                <td className="px-5 py-4 text-gray-600">
                                                    {priceFormatter.format(product.price)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {product.inStock ? "Disponível" : "Esgotado"}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => editProduct(product)}
                                                            className="font-medium text-gray-700 hover:text-black"
                                                        >
                                                            Editar
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => confirmDelete(product)}
                                                            disabled={deleteMutation.isPending}
                                                            className="font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                                                        >
                                                            Remover
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </main>
    );
}

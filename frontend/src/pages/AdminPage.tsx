import { Link } from "react-router-dom";

export default function AdminPage() {
    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10 sm:px-6">
            <div className="mx-auto max-w-5xl">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Marques Pratas</p>
                        <h1 className="text-3xl font-bold text-gray-950">
                            Painel administrativo
                        </h1>
                    </div>
                    <Link
                        to="/search?page=1"
                        className="text-sm font-medium text-gray-600 hover:text-black"
                    >
                        Ver loja
                    </Link>
                </div>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    <Link
                        to="/admin/products"
                        className="rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                        <h2 className="text-lg font-semibold text-gray-950">Produtos</h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Cadastre, edite e remova produtos do catálogo.
                        </p>
                    </Link>
                </div>
            </div>
        </main>
    );
}

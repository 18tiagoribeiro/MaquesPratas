import type { Product } from "@/types/product";

export type Category = {
    id: number;
    name: string;
    slug: string;
};

export type ProductResponse = Product & {
    description: string | null;
    category: Category;
};

export type ProductInput = {
    name: string;
    description: string | null;
    price: number;
    inStock: boolean;
    categoryId: number;
};

const apiUrl = (import.meta.env.VITE_API_URL ?? "http://localhost:5161").replace(
    /\/$/,
    ""
);

async function request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${apiUrl}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`A API respondeu com o status ${response.status}.`);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json() as Promise<T>;
}

export function fetchProducts(): Promise<ProductResponse[]> {
    return request<ProductResponse[]>("/products");
}

export function fetchCategories(): Promise<Category[]> {
    return request<Category[]>("/categories");
}

export function createProduct(product: ProductInput): Promise<ProductResponse> {
    return request<ProductResponse>("/products", {
        method: "POST",
        body: JSON.stringify(product),
    });
}

export function updateProduct(
    productId: number,
    product: ProductInput
): Promise<ProductResponse> {
    return request<ProductResponse>(`/products/${productId}`, {
        method: "PUT",
        body: JSON.stringify(product),
    });
}

export function deleteProduct(productId: number): Promise<void> {
    return request<void>(`/products/${productId}`, {
        method: "DELETE",
    });
}

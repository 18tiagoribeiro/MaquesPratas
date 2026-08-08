export type Product = {
    id: number;
    name: string;
    slug: string;
    price: number;
    imageUrl?: string | null;
    inStock: boolean;
    freeShipping?: boolean;
};

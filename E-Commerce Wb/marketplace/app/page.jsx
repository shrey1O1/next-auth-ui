import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import ProductCard from '@/components/features/ProductCard';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';

// Force dynamic since we fetch products and use search params
export const dynamic = 'force-dynamic';

async function getProducts(searchParams) {
    await dbConnect();

    const query = { isActive: true };

    if (searchParams?.q) {
        query.name = { $regex: searchParams.q, $options: 'i' };
    }

    if (searchParams?.category) {
        query.category = searchParams.category;
    }

    return Product.find(query).populate('vendor', 'vendorProfile.storeName').lean();
}

import SearchBar from '@/components/features/SearchBar';

export default async function Home({ searchParams }) {
    // We sanitize the lean data (Next.js doesn't like complex objects passed to clients components sometimes, 
    // but standard scalars + simple arrays are fine. Mongoose _id needs toString sometimes).
    const rawProducts = await getProducts(searchParams);
    const products = rawProducts.map(p => ({
        ...p,
        _id: p._id.toString(),
        vendor: {
            ...p.vendor,
            _id: p.vendor._id.toString()
        }
    }));

    return (
        <div className="min-h-screen bg-slate-50">
            <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold tracking-tight text-slate-900">Marketplace</h1>

                    <nav className="flex items-center gap-4">
                        <Link href="/login">
                            <Button variant="ghost" size="sm">Login / Sell</Button>
                        </Link>
                        <Link href="/cart">
                            <Button variant="outline" size="icon">
                                <ShoppingCart className="w-5 h-5" />
                            </Button>
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                <SearchBar />
                <section className="mb-8">
                    <h2 className="text-2xl font-bold mb-6">Featured Products</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.length > 0 ? (
                            products.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))
                        ) : (
                            <div className="col-span-full py-12 text-center text-slate-500">
                                No products found. Be the first to list one!
                            </div>
                        )}
                    </div>
                </section>
            </main>
        </div>
    );
}

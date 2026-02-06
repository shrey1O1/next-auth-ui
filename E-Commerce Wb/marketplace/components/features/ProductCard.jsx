import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import useCart from '@/store/useCart';

export default function ProductCard({ product }) {
    const addItem = useCart((state) => state.addItem);

    // If zustand persist is used, we might need to handle hydration UI check, 
    // but for a button action it's fine.

    return (
        <article className="product-card group relative bg-white border border-slate-200 rounded-lg overflow-hidden transition-shadow hover:shadow-md">
            <div className="product-card__image relative aspect-square bg-slate-100">
                {product.images?.[0] ? (
                    <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                    />
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-400">No Image</div>
                )}
            </div>

            <div className="product-card__content p-4 space-y-2">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="product-card__title font-semibold text-lg leading-tight line-clamp-1">{product.name}</h3>
                        <p className="product-card__vendor text-xs text-slate-500">Sold by: {product.vendor?.vendorProfile?.storeName || 'Vendor'}</p>
                    </div>
                    <span className="product-card__price font-bold text-slate-900">₹{product.price}</span>
                </div>

                <p className="product-card__desc text-sm text-slate-500 line-clamp-2 min-h-[40px]">
                    {product.description}
                </p>

                <Button
                    className="product-card__add-btn w-full mt-2"
                    size="sm"
                    onClick={() => {
                        addItem(product);
                        // Optional: Toast notification
                    }}
                >
                    Add to Cart
                </Button>
            </div>
        </article>
    );
}

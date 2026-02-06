'use client';

import React, { useEffect, useState } from 'react';
import useCart from '@/store/useCart';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Trash2, Minus, Plus } from 'lucide-react';

export default function CartPage() {
    const { items, removeItem, updateQuantity, getTotal } = useCart();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return <div className="p-8 text-center">Loading cart...</div>;

    const total = getTotal();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>

            {items.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-slate-200">
                    <p className="text-slate-500 mb-4">Your cart is empty.</p>
                    <Link href="/">
                        <Button>Continue Shopping</Button>
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-4">
                        {items.map((item) => (
                            <div key={item.product._id} className="flex gap-4 p-4 bg-white rounded-lg border border-slate-200">
                                {/* Image Placeholder if needed, or just text for compactness in list */}

                                <div className="flex-1">
                                    <h3 className="font-semibold">{item.product.name}</h3>
                                    <p className="text-sm text-slate-500">₹{item.product.price}</p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                                        className="p-1 hover:bg-slate-100 rounded"
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                                    <button
                                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                                        className="p-1 hover:bg-slate-100 rounded"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="text-right min-w-[80px]">
                                    <p className="font-bold">₹{item.product.price * item.quantity}</p>
                                </div>

                                <button
                                    onClick={() => removeItem(item.product._id)}
                                    className="text-red-500 hover:text-red-700 p-1"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Summary */}
                    <div className="h-fit p-6 bg-white rounded-lg border border-slate-200">
                        <h2 className="text-lg font-bold mb-4">Order Summary</h2>
                        <div className="flex justify-between mb-2">
                            <span>Subtotal</span>
                            <span>₹{total}</span>
                        </div>
                        <div className="flex justify-between mb-6 text-sm text-slate-500">
                            <span>Shipping</span>
                            <span>Calculated at checkout</span>
                        </div>
                        <div className="border-t pt-4 flex justify-between font-bold text-lg mb-6">
                            <span>Total</span>
                            <span>₹{total}</span>
                        </div>

                        <Link href="/checkout" className="w-full">
                            <Button className="w-full">Proceed to Checkout</Button>
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}

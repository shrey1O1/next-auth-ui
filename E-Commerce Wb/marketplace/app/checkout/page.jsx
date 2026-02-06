'use client';

import React, { useState, useEffect } from 'react';
import useCart from '@/store/useCart';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
    const router = useRouter();
    const { items, getTotal, clearCart } = useCart();
    const [mounted, setMounted] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        address: '',
        city: '',
        postalCode: '',
        updatesVia: 'email' // 'email' | 'whatsapp'
    });

    useEffect(() => {
        setMounted(true);
        // Dynamically load Razorpay script
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        document.body.appendChild(script);
    }, []);

    if (!mounted) return null;
    if (items.length === 0) return <div className="p-8">Your cart is empty.</div>;

    const handlePayment = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Create Order on Backend (Razorpay)
            const res = await fetch('/api/payment/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    amount: getTotal(),
                    currency: 'INR'
                }),
            });

            const orderData = await res.json();
            if (!res.ok) throw new Error(orderData.error);

            // 2. Open Razorpay Options
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Ensure this is env var
                amount: orderData.amount,
                currency: orderData.currency,
                name: "Marketplace",
                description: "Order Payment",
                order_id: orderData.id,
                handler: async function (response) {
                    // 3. On Success -> Verify on Backend & Create Order
                    try {
                        const verifyRes = await fetch('/api/payment/verify', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                                cartItems: items,
                                shippingDetails: formData,
                                totalAmount: getTotal()
                            }),
                        });

                        const verifyData = await verifyRes.json();
                        if (verifyRes.ok) {
                            clearCart();
                            router.push('/checkout/success?orderId=' + verifyData.orderId);
                        } else {
                            alert('Payment Verification Failed');
                        }
                    } catch (err) {
                        console.error(err);
                        alert('Payment processing failed on server');
                    }
                },
                prefill: {
                    name: formData.fullName,
                    email: formData.email,
                    contact: "9999999999" // TODO: Add phone input or use user data
                },
                theme: {
                    color: "#0f172a"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.open();

        } catch (err) {
            console.error(err);
            alert('Failed to initiate payment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-4 py-8">
            <h1 className="text-2xl font-bold mb-6">Checkout</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <form onSubmit={handlePayment} className="space-y-4">
                    <h2 className="font-semibold text-lg">Shipping Details</h2>
                    <Input
                        label="Full Name"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        required
                    />
                    <Input
                        label="Email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                    <Input
                        label="Address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <Input
                            label="City"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            required
                        />
                        <Input
                            label="Pincode"
                            value={formData.postalCode}
                            onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                            required
                        />
                    </div>

                    <div className="space-y-2 pt-4 border-t">
                        <p className="text-sm font-medium">Order Updates</p>
                        <div className="flex items-center gap-4">
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="updates"
                                    value="email"
                                    checked={formData.updatesVia === 'email'}
                                    onChange={() => setFormData({ ...formData, updatesVia: 'email' })}
                                />
                                Email
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="updates"
                                    value="whatsapp"
                                    checked={formData.updatesVia === 'whatsapp'}
                                    onChange={() => setFormData({ ...formData, updatesVia: 'whatsapp' })}
                                />
                                WhatsApp
                            </label>
                        </div>
                        {formData.updatesVia === 'whatsapp' && (
                            <p className="text-xs text-slate-400 italic">
                                You have chosen WhatsApp for order updates
                            </p>
                        )}
                    </div>

                    <div className="pt-6">
                        <Button type="submit" className="w-full" size="lg" isLoading={loading}>
                            Pay ₹{getTotal()}
                        </Button>
                    </div>
                </form>

                <div className="bg-slate-50 p-6 rounded-lg h-fit">
                    <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
                    <ul className="space-y-2 mb-4">
                        {items.map(item => (
                            <li key={item.product._id} className="flex justify-between text-sm">
                                <span>{item.quantity} x {item.product.name}</span>
                                <span>₹{item.product.price * item.quantity}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t pt-2 flex justify-between font-bold">
                        <span>Total</span>
                        <span>₹{getTotal()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

'use client';

import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';
// Use client component to grab query params or just static
// app/checkout/success/page.jsx

export default function SuccessPage({ searchParams }) {
    // searchParams might be Order ID
    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 text-center">
            <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200 max-w-md w-full">
                <div className="flex justify-center mb-4">
                    <CheckCircle className="w-16 h-16 text-green-500" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Order Confirmed!</h1>
                <p className="text-slate-500 mb-6">
                    Thank you for your purchase. We have sent a confirmation email (and invoice) to your inbox.
                </p>

                <div className="space-y-3">
                    <Link href="/account/orders">
                        <Button variant="outline" className="w-full">View My Orders</Button>
                    </Link>
                    <Link href="/">
                        <Button className="w-full">Continue Shopping</Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}

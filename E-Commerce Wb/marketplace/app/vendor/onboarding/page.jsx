'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function VendorOnboardingPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        storeName: '',
        description: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/vendor/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Submission failed');

            // Redirect to a "waiting for approval" or dashboard (which will show pending)
            router.push('/dashboard/vendor');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="onboarding-card w-full max-w-lg bg-white p-8 rounded-lg shadow-md border border-slate-100">
                <h1 className="text-2xl font-bold mb-2">Vendor Application</h1>
                <p className="text-slate-500 mb-6 font-medium">start selling on our marketplace</p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label="Store Name"
                        value={formData.storeName}
                        onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                        required
                        placeholder="My Awesome Store"
                    />
                    <div className="form-group flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium">Description</label>
                        <textarea
                            className="flex w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 min-h-[100px]"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                            placeholder="Tell us what you sell..."
                        />
                    </div>
                    <Input
                        label="Business Address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                        placeholder="123 Market St, City"
                    />

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <Button type="submit" className="w-full" isLoading={loading}>
                        Submit Application
                    </Button>
                </form>
            </div>
        </main>
    );
}

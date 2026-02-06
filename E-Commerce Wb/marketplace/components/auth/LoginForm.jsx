'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Smartphone, Mail } from 'lucide-react';

export default function LoginForm() {
    const router = useRouter();
    const [method, setMethod] = useState('email'); // 'email' | 'phone'
    const [step, setStep] = useState('input'); // 'input' | 'otp'
    const [identifier, setIdentifier] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const payload = method === 'email' ? { email: identifier } : { phone: identifier };
            const res = await fetch('/api/auth/send-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to send OTP');

            setStep('otp');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const payload = {
                otp,
                [method === 'email' ? 'email' : 'phone']: identifier
            };

            const res = await fetch('/api/auth/verify-otp', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Verification failed');

            // Redirect based on role
            const role = data.user.role;
            if (role === 'admin') router.push('/admin/dashboard');
            else if (role === 'vendor') router.push('/dashboard/vendor');
            else router.push('/'); // Customer home

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-card w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md border border-slate-100">
            <div className="login-header space-y-2 text-center">
                <h1 className="text-2xl font-bold tracking-tight">Welcome Back</h1>
                <p className="text-sm text-slate-500">
                    {step === 'input' ? 'Sign in with your email or phone' : 'Enter the code sent to you'}
                </p>
            </div>

            {step === 'input' && (
                <div className="flex gap-2 justify-center mb-4">
                    <Button
                        variant={method === 'email' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setMethod('email')}
                        type="button"
                    >
                        <Mail className="w-4 h-4 mr-2" /> Email
                    </Button>
                    <Button
                        variant={method === 'phone' ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setMethod('phone')}
                        type="button"
                    >
                        <Smartphone className="w-4 h-4 mr-2" /> Phone
                    </Button>
                </div>
            )}

            {step === 'input' ? (
                <form onSubmit={handleSendOTP} className="space-y-4">
                    <Input
                        id="identifier"
                        label={method === 'email' ? 'Email Address' : 'Phone Number'}
                        type={method === 'email' ? 'email' : 'tel'}
                        placeholder={method === 'email' ? 'john@example.com' : '+91 9876543210'}
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        required
                        error={error}
                    />
                    <Button type="submit" className="w-full" isLoading={loading}>
                        Send OTP
                    </Button>
                </form>
            ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                    <Input
                        id="otp"
                        label="One-Time Password"
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required
                        error={error}
                        className="text-center tracking-widest text-lg"
                    />
                    <Button type="submit" className="w-full" isLoading={loading}>
                        Verify & Login
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        className="w-full"
                        onClick={() => setStep('input')}
                    >
                        Back
                    </Button>
                </form>
            )}
        </div>
    );
}

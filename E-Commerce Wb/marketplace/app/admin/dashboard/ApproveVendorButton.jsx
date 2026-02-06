'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

export default function ApproveVendorButton({ vendorId }) {
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleApprove = async () => {
        setLoading(true);
        try {
            await fetch('/api/admin/approve-vendor', {
                method: 'POST',
                body: JSON.stringify({ vendorId }),
            });
            router.refresh();
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return <Button size="sm" onClick={handleApprove} isLoading={loading} className="bg-green-600 hover:bg-green-700">Approve</Button>;
}

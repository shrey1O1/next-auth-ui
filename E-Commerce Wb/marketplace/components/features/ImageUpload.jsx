'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Upload, X } from 'lucide-react';
import Image from 'next/image';

export default function ImageUpload({ onUpload, maxImages = 3 }) {
    const [loading, setLoading] = useState(false);
    const [previews, setPreviews] = useState([]);
    const [error, setError] = useState('');

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;

        if (previews.length + files.length > maxImages) {
            setError(`Max ${maxImages} images allowed`);
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Get Signature
            const signRes = await fetch('/api/upload/sign', { method: 'POST' });
            const signData = await signRes.json();

            if (!signRes.ok) throw new Error('Failed to get upload signature');

            const uploadedUrls = [];

            for (const file of files) {
                const formData = new FormData();
                formData.append('file', file);
                formData.append('api_key', signData.api_key);
                formData.append('timestamp', signData.timestamp);
                formData.append('signature', signData.signature);
                formData.append('folder', 'marketplace_products');

                const uploadRes = await fetch(
                    `https://api.cloudinary.com/v1_1/${signData.cloud_name}/image/upload`,
                    {
                        method: 'POST',
                        body: formData
                    }
                );

                const uploadData = await uploadRes.json();
                if (!uploadRes.ok) throw new Error('Upload failed');
                uploadedUrls.push(uploadData.secure_url);
            }

            setPreviews([...previews, ...uploadedUrls]);
            onUpload([...previews, ...uploadedUrls]);

        } catch (err) {
            console.error(err);
            setError('Image upload failed. Please try again.');
        } finally {
            setLoading(false);
            e.target.value = ''; // Reset input
        }
    };

    const removeImage = (index) => {
        const newPreviews = previews.filter((_, i) => i !== index);
        setPreviews(newPreviews);
        onUpload(newPreviews);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <Button
                    type="button"
                    variant="outline"
                    isLoading={loading}
                    onClick={() => document.getElementById('file-upload').click()}
                    disabled={previews.length >= maxImages}
                >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Images
                </Button>
                <input
                    id="file-upload"
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                />
                <span className="text-sm text-slate-500">
                    {previews.length}/{maxImages} images
                </span>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="grid grid-cols-3 gap-4">
                {previews.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-md overflow-hidden border border-slate-200">
                        <Image
                            src={url}
                            alt="Preview"
                            fill
                            className="object-cover"
                        />
                        <button
                            type="button"
                            onClick={() => removeImage(i)}
                            className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70 transition-colors"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

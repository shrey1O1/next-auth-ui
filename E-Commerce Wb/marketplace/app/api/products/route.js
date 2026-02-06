import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import User from '@/models/User';
import { verifyToken } from '@/lib/auth';

export async function POST(req) {
    try {
        await dbConnect();

        // Auth Check
        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        let userId;
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            userId = payload.id;
            // Verify role
            if (payload.role !== 'vendor' && payload.role !== 'admin') {
                return NextResponse.json({ error: 'Vendor access required' }, { status: 403 });
            }
        } catch (e) {
            return NextResponse.json({ error: 'Invalid Token' }, { status: 401 });
        }

        const body = await req.json();
        const { name, description, price, category, images, stock } = body;

        if (!name || !price || !category) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const product = await Product.create({
            ...body,
            vendor: userId
        });

        return NextResponse.json({ success: true, product });

    } catch (error) {
        console.error('Create Product Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(req) {
    try {
        await dbConnect();
        const { searchParams } = new URL(req.url);
        const vendorId = searchParams.get('vendorId');
        const category = searchParams.get('category');
        const query = {};

        if (vendorId) query.vendor = vendorId;
        if (category) query.category = category;
        // Add active check unless logic says otherwise
        query.isActive = true;

        const products = await Product.find(query).populate('vendor', 'vendorProfile.storeName');

        return NextResponse.json({ success: true, products });
    } catch (error) {
        return NextResponse.json({ error: 'Fetch failed' }, { status: 500 });
    }
}

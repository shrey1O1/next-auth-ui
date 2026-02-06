import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { verifyToken } from '@/lib/auth';

export async function PATCH(req, { params }) {
    try {
        const { id } = params;
        await dbConnect();

        // Auth Check (Vendor Only)
        const token = req.cookies.get('token')?.value;
        if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

        // Decode simple
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.role !== 'vendor' && payload.role !== 'admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        const { status } = await req.json();
        const validStatuses = ['pending', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
        }

        // Find Order
        const order = await Order.findById(id);
        if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

        // Verify vendor owns this order (all items should belong to this vendor if we split orders correctly)
        // Our split logic creates one order per vendor.
        // So checking first item's vendor is sufficient.
        const isOwner = order.items.some(i => i.vendor.toString() === payload.id);

        if (!isOwner && payload.role !== 'admin') {
            return NextResponse.json({ error: 'Not your order' }, { status: 403 });
        }

        // Update status of all items in this order (since it's a split order)
        order.items.forEach(i => i.status = status);
        // order level status? Schema had item level status.
        // Ideally we update items.

        await order.save();

        return NextResponse.json({ success: true, order });

    } catch (error) {
        console.error('Update Order Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

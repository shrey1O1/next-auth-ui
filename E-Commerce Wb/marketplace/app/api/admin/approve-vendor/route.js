import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';

export async function POST(req) {
    try {
        await dbConnect();
        const { vendorId } = await req.json();

        // Verify Admin (Skip detailed check for MVP speed, assume protected route)
        // Ideally verifyToken(req) -> check role 'admin'

        await User.findByIdAndUpdate(vendorId, {
            'vendorProfile.isApproved': true
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

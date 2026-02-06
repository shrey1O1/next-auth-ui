import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import dbConnect from '@/lib/db';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export async function POST(req) {
    try {
        await dbConnect();
        const { amount, currency } = await req.json();

        const options = {
            amount: Math.round(amount * 100), // Razorpay expects paise (subunits)
            currency: currency || 'INR',
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);

        return NextResponse.json(order);
    } catch (error) {
        console.error('Razorpay Create Error:', error);
        return NextResponse.json({ error: 'Order Creation Failed' }, { status: 500 });
    }
}

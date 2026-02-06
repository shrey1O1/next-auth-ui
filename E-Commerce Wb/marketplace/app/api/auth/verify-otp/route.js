import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(req) {
    try {
        await dbConnect();
        const { email, phone, otp } = await req.json();

        if ((!email && !phone) || !otp) {
            return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
        }

        const query = email ? { email } : { phone };
        const user = await User.findOne(query);

        if (!user || !user.otp || !user.otp.code) {
            return NextResponse.json({ error: 'Invalid Request' }, { status: 400 });
        }

        // Check expiration
        if (new Date() > user.otp.expiresAt) {
            return NextResponse.json({ error: 'OTP Expired' }, { status: 400 });
        }

        // Check match
        if (user.otp.code !== otp) {
            return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
        }

        // Success: Clear OTP and Verify User
        user.otp = undefined;
        if (!user.isVerified) user.isVerified = true;
        await user.save();

        // Generate JWT
        const token = signToken({
            id: user._id,
            role: user.role,
            email: user.email,
            phone: user.phone
        });

        const response = NextResponse.json({ success: true, user });

        // Set HTTP-Only Cookie
        response.cookies.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60, // 7 days
            path: '/',
        });

        return response;

    } catch (error) {
        console.error('Verify OTP Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

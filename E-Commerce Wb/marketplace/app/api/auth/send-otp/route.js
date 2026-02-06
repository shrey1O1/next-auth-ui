import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { generateOTP } from '@/lib/auth';

export async function POST(req) {
    try {
        await dbConnect();
        const { email, phone } = await req.json();

        if (!email && !phone) {
            return NextResponse.json({ error: 'Email or Phone required' }, { status: 400 });
        }

        // Logic: Find or create user stub, set OTP.
        // For MVP, we'll upsert based on email/phone.

        const query = email ? { email } : { phone };
        const otpCode = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        // Upsert user (create if not exists)
        // Note: We don't overwrite existing profile data, just OTP.
        let user = await User.findOne(query);
        if (!user) {
            user = new User({ ...query });
        }

        user.otp = {
            code: otpCode,
            expiresAt
        };

        await user.save();

        // TODO: Send OTP via Email (Nodemailer) or WhatsApp (Twilio/Other).
        // For now, log it for development.
        console.log(`[DEV ONLY] OTP for ${email || phone}: ${otpCode}`);

        return NextResponse.json({ success: true, message: 'OTP sent' });

    } catch (error) {
        console.error('Send OTP Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

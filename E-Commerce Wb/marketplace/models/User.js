import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, unique: true, sparse: true }, // Sparse: Allow null/undefined if using phone only
    phone: { type: String, unique: true, sparse: true },
    password: { type: String }, // For password-based (if needed) or empty for OTP-only usually gets handled differently, but we store hashed if we ever need it. Actually req says OTP based. We might not need password. 
    role: { type: String, enum: ['customer', 'vendor', 'admin'], default: 'customer' },
    otp: {
        code: String,
        expiresAt: Date
    },
    isVerified: { type: Boolean, default: false },
    vendorProfile: {
        storeName: String,
        description: String,
        address: String,
        isApproved: { type: Boolean, default: false },
        rejectionReason: String
    },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

export default mongoose.models.User || mongoose.model('User', UserSchema);

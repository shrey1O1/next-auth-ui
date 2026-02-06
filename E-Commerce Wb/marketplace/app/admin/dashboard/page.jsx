export const dynamic = 'force-dynamic';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import ApproveVendorButton from './ApproveVendorButton';

async function getAdminData() {
    await dbConnect();
    const pendingVendors = await User.find({
        role: 'vendor',
        'vendorProfile.isApproved': false
    });

    const allVendors = await User.find({ role: 'vendor' });

    return { pendingVendors, allVendors };
}

export default async function AdminDashboard() {
    const { pendingVendors, allVendors } = await getAdminData();

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-8">Admin Dashboard</h1>

            <section className="mb-8">
                <h2 className="text-xl font-bold mb-4">Pending Approvals ({pendingVendors.length})</h2>
                {pendingVendors.length === 0 ? (
                    <p className="text-slate-500">No pending approvals.</p>
                ) : (
                    <div className="space-y-4">
                        {pendingVendors.map(vendor => (
                            <div key={vendor._id} className="p-4 bg-white border border-yellow-200 rounded-lg flex justify-between items-center shadow-sm">
                                <div>
                                    <h3 className="font-bold">{vendor.vendorProfile?.storeName}</h3>
                                    <p className="text-sm">{vendor.vendorProfile?.description}</p>
                                    <p className="text-xs text-slate-500 mt-1">{vendor.email || vendor.phone}</p>
                                </div>
                                <div className="flex gap-2">
                                    <ApproveVendorButton vendorId={vendor._id.toString()} />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section>
                <h2 className="text-xl font-bold mb-4">All Vendors ({allVendors.length})</h2>
                <div className="space-y-4">
                    {allVendors.map(v => (
                        <div key={v._id} className="p-3 bg-white border rounded">
                            {v.vendorProfile?.storeName} ({v.vendorProfile?.isApproved ? 'Approved' : 'Pending'})
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}

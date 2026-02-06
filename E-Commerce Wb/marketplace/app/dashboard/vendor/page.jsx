export const dynamic = 'force-dynamic';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Order from '@/models/Order';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

async function getVendorData() {
    await dbConnect();
    const token = (await cookies()).get('token')?.value;
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.role !== 'vendor' && payload.role !== 'admin') return null;

        const products = await Product.find({ vendor: payload.id });
        // Orders where items contain vendor
        // Actually Order schema has: items: [{ vendor: ObjectId }]
        // We can query orders where items.vendor == payload.id
        // But then we load the whole order.
        // Efficient query: Find orders where 'items.vendor': payload.id
        const orders = await Order.find({ 'items.vendor': payload.id })
            .populate('customer', 'name email')
            .sort({ createdAt: -1 });

        return { products, orders, vendorId: payload.id };
    } catch (e) {
        return null;
    }
}

export default async function VendorDashboard() {
    const data = await getVendorData();

    if (!data) return <div className="p-8">Access Denied</div>;
    const { products, orders, vendorId } = data;

    // Filter order items relevant to this vendor
    const vendorOrders = orders.map(order => {
        const myItems = order.items.filter(item => item.vendor.toString() === vendorId);
        return {
            ...order.toObject(),
            items: myItems,
            total: myItems.reduce((sum, i) => sum + (i.price * i.quantity), 0)
        };
    });

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold">Vendor Dashboard</h1>
                <Link href="/dashboard/vendor/products/new">
                    <Button>+ Add Product</Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Products Section */}
                <section className="bg-white p-6 rounded-lg border border-slate-200">
                    <h2 className="text-lg font-bold mb-4">My Products ({products.length})</h2>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {products.map(p => (
                            <div key={p._id} className="flex justify-between items-center p-3 bg-slate-50 rounded">
                                <div>
                                    <p className="font-semibold">{p.name}</p>
                                    <p className="text-sm text-slate-500">Stock: {p.stock}</p>
                                </div>
                                <span className="font-bold">₹{p.price}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Orders Section */}
                <section className="bg-white p-6 rounded-lg border border-slate-200">
                    <h2 className="text-lg font-bold mb-4">Recent Orders</h2>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {vendorOrders.map(order => (
                            <div key={order._id} className="p-4 border border-slate-100 rounded">
                                <div className="flex justify-between mb-2 items-center">
                                    <span className="text-sm font-mono">{order._id.toString().slice(-6)}</span>
                                    {/* Pass orderId and CURRENT ITEM Status (assuming all items in this split order have same status update logic for now, or just the first one) */}
                                    {/* Ideally we update the whole order status for this vendor split */}
                                    <OrderStatusSelect orderId={order._id.toString()} currentStatus={order.items[0].status} />
                                </div>
                                <div className="text-sm space-y-1">
                                    {order.items.map((item, idx) => (
                                        <p key={idx}>{item.quantity} x Item (₹{item.price})</p>
                                    ))}
                                </div>
                                <div className="mt-2 pt-2 border-t flex justify-between text-sm font-medium">
                                    <span>Earnings</span>
                                    <span>₹{order.total}</span>
                                </div>
                            </div>
                        ))}
                        {vendorOrders.length === 0 && <p className="text-slate-500">No orders yet.</p>}
                    </div>
                </section>
            </div>
        </div>
    );
}

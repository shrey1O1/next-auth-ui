export const dynamic = 'force-dynamic';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';

async function getMyOrders() {
    await dbConnect();
    const token = (await cookies()).get('token')?.value;
    if (!token) return null;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const orders = await Order.find({ customer: payload.id })
            .sort({ createdAt: -1 })
            .populate('items.product', 'name'); // Populate product name in items
        return orders;
    } catch (e) {
        return null;
    }
}

export default async function OrderHistoryPage() {
    const orders = await getMyOrders();

    if (!orders) {
        return (
            <div className="container mx-auto px-4 py-8">
                <p>Please <Link href="/login" className="text-blue-600 underline">login</Link> to view your orders.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-2xl font-bold mb-6">My Orders</h1>

            {orders.length === 0 ? (
                <p className="text-slate-500">You haven't placed any orders yet.</p>
            ) : (
                <div className="space-y-6">
                    {orders.map(order => (
                        <div key={order._id} className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
                            <div className="flex flex-col sm:flex-row justify-between mb-4 border-b pb-4">
                                <div>
                                    <p className="font-bold text-lg">Order #{order._id.toString().slice(-6)}</p>
                                    <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="mt-2 sm:mt-0 text-right">
                                    <p className="font-bold text-lg">₹{order.totalAmount}</p>
                                    <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-800 uppercase font-medium">
                                        {order.payment.status}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {order.items.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm">
                                        <div className="flex-1">
                                            <span className="font-medium">{item.product?.name || 'Item'}</span>
                                            <span className="text-slate-500 ml-2">x{item.quantity}</span>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded ${item.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                                item.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                                            }`}>
                                            {item.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

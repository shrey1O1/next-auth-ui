import nodemailer from 'nodemailer';
import PDFDocument from 'pdfkit';

// Email Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail', // or configured host
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function generateInvoicePDF(order) {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument();
            const buffers = [];

            doc.on('data', buffers.push.bind(buffers));
            doc.on('end', () => {
                const pdfData = Buffer.concat(buffers);
                resolve(pdfData);
            });

            // PDF Content
            doc.fontSize(20).text(`INVOICE`, { align: 'center' });
            doc.moveDown();
            doc.fontSize(12).text(`Order ID: ${order._id}`);
            doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`);
            doc.moveDown();
            doc.text(`Customer: ${order.shippingAddress.fullName}`);
            doc.text(`Address: ${order.shippingAddress.address}, ${order.shippingAddress.city}`);
            doc.moveDown();

            // Table Header
            doc.text('Item', 50, 200, { width: 250 });
            doc.text('Qty', 300, 200);
            doc.text('Price', 350, 200);
            doc.text('Total', 450, 200);
            doc.moveTo(50, 215).lineTo(550, 215).stroke();

            let y = 230;
            order.items.forEach(item => {
                // Assume product name is populated or stored. In verify logic we had product IDs.
                // Ideally we pass full product details to this function.
                // For MVP, we presume item object has product details populated or we fetch them before calling.
                const name = item.productName || 'Product';
                const total = item.quantity * item.price;

                doc.text(name, 50, y, { width: 250 });
                doc.text(item.quantity.toString(), 300, y);
                doc.text(`₹${item.price}`, 350, y);
                doc.text(`₹${total}`, 450, y);
                y += 20;
            });

            doc.moveTo(50, y + 10).lineTo(550, y + 10).stroke();
            doc.fontSize(14).text(`Grand Total: ₹${order.totalAmount}`, 350, y + 30);

            doc.end();
        } catch (e) {
            reject(e);
        }
    });
}

export async function sendOrderConfirmation(order, userEmail) {
    try {
        if (!userEmail) return;

        // Generate Invoice
        const invoiceBuffer = await generateInvoicePDF(order);

        // Send Email
        await transporter.sendMail({
            from: '"Marketplace" <no-reply@marketplace.com>',
            to: userEmail,
            subject: `Order Confirmation #${order._id}`,
            text: `Thank you for your order! Your Order ID is ${order._id}. Please find the invoice attached.`,
            attachments: [
                {
                    filename: `invoice-${order._id}.pdf`,
                    content: invoiceBuffer,
                },
            ],
        });

        console.log(`Email sent to ${userEmail} for Order ${order._id}`);
    } catch (error) {
        console.error('Email Send Error:', error);
        // Don't throw, just log. Notification failure shouldn't rollback order.
    }
}

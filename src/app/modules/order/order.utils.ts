import PDFDocument from 'pdfkit';
import axios from 'axios';
import { TOrder } from './order.interface';

export const generateInvoicePDF = async (orderData: any): Promise<Buffer> => {
  // Fetch images in parallel
  const imageBuffers = await Promise.all(
    orderData.foods.map(async (item: any) => {
      try {
        const response = await axios.get(item.food.image, { responseType: 'arraybuffer' });
        return Buffer.from(response.data);
      } catch (error) {
        console.error(`Failed to fetch image for ${item.food.name}:`, error);
        return null;
      }
    })
  );

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const buffers: Buffer[] = [];

    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers as any)));
    doc.on('error', (err) => reject(err));

    // Colors
    const primaryBlue = '#1e3a8a';
    const accentOrange = '#f97316';
    const textGray = '#4a5568';
    const textDark = '#1a202c';

    // Header: INVOICE & LOGO
    doc.fillColor(primaryBlue).fontSize(40).font('Helvetica-Bold').text('INVOICE', 50, 50);
    
    // Logo Placeholder
    doc.circle(500, 75, 40).fill('#cbd5e0');
    doc.fillColor('#ffffff').fontSize(12).text('LOGO', 482, 70);

    // Company Info
    doc.fillColor(textDark).fontSize(12).font('Helvetica-Bold').text('SnackZilla', 50, 110);
    doc.font('Helvetica').fontSize(10).fillColor(textGray)
       .text('Uttara, Dhaka-1230', 50, 125);

    // Details Grid
    const gridY = 180;
    
    // Bill To
    doc.fillColor(textDark).fontSize(10).font('Helvetica-Bold').text('BILL TO', 50, gridY);
    // Format full address
    const userAddress = orderData.user.address;
    const fullAddress = userAddress && typeof userAddress === 'object'
      ? `${userAddress.street}, ${userAddress.city}${userAddress.state ? `, ${userAddress.state}` : ''}, ${userAddress.postalCode}, ${userAddress.country}`
      : "Address not provided";

    doc.font('Helvetica').text(orderData.user.name || 'Customer', 50, gridY + 15);
    doc.fillColor(textGray).text(fullAddress, 50, gridY + 30, { width: 120 });
    if (orderData.user.phone) {
        doc.text(`Phone: ${orderData.user.phone}`, 50, doc.y + 5);
    }

    // Ship To
    // doc.fillColor(textDark).font('Helvetica-Bold').text('SHIP TO', 180, gridY);
    // doc.font('Helvetica').text(orderData.user.name || 'Customer', 180, gridY + 15);
    // doc.fillColor(textGray).text(fullAddress, 180, gridY + 30, { width: 120 });
    // if (orderData.user.phone) {
    //     doc.text(`Phone: ${orderData.user.phone}`, 180, doc.y + 5);
    // }

    // Invoice Info
    const infoX = 350;
    doc.fillColor(primaryBlue).font('Helvetica-Bold').text('INVOICE #', infoX, gridY);
    doc.text('INVOICE DATE', infoX, gridY + 20);
    doc.text('P.O.#', infoX, gridY + 40);
    doc.text('DUE DATE', infoX, gridY + 60);

    doc.fillColor(textDark).font('Helvetica')
       .text(orderData.transactionId || 'N/A', 500, gridY, { align: 'right' })
       .text(new Date(orderData.createdAt || Date.now()).toLocaleDateString(), 500, gridY + 20, { align: 'right' })
       .text(orderData.po || 'N/A', 500, gridY + 40, { align: 'right' })
       .text(orderData.dueDate || 'N/A', 500, gridY + 60, { align: 'right' });

    // Table Header
    const tableTop = 280;
    doc.rect(50, tableTop, 500, 20).fill('white'); // Clear background
    doc.strokeColor(accentOrange).lineWidth(2).moveTo(50, tableTop + 20).lineTo(550, tableTop + 20).stroke();
    
    doc.fillColor(primaryBlue).font('Helvetica-Bold').fontSize(10);
    doc.text('SL NO.', 50, tableTop + 5, { width: 40, align: 'center' });
    doc.text('IMAGE', 90, tableTop + 5, { width: 50, align: 'center' });
    doc.text('TITLE', 150, tableTop + 5);
    doc.text('QTY', 330, tableTop + 5, { width: 40, align: 'center' });
    doc.text('UNIT PRICE', 380, tableTop + 5, { width: 80, align: 'right' });
    doc.text('AMOUNT', 470, tableTop + 5, { width: 80, align: 'right' });

    // Table Body
    let y = tableTop + 35;
    orderData.foods.forEach((item: any, index: number) => {
      doc.fillColor(textDark).font('Helvetica');
      doc.text((index + 1).toString(), 50, y + 15, { width: 40, align: 'center' });
      
      // Draw image if available
      if (imageBuffers[index]) {
        try {
          doc.image(imageBuffers[index], 95, y, { width: 40, height: 40 });
        } catch (e) {
          doc.text('N/A', 90, y + 15, { width: 50, align: 'center' });
        }
      } else {
        doc.text('N/A', 90, y + 15, { width: 50, align: 'center' });
      }

      doc.text(item.food.name, 150, y + 15, { width: 170 });
      doc.text(item.quantity.toString(), 330, y + 15, { width: 40, align: 'center' });
      doc.text(item.food.price.toFixed(2), 380, y + 15, { width: 80, align: 'right' });
      doc.text((item.food.price * item.quantity).toFixed(2), 470, y + 15, { width: 80, align: 'right' });
      
      doc.strokeColor('#edf2f7').lineWidth(0.5).moveTo(50, y + 45).lineTo(550, y + 45).stroke();
      y += 55;
    });

    // Totals
    const totalsY = y + 10;
    doc.fillColor(textGray).fontSize(10);
    doc.text('Subtotal', 350, totalsY, { width: 100, align: 'right' });
    doc.text(orderData.totalPrice.toFixed(2), 460, totalsY, { width: 90, align: 'right' });

    doc.text(`Sales Tax 6.25%`, 350, totalsY + 20, { width: 100, align: 'right' });
    doc.text(orderData.tax.toFixed(2), 460, totalsY + 20, { width: 90, align: 'right' });

    doc.fillColor(primaryBlue).fontSize(14).font('Helvetica-Bold');
    doc.text('TOTAL', 350, totalsY + 45, { width: 100, align: 'right' });
    doc.text(`$${orderData.grandAmount.toFixed(2)}`, 460, totalsY + 45, { width: 90, align: 'right' });

    // Signature
    doc.font('Times-Italic').fontSize(30).fillColor('#000000').text(orderData.user.name || 'Customer', 350, totalsY + 100, { align: 'right' });

    // Footer
    const footerY = 750;
    doc.fillColor(primaryBlue).font('Helvetica-Bold').fontSize(20).text('Thank you', 20, footerY, {align: 'center'});
    
    // doc.strokeColor(primaryBlue).lineWidth(1).moveTo(300, footerY).lineTo(300, footerY + 80).stroke();
    
    // doc.fillColor(accentOrange).fontSize(10).font('Helvetica-Bold').text('TERMS & CONDITIONS', 315, footerY);
    // doc.fillColor(textDark).font('Helvetica').fontSize(8)
    //    .text('Payment is due within 15 days', 315, footerY + 15)
    //    .text('Please make checks payable to: SnackZilla', 315, footerY + 30);

    doc.end();
  });
};

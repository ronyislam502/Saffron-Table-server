import { TOrder } from "../modules/order/order.interface";
import { TUser } from "../modules/user/user.interface";


export const generateInvoiceHTML = (order: TOrder, customer: TUser) => {
  const { foods, totalPrice, tax, grandAmount, transactionId,  } = order;
  const date = new Date(order?.createdAt || Date.now()).toLocaleDateString();
    
    const fullAddress = customer?.address 
      ? `${customer.address.street}, ${customer.address.city}${customer.address.state ? `, ${customer.address.state}` : ''}, ${customer.address.postalCode}, ${customer.address.country}`
      : "Address not provided";

  const foodItems = foods
    .map(
      (item: any, index: number) => `
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; text-align: center; vertical-align: top;">${index + 1}</td>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; vertical-align: top; text-align: center;">
            <img src="${item.food.image}" alt="${item.food.name}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid #edf2f7;"/>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; vertical-align: top;">
            <div style="font-weight: 700; color: #1a202c; margin-bottom: 4px;">${item.food.name}</div>
            ${item.food.description ? `<div style="font-size: 12px; color: #718096; max-width: 400px;">${item.food.description}</div>` : ""}
            ${item.food.category?.name ? `<div style="font-size: 11px; color: #a0aecb; margin-top: 4px; text-transform: uppercase; letter-spacing: 1px;">${item.food.category.name}</div>` : ""}
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; text-align: center; vertical-align: top;">${item.quantity}</td>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; text-align: right; vertical-align: top;">${item.food.price.toFixed(2)}</td>
        <td style="padding: 12px 0; border-bottom: 1px solid #edf2f7; text-align: right; vertical-align: top; font-weight: 700;">${(item.food.price * item.quantity).toFixed(2)}</td>
      </tr>
    `
    )
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Dancing+Script:wght@700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
            color: #1a202c;
            line-height: 1.5;
            margin: 0;
            padding: 40px;
            background-color: #fff;
        }
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 40px;
        }
        .invoice-title {
            font-size: 64px;
            font-weight: 900;
            color: #1e3a8a;
            margin: 0;
            text-transform: uppercase;
            letter-spacing: -2px;
        }
        .logo {
            width: 100px;
            height: 100px;
            background-color: #cbd5e0;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-weight: bold;
            font-size: 20px;
        }
        .company-info {
            margin-bottom: 40px;
        }
        .company-name {
            font-weight: 700;
            font-size: 18px;
            margin-bottom: 4px;
        }
        .address {
            color: #4a5568;
            font-size: 14px;
        }
        .details-grid {
            display: flex;
            justify-content: space-between;
            margin-bottom: 40px;
            gap: 20px;
        }
        .detail-item {
            flex: 1;
        }
        .detail-label {
            font-weight: 700;
            font-size: 14px;
            text-transform: uppercase;
            color: #1a202c;
            margin-bottom: 8px;
        }
        .detail-value {
            font-size: 14px;
            color: #1a202c;
        }
        .table-container {
            margin-bottom: 40px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
        }
        th {
            text-transform: uppercase;
            font-size: 14px;
            font-weight: 700;
            padding: 12px 0;
            border-bottom: 3px solid #f97316;
            text-align: left;
            color: #1e3a8a;
        }
        .totals-section {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            margin-top: 20px;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            width: 250px;
            padding: 4px 0;
            font-size: 14px;
        }
        .grand-total {
            font-size: 24px;
            font-weight: 900;
            color: #1e3a8a;
            margin-top: 10px;
            border-top: none;
        }
        .signature-container {
            margin-top: 60px;
            text-align: right;
        }
        .signature {
            font-family: 'Dancing Script', cursive;
            font-size: 48px;
            color: #000;
            margin-bottom: 0;
        }
        .footer {
            margin-top: 100px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
        }
        .thank-you {
            font-family: 'Dancing Script', cursive;
            font-size: 64px;
            color: #1e3a8a;
            margin: 0;
        }
        .terms {
            border-left: 2px solid #1e3a8a;
            padding-left: 20px;
            font-size: 12px;
        }
        .terms-title {
            color: #f97316;
            font-weight: 700;
            text-transform: uppercase;
            margin-bottom: 8px;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="invoice-title">Invoice</h1>
        <div class="logo">LOGO</div>
    </div>

    <div class="company-info">
        <div class="company-name">SnackZilla</div>
        <div class="address">
            Uttara, Dhaka-1230
        </div>
    </div>

    <div class="details-grid">
        <div class="detail-item">
            <div class="detail-label">Bill To</div>
            <div class="detail-value">
                <strong>${customer?.name}</strong><br>
                ${fullAddress}<br>
                ${customer?.phone ? `Phone: ${customer.phone}` : ''}
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label">Ship To</div>
            <div class="detail-label" style="opacity: 0;">.</div>
            <div class="detail-value">
                <strong>${customer?.name}</strong><br>
                ${fullAddress}<br>
                ${customer?.phone ? `Phone: ${customer.phone}` : ''}
            </div>
        </div>
        <div class="detail-item">
            <div class="detail-label" style="text-align: right;">Invoice #</div>
            <div class="detail-value" style="text-align: right;">${transactionId}</div>
            <div class="detail-label" style="margin-top: 15px; text-align: right;">Invoice Date</div>
            <div class="detail-value" style="text-align: right;">${date}</div>
        </div>
        <div class="detail-item">
            <div class="detail-label" style="text-align: right;">P.O.#</div>
            <div class="detail-value" style="text-align: right;">${order?.po || "N/A"}</div>
            <div class="detail-label" style="margin-top: 15px; text-align: right;">Due Date</div>
            <div class="detail-value" style="text-align: right;">${order?.dueDate || "N/A"}</div>
        </div>
    </div>

    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th style="width: 8%; text-align: center;">SL No.</th>
                    <th style="width: 12%; text-align: center;">Image</th>
                    <th style="width: 35%;">Title</th>
                    <th style="width: 10%; text-align: center;">Qty</th>
                    <th style="width: 17%; text-align: right;">Unit Price</th>
                    <th style="width: 18%; text-align: right;">Amount</th>
                </tr>
            </thead>
            <tbody>
                ${foodItems}
            </tbody>
        </table>
    </div>

    <div class="totals-section">
        <div class="total-row">
            <span>Subtotal</span>
            <span>$${totalPrice.toFixed(2)}</span>
        </div>
        <div class="total-row">
            <span>Sales Tax 6.25%</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="total-row grand-total">
            <span>TOTAL</span>
            <span>$${grandAmount.toFixed(2)}</span>
        </div>
    </div>

    <div class="signature-container">
        <p class="signature">${customer?.name}</p>
    </div>

    <div class="footer">
        <h2 class="thank-you">Thank you</h2>
        <div class="terms">
            <div class="terms-title">Terms & Conditions</div>
            <p style="margin: 2px 0;">Payment is due within 15 days</p>
            <p style="margin: 2px 0;">Please make checks payable to: East Repair Inc.</p>
        </div>
    </div>
</body>
</html>
  `;
};

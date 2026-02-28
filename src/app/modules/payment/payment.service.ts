import sendEmail from "../../utilities/sendEmail";
import {
  paymentEmailTemplate,
  paymentSuccessTemplate,
} from "../../utilities/template";
import { ORDER_STATUS, PAYMENT_STATUS, TOrder } from "../order/order.interface";
import { Order } from "../order/order.model";
import { User } from "../user/user.model";
import { verifyPayment } from "./payment.utils";
import { generateInvoicePDF } from "../order/order.utils";
import { uploadToCloudinary } from "../../config/cloudinary.config";

const confirmPaymentIntoDB = async (transactionId: string, status: string) => {
  let order;

  try {
    const verifiedRes = await verifyPayment(transactionId);

    if (verifiedRes && verifiedRes?.pay_status === "Successful") {
      order = await Order.findOneAndUpdate(
        { transactionId },
        {
          paymentStatus: PAYMENT_STATUS.PAID,
          status: ORDER_STATUS.UNSHIPPED,
        },
        { new: true, runValidators: true }
      )
        .populate("user", "name email address phone")
        .populate({ path: "foods.food", select: "name price image" });

      if (order?.user) {
        const customer: any = await User.findById(order?.user);
        
        // Generate PDF Buffer
        const pdfBuffer = await generateInvoicePDF(order);
        
        // Upload to Cloudinary
        const uploadResult = await uploadToCloudinary(pdfBuffer, `invoice_${transactionId}`);
        
        // Save Link to Order
        await Order.findByIdAndUpdate(order._id, { invoiceLink: uploadResult.secure_url });
        order.invoiceLink = uploadResult.secure_url;

        const emailHtml = await paymentEmailTemplate(order as any);
        sendEmail(customer?.email as string, "Payment success", emailHtml);
      }
    }
  } catch (error) {
    console.error("Payment confirmation error:", error);
  }

  return paymentSuccessTemplate(status, order as TOrder);
};

export const PaymentServices = {
  confirmPaymentIntoDB,
};

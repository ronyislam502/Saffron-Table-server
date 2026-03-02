import { Router } from "express";
import { OrderControllers } from "./order.controller";

const router = Router();

router.post("/create-order", OrderControllers.createOrder);

router.get("/", OrderControllers.allOrders);

router.get("/pending", OrderControllers.pendingOrders);

router.get("/unshipped", OrderControllers.unshippedOrders);

router.get("/shipped", OrderControllers.shippedOrders);

router.get("/cancel", OrderControllers.cancelOrders);

router.get("/delivered", OrderControllers.deliveredOrders);

router.get("/my-orders/:email", OrderControllers.myOrders);

router.get("/order/:id", OrderControllers.singleOrder);

// router.patch("/update/:id", OrderControllers.updateOrder);


export const OrderRoutes = router;

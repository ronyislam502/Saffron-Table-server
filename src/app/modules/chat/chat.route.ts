import { Router } from "express";
import { ChatControllers } from "./chat.controller";

const router = Router();

router.post("/get-chat", ChatControllers.createOrGetChat);
router.post("/send-message", ChatControllers.sendMessage);
router.get("/messages/:chatId", ChatControllers.getMessages);
router.get("/all-chats", ChatControllers.getAllChats);

export const ChatRoutes = router;

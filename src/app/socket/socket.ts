import { Server, Socket } from "socket.io";
import { ChatServices } from "../modules/chat/chat.service";

export const chatSocket = (io: Server) => {
  io.on("connection", (socket: Socket) => {
    console.log("User connected:", socket.id);

    // Join a chat room
    socket.on("joinRoom", async ({ chatId }: { chatId: string }) => {
      console.log(`Socket ${socket.id} joining room: ${chatId}`);
      socket.join(chatId);
    });

    // Leave a chat room
    socket.on("leaveRoom", async ({ chatId }: { chatId: string }) => {
      console.log(`Socket ${socket.id} leaving room: ${chatId}`);
      socket.leave(chatId);
    });

    // Send a message
    socket.on(
      "sendMessage",
      async (data: { chatId: string; senderId: string; content: string }) => {
        console.log(`Message received for ${data.chatId} from ${data.senderId}: ${data.content}`);
        const message = await ChatServices.sendMessage(
          data.chatId,
          data.senderId,
          data.content
        );
        if (message) {
          console.log(`Message saved and emitting to room ${data.chatId}`);
          // Ensure chatId is a string in the emitted object for robust client comparison
          const emitData = { ...message.toObject(), chatId: String(message.chatId) };
          io.to(data.chatId).emit("receiveMessage", emitData);
        }
      }
    );

    // Edit message
    socket.on(
      "editMessage",
      async (data: {
        messageId: string;
        senderId: string;
        newContent: string;
      }) => {
        const updatedMessage = await ChatServices.editMessage(
          data.messageId,
          data.senderId,
          data.newContent
        );
        if (updatedMessage) {
          const roomId = updatedMessage.chatId.toString();
          const emitData = { ...updatedMessage.toObject(), chatId: roomId };
          io.to(roomId).emit("messageEdited", emitData);
        }
      }
    );

    // Fetch messages for a chat
    socket.on("getMessages", async ({ chatId }) => {
      console.log(`Fetching messages for chatId: ${chatId}`);
      const messages = await ChatServices.getMessagesByChatId(chatId);
      console.log(`Found ${messages.length} messages, emitting to socket ${socket.id}`);
      socket.emit("chatMessages", messages);
    });

    socket.on("disconnect", () => console.log("User disconnected:", socket.id));
  });
};

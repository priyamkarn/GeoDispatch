import { WebSocketServer } from "ws";
import { redisClient } from "./redis.js";

const wss = new WebSocketServer({ port: 8080 });

export const clients = new Map();

wss.on("connection", (ws) => {
  console.log("New client connected");

  
  ws.on("message", async (message) => {
    try {
      const parsedMessage = JSON.parse(message.toString());

      console.log("Received:", parsedMessage);

      
      if (parsedMessage.type === "register") {
        const { userId, role } = parsedMessage;

        ws.userId = userId;
        ws.role = role;

        clients.set(userId.toString(), ws);

        await redisClient.set(
          `socket:${userId}`,
          "online"
        );

        console.log(`${role} connected: ${userId}`);

        ws.send(
          JSON.stringify({
            type: "registered",
            message: "Connected successfully",
          })
        );
      }
      if (
        parsedMessage.type ===
        "requestAcceptedbydriver"
      ) {
        const {
          riderId,
          driverId,
          bookingId,
        } = parsedMessage;

        console.log(
          `Driver ${driverId} accepted booking`
        );

        const riderOnline = await redisClient.get(
          `socket:${riderId}`
        );

        if (!riderOnline) {
          console.log("Rider offline");
          return;
        }

        const riderSocket = clients.get(
          riderId.toString()
        );

        if (
          riderSocket &&
          riderSocket.readyState === 1
        ) {
          riderSocket.send(
            JSON.stringify({
              type: "bookingAccepted",
              bookingId,
              driverId,
              message:
                "Driver accepted your booking",
            })
          );

          console.log(
            "Acceptance event sent to rider"
          );
        }
      }

      if (
        parsedMessage.type ===
        "driverLocationUpdate"
      ) {
        const {
          driverId,
          longitude,
          latitude,
        } = parsedMessage;

        await redisClient.geoAdd(
          "driverLocations",
          {
            longitude,
            latitude,
            member: driverId.toString(),
          }
        );

        console.log(
          `Updated location for driver ${driverId}`
        );
      }
    } catch (err) {
      console.log("WebSocket Error:", err.message);
    }
  });


  ws.on("close", async () => {
    try {
      if (ws.userId) {
        clients.delete(ws.userId.toString());

        await redisClient.del(
          `socket:${ws.userId}`
        );

        if (ws.role === "driver") {
          await redisClient.zRem(
            "driverLocations",
            ws.userId.toString()
          );
        }

        console.log(
          `Disconnected: ${ws.userId}`
        );
      }
    } catch (err) {
      console.log("Disconnect error:", err);
    }
  });


  ws.on("error", (err) => {
    console.log("Socket Error:", err.message);
  });
});

console.log("WebSocket server running on port 8080");
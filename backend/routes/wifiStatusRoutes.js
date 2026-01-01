import express from "express";
import { dynamo } from "../config/aws.js";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

const router = express.Router();

/**
 * Called when WiFi disconnects / reconnects
 */
router.post("/status", async (req, res) => {
  const { thingName, status, reason } = req.body;

  await dynamo.send(new PutCommand({
    TableName: "DeviceWifiHistory",
    Item: {
      thingName,
      status, // CONNECTED / DISCONNECTED
      reason,
      timestamp: Date.now()
    }
  }));

  res.json({ message: "WiFi status stored" });
});

export default router;

import { dynamo } from "../config/aws.js";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

/**
 * This simulates:
 * - Hotspot connected
 * - WiFi credentials passed to sensor
 */
export async function provisionWifi({
  thingName,
  ssid,
  password
}) {
  await dynamo.send(new PutCommand({
    TableName: "DeviceWifi",
    Item: {
      thingName,
      ssid,
      password, // 🔒 you can encrypt later
      status: "PROVISIONED",
      timestamp: Date.now()
    }
  }));

  return {
    message: "WiFi credentials stored and sent to device",
    thingName,
    ssid
  };
}

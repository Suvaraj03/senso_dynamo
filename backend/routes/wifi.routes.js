// const router = require("express").Router();
// const {
//   updateWifiStatus,
//   getWifiStatus,
// } = require("../controllers/wifi.controller");

// router.post("/status", updateWifiStatus); // ESP32 reports success
// router.get("/status/:deviceId", getWifiStatus); // Web page polls this

// module.exports = router;


import express from "express";
import { provisionWifi } from "../services/wifiService.js";

const router = express.Router();

/**
 * Mobile / Router / Sensor simulator calls this
 * after hotspot connection
 */
router.post("/provision", async (req, res) => {
  try {
    const { thingName, ssid, password } = req.body;

    if (!thingName || !ssid || !password) {
      return res.status(400).json({ error: "Missing WiFi details" });
    }

    const result = await provisionWifi({ thingName, ssid, password });
    res.json(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

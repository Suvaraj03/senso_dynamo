import {
  getLatestTelemetry,
  getTelemetryHistory,
  getAlerts
} from "../services/deviceData.service.js";

export const latestTelemetry = async (req, res) => {
  try {
    const { thingName } = req.params;
    const data = await getLatestTelemetry(thingName);

    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch latest telemetry" });
  }
};

export const telemetryHistory = async (req, res) => {
  try {
    const { thingName } = req.params;
    const { from, to } = req.query;

    if (!from || !to) {
      return res.status(400).json({
        error: "from and to timestamps required"
      });
    }

    const data = await getTelemetryHistory(thingName, from, to);
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch telemetry history" });
  }
};

export const alerts = async (req, res) => {
  try {
    const { thingName } = req.params;
    const data = await getAlerts(thingName);

    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch alerts" });
  }
};

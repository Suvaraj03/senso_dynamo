// const express = require("express");
// const { dynamo } = require("../config/aws");
// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");

// const router = express.Router();

// router.get("/:deviceId/telemetry", async (req, res) => {
//   try {
//     const params = {
//       TableName: "TelemetryTable",
//       KeyConditionExpression: "deviceId = :d",
//       ExpressionAttributeValues: {
//         ":d": req.params.deviceId
//       }
//     };

//     const data = await dynamo.send(new QueryCommand(params));
//     res.json(data.Items);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// router.get("/:deviceId/alerts", async (req, res) => {
//   try {
//     const params = {
//       TableName: "AlertsTable",
//       KeyConditionExpression: "deviceId = :d",
//       ExpressionAttributeValues: {
//         ":d": req.params.deviceId
//       }
//     };

//     const data = await dynamo.send(new QueryCommand(params));
//     res.json(data.Items);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;


const express = require("express");
const { dynamo, iot } = require("../config/aws");
const { QueryCommand, PutCommand } = require("@aws-sdk/lib-dynamodb");
const {
  CreateThingCommand,
  CreateKeysAndCertificateCommand,
  AttachPolicyCommand,
  AttachThingPrincipalCommand
} = require("@aws-sdk/client-iot");
const { randomUUID } = require("crypto");

const router = express.Router();

/* =========================
   EXISTING ROUTES (UNCHANGED)
   ========================= */

router.get("/:deviceId/telemetry", async (req, res) => {
  try {
    const params = {
      TableName: "TelemetryTable",
      KeyConditionExpression: "deviceId = :d",
      ExpressionAttributeValues: {
        ":d": req.params.deviceId
      }
    };

    const data = await dynamo.send(new QueryCommand(params));
    res.json(data.Items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:deviceId/alerts", async (req, res) => {
  try {
    const params = {
      TableName: "AlertsTable",
      KeyConditionExpression: "deviceId = :d",
      ExpressionAttributeValues: {
        ":d": req.params.deviceId
      }
    };

    const data = await dynamo.send(new QueryCommand(params));
    res.json(data.Items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================
   NEW ROUTE: DEVICE PROVISION
   ========================= */

router.post("/provision", async (req, res) => {
  try {
    const { macAddress, wifiPassword } = req.body;

    if (!macAddress || !wifiPassword) {
      return res.status(400).json({ error: "macAddress and wifiPassword required" });
    }

    // 1️⃣ Generate deviceId & thingName
    const deviceId = randomUUID();
    const thingName = `device-${deviceId}`;

    // 2️⃣ Create IoT Thing
    await iot.send(new CreateThingCommand({ thingName }));

    // 3️⃣ Create certificate
    const cert = await iot.send(
      new CreateKeysAndCertificateCommand({ setAsActive: true })
    );

    // 4️⃣ Attach IoT policy
    await iot.send(new AttachPolicyCommand({
      policyName: "senso_device_policy",
      target: cert.certificateArn
    }));

    // 5️⃣ Attach cert to thing
    await iot.send(new AttachThingPrincipalCommand({
      thingName,
      principal: cert.certificateArn
    }));

    // 6️⃣ Store device metadata
    await dynamo.send(new PutCommand({
      TableName: "Devices",
      Item: {
        deviceId,
        macAddress,
        wifiPassword,
        thingName,
        certificateArn: cert.certificateArn,
        status: "PROVISIONED",
        createdAt: new Date().toISOString()
      }
    }));

    // 7️⃣ Return certs to device (ONE TIME)
    res.json({
      deviceId,
      thingName,
      certificates: {
        certificatePem: cert.certificatePem,
        privateKey: cert.keyPair.PrivateKey
      }
    });

  } catch (err) {
    console.error("Provision error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

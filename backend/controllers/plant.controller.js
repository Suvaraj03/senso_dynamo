const PlantService = require("../services/plant.service");
const DeviceModel = require("../models/device.model.js"); // optional (can migrate later)
require("dotenv").config();

/* ================= THIRD-PARTY HELPERS ================= */

async function callGeminiIdentify(base64Image) {
  const res = await fetch(process.env.GEMINI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GEMINI_API_KEY}`,
    },
    body: JSON.stringify({
      prompt: `
      Identify the plant and return JSON with:
      plantName, scientificName, careInstructions, description
      `,
      image: base64Image,
    }),
  });
  return res.json();
}

async function callGeminiDisease(base64Image) {
  const res = await fetch(process.env.GEMINI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GEMINI_API_KEY}`,
    },
    body: JSON.stringify({
      prompt: `
      Detect plant disease and return JSON:
      diseaseName, cause, treatment, prevention
      `,
      image: base64Image,
    }),
  });
  return res.json();
}

/* ================= CONTROLLERS ================= */

/* Health */
exports.getPlantHealth = (_, res) => {
  res.json({ success: true, message: "Plant API working" });
};

/* Identify Plant (NO DB CHANGE) */
exports.identifyPlant = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image required" });
    }

    const base64Image = req.file.buffer.toString("base64");

    /* Try Plant.id */
    try {
      const plantIdRes = await fetch(process.env.PLANT_ID_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Api-Key": process.env.PLANT_ID_API_KEY,
        },
        body: JSON.stringify({
          images: [base64Image],
          classification_level: "species",
        }),
      });

      const data = await plantIdRes.json();
      const suggestion = data?.result?.classification?.suggestions?.[0];

      if (suggestion && suggestion.probability > 0.5) {
        return res.json({
          success: true,
          source: "plant.id",
          data: {
            plantName: suggestion.name,
            confidence: suggestion.probability,
          },
        });
      }
    } catch {
      console.log("Plant.id failed, fallback to Gemini");
    }

    /* Gemini fallback */
    const gemini = await callGeminiIdentify(base64Image);
    if (!gemini?.plantName) {
      return res.json({ success: false, requireManual: true });
    }

    res.json({ success: true, source: "gemini", data: gemini });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================= SAVE PLANT ======================= */
/* 🔥 THIS IS YOUR CODE — DYNAMODB VERSION */
exports.savePlant = async (req, res) => {
  try {
    const { plantName } = req.body;
    if (!plantName) {
      return res.status(400).json({ success: false, message: "plantName required" });
    }

    let imageData = null;
    if (req.file) {
      imageData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    }

    const plant = await PlantService.createPlant({
      ...req.body,
      userId: req.user.id,
      image: imageData,
    });

    res.status(201).json({ success: true, data: plant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================= GET MY PLANTS ======================= */
exports.getMyPlants = async (req, res) => {
  try {
    const plants = await PlantService.getPlantsByUser(req.user.id);
    res.json({ success: true, data: plants });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================= GET PLANT BY ID ======================= */
exports.getPlantById = async (req, res) => {
  try {
    const plant = await PlantService.getPlantById(
      req.user.id,
      req.params.id
    );

    if (!plant) {
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    res.json({ success: true, data: plant });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================= DELETE PLANT ======================= */
exports.deletePlant = async (req, res) => {
  try {
    await PlantService.deletePlant(req.user.id, req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

/* ======================= SCAN PLANT HEALTH ======================= */
exports.scanPlantHealth = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image required" });
    }

    const base64Image = req.file.buffer.toString("base64");

    const gemini = await callGeminiDisease(base64Image);
    res.json({ success: true, source: "gemini", data: gemini });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

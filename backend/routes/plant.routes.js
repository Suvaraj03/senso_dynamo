const express = require("express");
const router = express.Router();
const multer = require("multer");
const {
  getPlantHealth,
  identifyPlant,
  savePlant,
  scanPlantHealth,
  getMyPlants,
  getPlantById,
  deletePlant,
} = require("../controllers/plant.controller.js");
const { verifyToken } = require("../middleware/auth.middleware");

// Multer configuration for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files allowed"), false);
    }
  },
});

/* =============================================
   PLANT ROUTES (DynamoDB Version)
============================================= */

// Health check
router.get("/health", getPlantHealth);

// Identify plant (Plant.id / Gemini)
router.post("/identify", verifyToken, upload.single("image"), identifyPlant);

// Save plant
router.post("/save", verifyToken, upload.single("image"), savePlant);

// Scan plant for diseases
router.post("/:plantId/health-scan", verifyToken, upload.single("image"), scanPlantHealth);

// Get all plants for logged-in user
router.get("/my-plants", verifyToken, getMyPlants);

// Get single plant
router.get("/:id", verifyToken, getPlantById);

// Delete plant
router.delete("/:id", verifyToken, deletePlant);

module.exports = router;

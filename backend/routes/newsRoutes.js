const express = require("express");
const router = express.Router();

const {
  testAPI,
  predictNews,
  getHistory,
  deleteHistory,
  getStats,
} = require("../controllers/newsController");

router.get("/test", testAPI);
router.post("/predict", predictNews);
router.get("/history", getHistory);
router.get("/stats", getStats);
router.delete("/history/:id", deleteHistory);

module.exports = router;
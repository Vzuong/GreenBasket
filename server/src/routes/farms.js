const router = require("express").Router();
const { pool } = require("../db");

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM farms ORDER BY created_at DESC");
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});

module.exports = router;

const { requireAuth } = require("../middleware/auth");

const router = require("express").Router();
const { pool } = require("../db");

// List
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, p.name AS combo_name, p.price AS combo_price
       FROM subscriptions s
       JOIN products p ON p.id = s.combo_id
       ORDER BY s.created_at DESC`
    );
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});

// Create
router.post("/", requireAuth,async (req, res) => {
  try {
    const { id, comboId, startDate, dows, note } = req.body;

    if (!id || !comboId || !startDate || !Array.isArray(dows) || dows.length === 0) {
      return res.status(400).json({ error: "VALIDATION", detail: "Thiếu id/comboId/startDate/dows" });
    }

    await pool.query(
        `INSERT INTO subscriptions (id, combo_id, start_date, dows, note, status)
         VALUES (?, ?, ?, ?, ?, 'active')`,
        [id, comboId, startDate, JSON.stringify(dows), note || null]
      );
      

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});

// Update status (active/paused/canceled)
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    if (!["active", "paused", "canceled"].includes(status)) {
      return res.status(400).json({ error: "VALIDATION", detail: "status không hợp lệ" });
    }

    const [r] = await pool.query("UPDATE subscriptions SET status=? WHERE id=?", [status, id]);
    if (r.affectedRows === 0) return res.status(404).json({ error: "NOT_FOUND" });

    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});

module.exports = router;

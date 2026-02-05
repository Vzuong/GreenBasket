const router = require("express").Router();
const { pool } = require("../db");

// GET /api/products?category=rau-an-la&q=kale&brand=EcoLeaf&isSubscription=1&farm_id=FARM_MB_03&season=Đông
router.get("/", async (req, res) => {
  try {
    const { category, q, brand, isSubscription, farm_id, season } = req.query;

    const where = [];
    const params = [];

    if (category) {
      where.push("p.category = ?");
      params.push(category);
    }

    if (brand) {
      where.push("p.brand = ?");
      params.push(brand);
    }

    if (typeof isSubscription !== "undefined") {
      where.push("p.is_subscription = ?");
      params.push(Number(isSubscription) ? 1 : 0);
    }

    if (q) {
      where.push("LOWER(p.name) LIKE ?");
      params.push(`%${String(q).toLowerCase()}%`);
    }

    // ✅ LỌC THEO TRANG TRẠI
    if (farm_id) {
      where.push("p.farm_id = ?");
      params.push(farm_id);
    }

    // ✅ LỌC THEO MÙA (JSON)
    if (season && season !== "all") {
      where.push(`
        (
          JSON_CONTAINS(p.season, JSON_QUOTE(?))
          OR JSON_CONTAINS(p.season, JSON_QUOTE('Quanh năm'))
        )
      `);
      params.push(season);
    }

    const sql = `
      SELECT
        p.*,
        f.name AS farm_name,
        f.location AS farm_location
      FROM products p
      JOIN farms f ON f.id = p.farm_id
      ${where.length ? "WHERE " + where.join(" AND ") : ""}
      ORDER BY p.created_at DESC
    `;

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});


module.exports = router;

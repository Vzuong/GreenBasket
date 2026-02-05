const router = require("express").Router();
const { pool } = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function makeId(prefix="u"){
  return prefix + "_" + Math.random().toString(16).slice(2);
}

router.post("/register", async (req, res) => {
  try {
    const { email, phone, password, password2 } = req.body;

    if (!email || !phone || !password || !password2) {
      return res.status(400).json({ error: "VALIDATION", detail: "Thiếu email/phone/password/password2" });
    }
    if (password !== password2) {
      return res.status(400).json({ error: "VALIDATION", detail: "Mật khẩu nhập lại không khớp" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "VALIDATION", detail: "Mật khẩu tối thiểu 6 ký tự" });
    }

    const id = makeId("u");
    const password_hash = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (id, email, phone, password_hash) VALUES (?, ?, ?, ?)",
      [id, String(email).toLowerCase(), phone, password_hash]
    );

    return res.json({ ok: true });
  } catch (e) {
    // email trùng
    if (String(e.message || "").toLowerCase().includes("duplicate")) {
      return res.status(409).json({ error: "DUPLICATE", detail: "Email đã tồn tại" });
    }
    return res.status(500).json({ error: "DB_ERROR", detail: e.message });
  }
});

router.post("/login", async (req, res) => {
    try {
      const { email, password } = req.body;
  
      if (!email || !password) {
        return res.status(400).json({ error: "VALIDATION", detail: "Thiếu email/password" });
      }
  
      const [rows] = await pool.query(
        "SELECT * FROM users WHERE email = ? LIMIT 1",
        [String(email).toLowerCase()]
      );
      const user = rows[0];
      if (!user) return res.status(401).json({ error: "AUTH", detail: "Sai email hoặc mật khẩu" });
  
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) return res.status(401).json({ error: "AUTH", detail: "Sai email hoặc mật khẩu" });
  
      const token = jwt.sign(
        { uid: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
      );
  
      res.json({
        ok: true,
        token,
        user: { id: user.id, email: user.email, phone: user.phone }
      });
    } catch (e) {
      res.status(500).json({ error: "SERVER_ERROR", detail: e.message });
    }
  });
  

module.exports = router;

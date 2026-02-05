const jwt = require("jsonwebtoken");

function requireAuth(req, res, next){
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if(!token) return res.status(401).json({ error:"AUTH", detail:"Chưa đăng nhập" });

  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  }catch(e){
    return res.status(401).json({ error:"AUTH", detail:"Token không hợp lệ/hết hạn" });
  }
}

module.exports = { requireAuth };

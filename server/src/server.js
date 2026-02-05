console.log(">>> SERVER FILE LOADED <<<");

require("dotenv").config();
const express = require("express");
const cors = require("cors");

const productsRoute = require("./routes/products");
const farmsRoute = require("./routes/farms");
const subsRoute = require("./routes/subscriptions");
const authRoute = require("./routes/auth");


const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    name: "GreenBasket API",
    time: new Date().toISOString()
  });
});

app.use("/api/products", productsRoute);
app.use("/api/farms", farmsRoute);
app.use("/api/subscriptions", subsRoute);
app.use("/api/auth", authRoute);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ GreenBasket API running at http://localhost:${PORT}`);
});

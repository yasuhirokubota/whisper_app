import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, "data.json");

const loadData = () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return {};
  }
};

const saveData = (data) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
};

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// GET /api/kv/:key — キーの値を返す
app.get("/api/kv/:key", (req, res) => {
  const data = loadData();
  const value = Object.prototype.hasOwnProperty.call(data, req.params.key)
    ? data[req.params.key]
    : null;
  res.json({ value });
});

// PUT /api/kv/:key — キーに値をセット（value=null で削除）
app.put("/api/kv/:key", (req, res) => {
  const data = loadData();
  const { value } = req.body;
  if (value === null || value === undefined) {
    delete data[req.params.key];
  } else {
    data[req.params.key] = value;
  }
  saveData(data);
  res.json({ ok: true });
});

// GET /api/health
app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`Whisper backend  →  http://localhost:${PORT}`);
});

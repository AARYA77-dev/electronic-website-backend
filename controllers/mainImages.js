const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const UPLOAD_DIR = path.resolve(__dirname, "..", "..", "public");
const ALLOWED_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".avif",
]);

async function uploadMainImage(req, res) {
  if (!req.files || Object.keys(req.files).length === 0 || !req.files.uploadedFile) {
    return res.status(400).json({ message: "Nema otpremljenih fajlova" });
  }

  // Get file from a request
  const uploadedFile = req.files.uploadedFile;

  if (Array.isArray(uploadedFile) || typeof uploadedFile.name !== "string") {
    return res.status(400).json({ message: "Neispravan fajl" });
  }

  const rawName = uploadedFile.name;
  const safeName = path.basename(rawName);
  const ext = path.extname(safeName).toLowerCase();

  if (
    safeName.length === 0 ||
    safeName !== rawName ||
    safeName === "." ||
    safeName === ".." ||
    /[\\/\0]/.test(rawName) ||
    !ALLOWED_EXTENSIONS.has(ext)
  ) {
    return res.status(400).json({ message: "Neispravno ime ili tip fajla" });
  }

  let realUploadDir;
  try {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    realUploadDir = fs.realpathSync(UPLOAD_DIR);
  } catch (err) {
    return res.status(500).json({ message: "Greška prilikom pripreme direktorijuma" });
  }

  const destination = path.resolve(realUploadDir, safeName);
  if (!destination.startsWith(realUploadDir + path.sep)) {
    return res.status(400).json({ message: "Neispravna putanja fajla" });
  }

  try {
    const destStat = fs.lstatSync(destination);
    if (destStat.isSymbolicLink()) {
      return res.status(400).json({ message: "Neispravna putanja fajla" });
    }
  } catch (err) {
    if (err.code !== "ENOENT") {
      return res.status(500).json({ message: "Greška prilikom provere fajla" });
    }
  }

  // Using mv method for moving file to the directory on the server
  uploadedFile.mv(destination, (err) => {
    if (err) {
      return res.status(500).json({ message: "Greška prilikom otpremanja fajla" });
    }

    res.status(200).json({ message: "Fajl je uspešno otpremljen" });
  });
}

module.exports = {
  uploadMainImage,
};
const multer = require("multer");
const path = require("path");

// Configure Disk Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Specify the folder where files will be saved (make sure this folder exists in your project root)
    cb(null, "uploads/"); 
  },
  filename: (req, file, cb) => {
    // Create a unique filename using the current timestamp and original name to prevent collisions
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File Filter (Optional: restrict types if needed, e.g., only PDFs and images)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Only images, PDFs, and document files are allowed!"));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limit file size to 5MB
  fileFilter: fileFilter,
});

module.exports = upload;
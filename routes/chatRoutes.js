const router = require("express").Router();
const { getMessages, updateMessage, deleteMessage } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

router.get("/:userId", protect, getMessages);
router.put("/:id", protect, updateMessage);
router.delete("/:id", protect, deleteMessage);

module.exports = router;
const Message = require("../models/Message");

// Get chat history between logged-in user and another user
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params; // The other user's ID
    const currentUserId = req.user._id;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: userId },
        { sender: userId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// PUT /api/messages/:id or /api/chats/:id
const updateMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, message: textAlt } = req.body;
    const userId = req.user._id;

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Ensure only the sender can edit their own message
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized to edit this message" });
    }

    message.message = text || textAlt || message.message;
    if (message.text !== undefined) message.text = text || textAlt;
    message.isEdited = true;
    await message.save();

    return res.status(200).json({ message: "Message updated successfully", data: message });
  } catch (error) {
    return res.status(500).json({ message: "Error updating message", error: error.message });
  }
};

// DELETE /api/messages/:id or /api/chats/:id
const deleteMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const message = await Message.findById(id);

    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // Ensure only the sender can delete their message
    if (message.sender.toString() !== userId.toString()) {
      return res.status(403).json({ message: "Unauthorized to delete this message" });
    }

    await Message.findByIdAndDelete(id);

    return res.status(200).json({ message: "Message deleted successfully", id });
  } catch (error) {
    return res.status(500).json({ message: "Error deleting message", error: error.message });
  }
};

// Consolidate exports in one object
module.exports = {
  getMessages,
  updateMessage,
  deleteMessage,
};
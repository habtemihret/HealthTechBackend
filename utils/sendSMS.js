const africastalking = require("africastalking");

// Initialize Africa's Talking
const AT = africastalking({
  apiKey: process.env.AT_API_KEY,      // From your AT dashboard
  username: process.env.AT_USERNAME,   // Use "sandbox" for testing, or your live username
});

const sms = AT.SMS;

const sendSMS = async (options) => {
  try {
    const params = {
      to: [options.to], // Format requires an array of phone numbers (e.g., ['+251911223344'])
      message: options.message,
      // from: process.env.AT_SENDER_ID // Optional: alphanumeric sender ID if approved on AT
    };

    const response = await sms.send(params);
    console.log("Africa's Talking SMS response:", response);
    return response;
  } catch (error) {
    console.error("Error sending SMS via Africa's Talking:", error);
    throw error;
  }
};

module.exports = sendSMS;
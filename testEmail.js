require("dotenv").config();
const sendEmail = require("./utils/sendEmail");

const testSending = async () => {
  try {
    console.log("Attempting to send test email...");
    await sendEmail({
      email: "habtemihret29@gmail.com", // Or your test email
      subject: "HealthTech Test Email",
      html: "<h3>If you see this, Nodemailer is working properly!</h3>",
    });
    console.log("Test email sent successfully!");
  } catch (error) {
    console.error("Failed to send test email:", error);
  }
};

testSending();
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const sendOTP = async (destinationMail) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.UEMAIL,
      pass: process.env.UPASS,
    },
  });

  const generateOTP = () => {
    let otp = "";
    const num = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    for (let i = 0; i < 6; i++) {
      // Generate a random index from 0 to 9
      const randomIndex = Math.floor(Math.random() * num.length);

      // Append the number at the random index to the OTP
      otp += num[randomIndex];
    }

    return Number(otp); // Convert the generated OTP to a number
  };

  const otp = generateOTP(); // Call generateOTP function to get the OTP

  const mailOptions = {
    from: process.env.UEMAIL,
    to: destinationMail,
    subject: "OTP for Resetting Password",
    text: `Your OTP for resetting your password is: ${otp}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("OTP sent successfully!");
    return otp; // Return the OTP for further processing
  } catch (error) {
    console.error("Error sending OTP:", error);
    throw error; // Rethrow the error to be handled in the controller
  }
};

export { sendOTP };

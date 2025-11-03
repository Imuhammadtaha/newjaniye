import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// Function to send email notification
const sendMailToUser = async (email) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.UEMAIL,
      pass: process.env.UPASS,
    },
  });

  const mailOptions = {
    from: process.env.UEMAIL,
    to: email,
    subject: "Report Video Successfully",
    html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Subscription Confirmation</title>
    <style>
      body {
        font-family: Arial, sans-serif;
        margin: 0;
        padding: 0;
        background-color: #f4f4f4;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff;
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      }
      .header {
        background-color: #171d38;
        color: #ffffff;
        padding: 20px;
        text-align: center;
      }
      .content {
        padding: 20px;
      }
      .content h1 {
        color: #333333;
        font-size: 24px;
        margin-bottom: 10px;
      }
      .content p {
        color: #555555;
        line-height: 1.6;
      }
      .footer {
        background-color: #f4f4f4;
        text-align: center;
        padding: 10px;
        font-size: 12px;
        color: #777777;
      }
      .button {
        display: inline-block;
        padding: 10px 20px;
        color: #ffffff !important;
        background-color: #171d38;
        text-decoration: none;
        font-style: normal;
        color: white;
        text-decoration: none;
        border-radius: 5px;
        margin-top: 20px;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h2>Report Received!</h2>
      </div>
      <div class="content">
        <h1>Thank You for Reporting!</h1>
        <p>Hi there,</p>
        <p>
          Thank you for reporting the content on our platform. Our team will
          review the report and take appropriate action if necessary.
        </p>
        <p>
          If you have any questions or require further assistance, feel free to
          <a href="mailto:support@example.com">contact us</a>.
        </p>
      </div>
      <div class="footer">
        <p>© 2024 Infinity Waves. All rights reserved.</p>
      </div>
    </div>
  </body>
</html>`,
  };

  await transporter.sendMail(mailOptions);
};

export { sendMailToUser };

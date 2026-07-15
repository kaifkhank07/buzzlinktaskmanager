import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const mailConfig = {
    host: process.env.SMTP_HOST || "smtp.mailtrap.io",
    port: parseInt(process.env.SMTP_PORT || "2525"),
};

if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    mailConfig.auth = {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    };
}

const transporter = nodemailer.createTransport(mailConfig);

/**
 * Sends a password reset OTP email to a user.
 * @param {string} email - Destination email address.
 * @param {string} name - Recipient's name.
 * @param {string} otp - Plain OTP code.
 * @returns {Promise<any>}
 */
export const sendOtpEmail = async (email, name, otp) => {
    const fromName = process.env.SMTP_FROM_NAME || "Buzzlink Task Manager";
    const fromEmail = process.env.SMTP_FROM_EMAIL || "no-reply@buzzlink.com";

    const mailOptions = {
        from: `"${fromName}" <${fromEmail}>`,
        to: email,
        subject: "Password Reset OTP",
        html: `<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Password Reset OTP</title>
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9f9f9; color: #333; margin: 0; padding: 0;">
    <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; background-color: #ffffff; margin: 40px auto; border-radius: 8px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); overflow: hidden; border: 1px solid #e1e1e1;">
        <!-- Header -->
        <tr>
            <td style="background-color: #000000; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">${fromName}</h1>
            </td>
        </tr>
        <!-- Content -->
        <tr>
            <td style="padding: 40px 30px;">
                <p style="font-size: 16px; line-height: 1.5; margin: 0 0 20px 0; color: #555;">Hello ${name},</p>
                
                <p style="font-size: 16px; line-height: 1.5; margin: 0 0 20px 0; color: #555;">Your OTP for resetting your password is:</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <span style="display: inline-block; font-size: 32px; font-weight: 700; color: #000000; letter-spacing: 6px; padding: 15px 30px; background-color: #f4f4f5; border: 1px solid #e4e4e7; border-radius: 6px;">${otp}</span>
                </div>
                
                <p style="font-size: 16px; line-height: 1.5; margin: 0 0 10px 0; color: #555;">This OTP is valid for 10 minutes.</p>
                <p style="font-size: 16px; line-height: 1.5; margin: 0 0 30px 0; color: #e11d48; font-weight: 600;">Do not share this OTP with anyone.</p>
                
                <p style="font-size: 15px; line-height: 1.5; margin: 30px 0 0 0; color: #71717a; border-top: 1px solid #f4f4f5; padding-top: 20px;">
                    Regards,<br>
                    <strong>${fromName}</strong>
                </p>
            </td>
        </tr>
        <!-- Footer -->
        <tr>
            <td style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; font-size: 12px; color: #a1a1aa; border-top: 1px solid #f4f4f5;">
                This is an automated email. Please do not reply to this message.
            </td>
        </tr>
    </table>
</body>
</html>`
    };

    return await transporter.sendMail(mailOptions);
};

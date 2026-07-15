import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

/**
 * Encrypts a string using AES-256-CBC.
 * @param {string} text - Plain text to encrypt.
 * @param {string} secretKey - 32-byte secret key to use.
 * @returns {object} { encryptedText: string, iv: string }
 */
export const encrypt = (text, secretKey) => {
    if (!text || !secretKey) {
        return {
            encryptedText: "",
            iv: "",
        };
    }

    const iv = crypto.randomBytes(16);

    const cipher = crypto.createCipheriv(
        "aes-256-cbc",
        Buffer.from(secretKey),
        iv
    );

    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");

    return {
        encryptedText: encrypted,
        iv: iv.toString("hex"),
    };
};

/**
 * Decrypts a hex string using AES-256-CBC.
 * @param {string} encryptedText - Encrypted text in hex format.
 * @param {string} iv - Initialization vector in hex format.
 * @param {string} secretKey - 32-byte secret key to use.
 * @returns {string} Decrypted plain text.
 */
export const decrypt = (encryptedText, iv, secretKey) => {
    if (!encryptedText || !iv || !secretKey) return "";

    const decipher = crypto.createDecipheriv(
        "aes-256-cbc",
        Buffer.from(secretKey),
        Buffer.from(iv, "hex")
    );

    let decrypted = decipher.update(encryptedText, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
};

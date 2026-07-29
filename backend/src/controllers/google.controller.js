import { oauth2Client, SCOPES } from "../utils/googleClient.js";
import GoogleAccount from "../models/googleaccount.model.js";
import { google } from "googleapis";

export const connectGoogle = async (req, res) => {
    const url = oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: SCOPES,
        // state: req.user._id.toString(),
        state: req.user.userId.toString(),
    });

    res.json({
        success: true,
        url,
    });
};

export const googleCallback = async (req, res) => {
    try {
        const { code, state } = req.query;

        const { tokens } = await oauth2Client.getToken(code);

        oauth2Client.setCredentials(tokens);

        const oauth2 = google.oauth2({
            version: "v2",
            auth: oauth2Client,
        });

        const { data } = await oauth2.userinfo.get();

        await GoogleAccount.findOneAndUpdate(
            { user: state },
            {
                googleEmail: data.email,
                googleUserId: data.id,
                accessToken: tokens.access_token,
                refreshToken: tokens.refresh_token,
                expiryDate: new Date(tokens.expiry_date),
                isConnected: true,
            },
            {
                new: true,
                upsert: true,
            }
        );

        // res.redirect(`${process.env.FRONTEND_URL}/settings?google=connected`);
        res.redirect(`${process.env.FRONTEND_URL}/dashboard/profile?google=connected`);
    } catch (err) {
        // res.redirect(`${process.env.FRONTEND_URL}/settings?google=failed`);
        res.redirect(`${process.env.FRONTEND_URL}/dashboard/profile?google=failed`);
    }
};

export const getConnectionStatus = async (req, res) => {
    const account = await GoogleAccount.findOne({
        user: req.user.userId,
    });

    res.json({
        success: true,
        connected: !!account?.isConnected,
        email: account?.googleEmail || null,
    });
};

export const disconnectGoogle = async (req, res) => {
    await GoogleAccount.findOneAndDelete({
        user: req.user.userId,
    });

    res.json({
        success: true,
        message: "Google account disconnected.",
    });
};
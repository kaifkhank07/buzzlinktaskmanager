import { oauth2Client, SCOPES } from "../utils/googleClient.js";
import GoogleAccount from "../models/googleaccount.model.js";
import { google } from "googleapis";
import { syncExistingTasksToGoogle } from "../services/googleTask.service.js";

// ===========================
// Super Admin APIs
// ===========================

export const adminConnectGoogle = async (req, res) => {
    const url = oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: SCOPES,
        state: req.user.userId.toString(),
    });

    res.json({
        success: true,
        url,
    });
};

export const adminGoogleCallback = async (req, res) => {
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

        // Sync existing tasks to Google Tasks in the background
        syncExistingTasksToGoogle(state);

        res.redirect(`${process.env.FRONTEND_URL}/dashboard/profile?google=connected`);
    } catch (err) {
        res.redirect(`${process.env.FRONTEND_URL}/dashboard/profile?google=failed`);
    }
};

export const adminGetConnectionStatus = async (req, res) => {
    const account = await GoogleAccount.findOne({
        user: req.user.userId,
    });

    res.json({
        success: true,
        connected: !!account?.isConnected,
        email: account?.googleEmail || null,
    });
};

export const adminDisconnectGoogle = async (req, res) => {
    await GoogleAccount.findOneAndDelete({
        user: req.user.userId,
    });

    res.json({
        success: true,
        message: "Google account disconnected.",
    });
};


// ===========================
// Frontend APIs (Admin/Employee)
// ===========================

export const frontendConnectGoogle = adminConnectGoogle;
export const frontendGoogleCallback = adminGoogleCallback;
export const frontendGetConnectionStatus = adminGetConnectionStatus;
export const frontendDisconnectGoogle = adminDisconnectGoogle;
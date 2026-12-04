import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();

const isAllowedEnvFile = (file) => {
    const original = (file.originalname || "").toLowerCase();
    const base = path.basename(original);
    const ext = path.extname(original);

    if (base === ".env" || base.startsWith(".env.") || ext === ".env" || ext === ".txt") {
        return true;
    }

    return false;
};

const envMulter = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
    fileFilter: (req, file, cb) => {
        if (isAllowedEnvFile(file)) {
            return cb(null, true);
        }
        cb(new Error("Only .env files (e.g. .env, .env.local, .env.production) are supported."));
    },
});

export const uploadEnvFile = (req, res, next) => {
    envMulter.single("envFile")(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message || "Invalid .env file upload.",
            });
        }
        next();
    });
};

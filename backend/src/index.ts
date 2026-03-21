import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { logger } from "@utils/logger";
import { setupRoutes } from "@/routes";
import { errorHandler, tenantDetectionMiddleware, setTenantContextMiddleware } from "@modules/shared/middleware";
import { prisma } from "@config/database";
import { redisService, connectionPoolManager } from "@modules/shared/services";

const app = express();
const PORT = process.env.PORT || 3000;

// ========================
// MIDDLEWARE
// ========================
// Security middleware - but allow CORS headers to pass through
app.use(
  helmet({
    crossOriginResourcePolicy: false, // Allow CORS to set the policy
  })
);

// CORS - Support wildcard subdomains with port 3111
// Must be BEFORE static files to apply CORS headers to images
const corsOrigins = (process.env.CORS_ORIGINS || "http://localhost:3111,http://localhost:3000,http://admin.localhost:3111").split(",").map(o => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow no origin (mobile apps, desktop apps)
      if (!origin) {
        return callback(null, true);
      }

      // Check exact matches
      if (corsOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Check wildcard patterns (*.localhost:3111)
      const localhost3111Pattern = /^http:\/\/[a-zA-Z0-9\-]+\.localhost:3111$/;
      if (localhost3111Pattern.test(origin)) {
        return callback(null, true);
      }

      // Check localhost:3111 specifically
      if (origin === "http://localhost:3111" || origin === "http://127.0.0.1:3111") {
        return callback(null, true);
      }

      callback(new Error("CORS not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "X-Admin-Portal", "X-Tenant-Context", "X-Tenant-Subdomain", "X-Tenant-ID"],
  })
);

// Serve static files from public folder (after CORS so headers are included)
app.use(express.static("public"));

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// Logger middleware
app.use((req, _res, next) => {
  logger.debug(`${req.method} ${req.path}`);
  next();
});

// ========================
// HEALTH CHECK
// ========================
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    redis: redisService.isReady() ? "connected" : "disconnected",
  });
});

// ========================
// PUBLIC UPLOAD ENDPOINT (Before tenant detection)
// ========================
// Configure multer for logo uploads
const uploadsDir = path.join(process.cwd(), "public", "uploads", "logos");

// Create uploads directory if it doesn't exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req: any, _file: any, cb: any) => {
    cb(null, uploadsDir);
  },
  filename: (_req: any, file: any, cb: any) => {
    const ext = path.extname(file.originalname);
    const name = `${uuidv4()}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req: any, file: any, cb: any) => {
    const allowed = ["image/png", "image/jpeg", "image/gif", "image/webp"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
    }
  },
});

// Upload logo endpoint (public, no tenant detection required)
app.post("/api/institutions/upload-logo", upload.single("file"), (_req: any, res: any) => {
  try {
    const req = _req as any;
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: "No file uploaded",
      });
      return;
    }

    const fileUrl = `/uploads/logos/${req.file.filename}`;
    logger.info(`✓ Logo uploaded: ${fileUrl}`);

    res.json({
      success: true,
      url: fileUrl,
      filename: req.file.filename,
      message: "Logo uploaded successfully",
    });
  } catch (error) {
    logger.error("Error uploading logo:", error);
    res.status(500).json({
      success: false,
      error: "Failed to upload logo",
    });
  }
});

// ========================
// TENANT DETECTION
// ========================
app.use(tenantDetectionMiddleware);

// ========================
// TENANT CONTEXT ENFORCEMENT
// ========================
app.use(setTenantContextMiddleware);

// ========================
// API ROUTES
// ========================
setupRoutes(app);

// ========================
// ERROR HANDLING
// ========================
app.use(errorHandler);

// ========================
// SERVER START
// ========================
const startServer = async () => {
  try {
    // Initialize Redis
    try {
      await redisService.connect();
      logger.info("✓ Redis service initialized");
    } catch (error) {
      logger.warn("⚠️  Redis initialization failed, using memory cache fallback");
    }

    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    logger.info("✓ Platform database connected");

    // Verify migrations are applied
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `;
    logger.info(`✓ Platform database initialized with ${(tables as any[]).length} tables`);

    // Start listening
    app.listen(PORT, () => {
      logger.info(`✓ Express Server running on http://localhost:${PORT}`);
      logger.info(`✓ Environment: ${process.env.NODE_ENV}`);
      logger.info(`✓ TypeScript strict mode: enabled`);
      logger.info(`✓ Tenant detection: active`);
      logger.info(
        `✓ Multi-tenant support: enabled (${connectionPoolManager.getActivePools().length} pools)`
      );
    });

    // Graceful shutdown
    process.on("SIGTERM", gracefulShutdown);
    process.on("SIGINT", gracefulShutdown);
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

async function gracefulShutdown(): Promise<void> {
  logger.info("🛑 Graceful shutdown initiated...");
  try {
    await connectionPoolManager.closeAllPools();
    await redisService.disconnect();
    await prisma.$disconnect();
    logger.info("✓ All connections closed");
    process.exit(0);
  } catch (error) {
    logger.error("Error during shutdown:", error);
    process.exit(1);
  }
}

startServer();

export default app;

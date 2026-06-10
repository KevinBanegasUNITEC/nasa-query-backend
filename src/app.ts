import Fastify from "fastify";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { exoplanetRoutes } from "./routes/routes.js";

/**
 * Creates and configures the Fastify application.
 *
 * Usage:
 * - Call buildApp() before starting the server.
 * - The returned instance already has the exoplanet routes registered.
 */
export async function buildApp() {

    const app = Fastify({
        logger: {
            level: process.env.LOG_LEVEL ?? "info",
            redact: [
                "req.headers.authorization",
                "req.headers.cookie"
            ]
        }
    });

    await app.register(swagger, {
        openapi: {
            info: {
                title: "Exoplanet API",
                description: "API for querying exoplanet data",
                version: "1.0.0"
            }
        }
    });

    await app.register(swaggerUi, {
        routePrefix: "/docs"
    });

    app.register(exoplanetRoutes);

    return app;
}
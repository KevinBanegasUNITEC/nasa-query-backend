import type { FastifyInstance } from "fastify";
import createError from "http-errors";
import { getFilterOptions, loadCsv, searchCsv } from "../plugins/load-csv.js";
import {
    planetListResponseSchema,
    planetSchema,
    errorResponseSchema,
    filterQuerySchema,
    filterOptionsResponseSchema
} from "../plugins/schema.js";

/**
 * Registers the exoplanet API routes.
 *
 * Usage:
 * - GET /exoplanets
 * - GET /exoplanets/:name
 * - GET /exoplanets/filter?pl_hostname=Kepler-22&pl_discmethod=Transit
 * - GET /exoplanets/filter-options
 */
export async function exoplanetRoutes(
    app: FastifyInstance
) {

    /**
     * GET /exoplanets
     *
     * Returns the full cached dataset from the NASA CSV source.
     */
    app.get("/exoplanets", {
        schema: {
            response: {
                200: planetListResponseSchema,
                500: errorResponseSchema
            }
        }
    }, async () => {
        return loadCsv();
    });

    /**
     * GET /exoplanets/:name
     *
     * Example:
     * - /exoplanets/Kepler-22%20b
     */
    app.get("/exoplanets/:name", {
        schema: {
            params: {
                type: "object",
                required: ["name"],
                properties: {
                    name: { type: "string" }
                }
            },
            response: {
                200: planetSchema,
                404: errorResponseSchema,
                500: errorResponseSchema
            }
        }
    }, async (request) => {
        const { name } = request.params as { name: string };

        const planets = await loadCsv();

        const planet = planets.find((p) =>
            p.pl_name?.toLowerCase() === name.toLowerCase()
        );

        if (!planet) {
            throw createError(404, "Planet not found");
        }

        return planet;
    });



    /**
     * GET /exoplanets/filter
     *
     * Supported query fields:
     * - pl_facility
     * - pl_discmethod
     * - pl_hostname
    * - rowupdate (year only, for example 2024)
     *
     * Example:
    * - /exoplanets/filter?pl_hostname=Kepler-22&rowupdate=2024
     */
    app.get("/exoplanets/filter", {
        schema: {
            querystring: filterQuerySchema,
            response: {
                200: planetListResponseSchema,
                400: errorResponseSchema,
                500: errorResponseSchema
            }
        }
    }, async (request) => {
        const filters = request.query as {
            pl_facility?: string;
            pl_discmethod?: string;
            pl_hostname?: string;
            rowupdate?: string;
        };

        if (Object.keys(filters).length === 0) {
            throw createError(400, "At least one filter query parameter is required");
        }

        return searchCsv(filters);
    });

    /**
     * GET /exoplanets/filter-options
     *
     * Returns unique values for each supported filter field so the frontend
     * can populate dropdowns without fetching the full dataset.
     */
    app.get("/exoplanets/filter-options", {
        schema: {
            response: {
                200: filterOptionsResponseSchema,
                500: errorResponseSchema
            }
        }
    }, async () => {
        return getFilterOptions();
    });

}
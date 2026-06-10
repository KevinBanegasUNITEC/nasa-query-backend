import csv from "csv-parser";
import { Readable } from "node:stream";
import type { Planet } from "../types/planet.js";

let cache: Planet[] | null = null;
let lastFetch = 0;
let inflightFetch: Promise<Planet[] | null> | null = null;

const CACHE_TTL = 60_000; // 60 seconds

type PlanetFilters = {
    pl_facility?: string;
    pl_discmethod?: string;
    pl_hostname?: string;
    rowupdate?: string;
};

type FilterOptions = {
    pl_facility: string[];
    pl_discmethod: string[];
    pl_hostname: string[];
    rowupdate: string[];
};

const extractYear = (value: string | undefined) => {
    if (!value) {
        return undefined;
    }

    const match = value.trim().match(/^(\d{4})/);

    return match?.[1];
};

/**
 * Loads the exoplanet CSV from the upstream NASA dataset.
 *
 * Usage:
 * - Call with no arguments to get the full dataset.
 * - Results are cached for 60 seconds to avoid repeated fetches.
 */
export async function loadCsv() {

    const now = Date.now();

    // Return warm cache if still valid
    if (cache && now - lastFetch < CACHE_TTL) {
        return cache;
    }

    // If we have a cache but it's stale, start a background refresh
    // and return the stale cache immediately to keep responses fast.
    if (cache && now - lastFetch >= CACHE_TTL) {
        if (!inflightFetch) {
            inflightFetch = (async () => {
                try {
                    const rows = await fetchAndParseCsv();
                    cache = rows;
                    lastFetch = Date.now();
                    return rows;
                } catch (err) {
                    // Keep existing cache if refresh fails
                    console.warn("Background CSV refresh failed:", err);
                    return null;
                } finally {
                    inflightFetch = null;
                }
            })();
        }

        return cache;
    }

    // If a fetch is already in-flight (first load or concurrent callers), await it
    if (inflightFetch) {
        const result = await inflightFetch;

        if (result) {
            return result;
        }
        // If inflight failed and no cache, fallthrough to attempt fetch below
    }

    // No cache available: perform fetch+parse and wait for it
    inflightFetch = (async () => {
        try {
            const rows = await fetchAndParseCsv();
            cache = rows;
            lastFetch = Date.now();
            return rows;
        } finally {
            inflightFetch = null;
        }
    })();

    const rows = await inflightFetch;

    if (!rows) {
        throw new Error("Failed to fetch CSV and no cached data available");
    }

    return rows;
}

async function fetchAndParseCsv(): Promise<Planet[]> {
    const response = await fetch(
        "https://raw.githubusercontent.com/InterImm/nasa-exoplanet-archive/master/dataset/confirmed_exoplanets.csv"
    );

    if (!response.ok) {
        throw new Error(
            `Failed to fetch CSV: ${response.status}`
        );
    }

    const csvText = await response.text();

    const rows: Planet[] = [];

    await new Promise<void>((resolve, reject) => {
        Readable.from(csvText)
            .pipe(csv())
            .on("data", (data) => {
                rows.push(data);
            })
            .on("end", () => {
                resolve();
            })
            .on("error", reject);
    });

    return rows;
}

/**
 * Filters the exoplanet dataset by the provided query fields.
 *
 * Usage:
 * - Pass only the fields you want to match.
 * - Matching is case-insensitive and exact for each provided field.
 * - Example: searchCsv({ pl_hostname: "Kepler-22" })
 */
export async function searchCsv(
    filters: PlanetFilters
) {

    const planets = await loadCsv();

    return planets.filter((planet) => {
        const matches = Object.entries(filters).every(
            ([key, value]) => {
                if (!value) {
                    return true;
                }

                if (key === "rowupdate") {
                    return extractYear(
                        planet.rowupdate?.toString()
                    ) === value.trim();
                }

                return planet[key as keyof typeof planet]?.toString().toLowerCase() ===
                    value.toLowerCase();
            }
        );

        return matches;
    });

}   

/**
 * Returns the unique values for each supported filter field.
 *
 * Usage:
 * - Use this for dropdown option lists in a frontend.
 * - Each array is sorted alphabetically and contains unique non-empty values.
 */
export async function getFilterOptions(): Promise<FilterOptions> {
    const planets = await loadCsv();

    const collectValues = (field: keyof FilterOptions) => {
        const values = new Set<string>();

        for (const planet of planets) {
            const rawValue = planet[field]?.toString().trim();
            const value = field === "rowupdate"
                ? extractYear(rawValue)
                : rawValue;

            if (value) {
                values.add(value);
            }
        }

        return Array.from(values).sort((left, right) =>
            left.localeCompare(right)
        );
    };

    return {
        pl_facility: collectValues("pl_facility"),
        pl_discmethod: collectValues("pl_discmethod"),
        pl_hostname: collectValues("pl_hostname"),
        rowupdate: collectValues("rowupdate")
    };
}
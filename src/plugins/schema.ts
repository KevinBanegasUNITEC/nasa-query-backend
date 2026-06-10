export const planetSchema = {
    type: "object",
    additionalProperties: true
} as const;

export const errorResponseSchema = {
    type: "object",
    required: ["statusCode", "error", "message"],
    properties: {
        statusCode: { type: "integer" },
        error: { type: "string" },
        message: { type: "string" }
    }
} as const;

export const filterQuerySchema = {
    type: "object",
    properties: {
        pl_facility: { type: "string" },
        pl_discmethod: { type: "string" },
        pl_hostname: { type: "string" },
        rowupdate: {
            type: "string",
            description: "Year only, for example 2024"
        }
    },
    additionalProperties: false,
    anyOf: [
        { required: ["pl_facility"] },
        { required: ["pl_discmethod"] },
        { required: ["pl_hostname"] },
        { required: ["rowupdate"] }
    ]
} as const;

export const planetListResponseSchema = {
    type: "array",
    items: planetSchema
} as const;

export const filterOptionsResponseSchema = {
    type: "object",
    required: ["pl_facility", "pl_discmethod", "pl_hostname", "rowupdate"],
    properties: {
        pl_facility: {
            type: "array",
            items: { type: "string" }
        },
        pl_discmethod: {
            type: "array",
            items: { type: "string" }
        },
        pl_hostname: {
            type: "array",
            items: { type: "string" }
        },
        rowupdate: {
            type: "array",
            items: { type: "string" }
        }
    }
} as const;
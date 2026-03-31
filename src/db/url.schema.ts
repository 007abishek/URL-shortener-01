import type { RxJsonSchema } from "rxdb";

export type UrlDocType = {
  longUrl: string;
  shortId: string;
  createdAt: string;
  clicks: number;
};

export const urlSchema: RxJsonSchema<UrlDocType> = {
  title: "urls schema",
  description: "Stores shortened URLs",
  version: 0,
  primaryKey: "shortId",
  type: "object",
  properties: {
    longUrl: {
      type: "string",
    },
    shortId: {
      type: "string",
      maxLength: 32,
    },
    createdAt: {
      type: "string",
      format: "date-time",
    },
    clicks: {
      type: "number",
      minimum: 0,
      default: 0,
    },
  },
  required: ["longUrl", "shortId", "createdAt", "clicks"],
};

import { z } from "zod";

export const newsletterEmailSchema = z.string().trim().toLowerCase().email("Enter a valid email address").max(254);

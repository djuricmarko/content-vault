import { z } from "zod";

export const TITLE_MAX_LENGTH = 120;
export const CATEGORY_NAME_MAX_LENGTH = 40;
export const PROFILE_NAME_MAX_LENGTH = 50;

export const idSchema = z.uuid();

export function isValidId(id: string): boolean {
  return idSchema.safeParse(id).success;
}

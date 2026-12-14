"use server";

import { getAuthenticatedUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { IMAGE_BUCKET } from "@/lib/storage";

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

// The browser-reported MIME type is client-controlled, so verify the file's leading bytes too.
const IMAGE_TYPES: Record<string, { extension: string; matches: (bytes: Uint8Array) => boolean }> = {
  "image/png": { extension: "png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  "image/jpeg": { extension: "jpg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/gif": { extension: "gif", matches: (b) => b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 },
  "image/webp": {
    extension: "webp",
    matches: (b) => b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45,
  },
};

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  const { user, error: authError } = await getAuthenticatedUser();
  if (authError || !user) return { success: false, error: "Unauthorized" };

  const file = formData.get("file");
  if (!(file instanceof File)) return { success: false, error: "No file provided" };

  const type = IMAGE_TYPES[file.type];
  if (!type) return { success: false, error: "Use a PNG, JPEG, GIF or WebP image." };
  if (file.size > MAX_FILE_SIZE) return { success: false, error: "Images must be 5 MB or smaller." };

  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!type.matches(header)) return { success: false, error: "That file doesn't look like a valid image." };

  const filePath = `${user.id}/${Date.now()}-${crypto.randomUUID()}.${type.extension}`;

  try {
    const supabase = await createClient();
    const { error: uploadError } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(filePath, file, { contentType: file.type, cacheControl: "31536000" });

    if (uploadError) {
      console.error("Storage Error:", uploadError);
      return { success: false, error: "Failed to upload image. Please try again." };
    }

    const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(filePath);
    return { success: true, url: data.publicUrl };
  } catch (error) {
    console.error("Storage Error:", error);
    return { success: false, error: "Failed to upload image. Please try again." };
  }
}

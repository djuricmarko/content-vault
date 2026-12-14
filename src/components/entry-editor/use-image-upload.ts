"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { uploadImage } from "@/actions/uploadImage";

interface Options {
  onSuccess: (url: string) => void;
  onError: (message: string) => void;
}

export function useImageUpload({ onSuccess, onError }: Options) {
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const triggerUpload = () => inputRef.current?.click();

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Reset so choosing the same file again still fires a change event.
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const result = await uploadImage(formData);

      if (result.success && result.url) onSuccess(result.url);
      else onError(result.error ?? "Failed to upload image.");
    } catch (error: unknown) {
      onError(error instanceof Error ? error.message : "An unexpected error occurred.");
    } finally {
      setIsUploading(false);
    }
  }

  return { isUploading, inputRef, triggerUpload, handleFileChange };
}

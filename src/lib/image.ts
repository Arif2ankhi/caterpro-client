"use client";

import { useCallback, useState } from "react";

export const MAX_PROFILE_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION = 512;

export function validateImageFile(file: File): string | null {
  if (!file.type.startsWith("image/")) {
    return "Please choose an image file (JPG, PNG, WEBP or GIF).";
  }
  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    return "That image is larger than 5 MB. Please choose a smaller photo.";
  }
  return null;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read image"));
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load image"));
    image.src = src;
  });
}

/**
 * Turns an uploaded photo into a small data URL that can be saved on the
 * BetterAuth user record for any role (Customer / Manager / Admin).
 */
export async function optimizeImageFile(file: File): Promise<string> {
  const dataUrl = await readFileAsDataUrl(file);

  try {
    const image = await loadImage(dataUrl);
    const sourceWidth = image.naturalWidth || image.width || 1;
    const sourceHeight = image.naturalHeight || image.height || 1;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return dataUrl;

    context.drawImage(image, 0, 0, width, height);

    const webp = canvas.toDataURL("image/webp", 0.86);
    if (webp.startsWith("data:image/webp")) return webp;
    return canvas.toDataURL("image/jpeg", 0.86);
  } catch {
    return dataUrl;
  }
}

/** Small client hook for validation + processing with an instant object-URL preview. */
export function useOptimizedImageUpload() {
  const [isProcessing, setIsProcessing] = useState(false);

  const processFile = useCallback(async (file: File) => {
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }
    setIsProcessing(true);
    try {
      return await optimizeImageFile(file);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return { isProcessing, processFile };
}

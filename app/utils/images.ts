export async function convertImageToWebP(file: File): Promise<Blob> {
  const img = new Image();
  const url = URL.createObjectURL(file);

  console.log("Converting image to WebP:", file);

  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = url;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas not supported");
    }

    ctx.drawImage(img, 0, 0, img.width, img.height);

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Conversion to WebP failed"));
          }
        },
        "image/webp",
        0.85,
      );
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

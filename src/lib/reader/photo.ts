const SIZE = 192;

/**
 * Turns a chosen picture into a small square photo. Only this small copy is
 * kept, and drawing it again drops hidden details such as where it was taken.
 */
export async function makeAvatar(file: Blob): Promise<string> {
  const picture = await createImageBitmap(file);
  try {
    const side = Math.min(picture.width, picture.height);
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, SIZE, SIZE);
    context.imageSmoothingQuality = "high";
    context.drawImage(
      picture,
      (picture.width - side) / 2,
      (picture.height - side) / 2,
      side,
      side,
      0,
      0,
      SIZE,
      SIZE,
    );
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    picture.close();
  }
}

/** A copy small enough to send, for covers and photos taken with a phone. */
export async function shrinkPicture(file: Blob, longest = 1200): Promise<Blob> {
  const picture = await createImageBitmap(file);
  try {
    const scale = Math.min(
      1,
      longest / Math.max(picture.width, picture.height),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("picture"))),
        "image/jpeg",
        0.88,
      ),
    );
  } finally {
    picture.close();
  }
}

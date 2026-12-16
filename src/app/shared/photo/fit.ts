/**
 * Υπολογίζει τις διαστάσεις μιας εικόνας ώστε η μεγάλη πλευρά να μην ξεπερνά το μέγιστο.
 * Οι αναλογίες μένουν ίδιες. Δεν μεγαλώνει ποτέ μια εικόνα.
 * @param width Το πλάτος της εικόνας
 * @param height Το ύψος της εικόνας
 * @param max Το μέγιστο μήκος της μεγάλης πλευράς
 */
export function fitWithin(
  width: number,
  height: number,
  max: number,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= max) {
    return { width, height };
  }
  const scale = max / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Μικραίνει μια φωτογραφία σε JPEG με τη μεγάλη πλευρά έως το μέγιστο.
 * Τρέχει στη συσκευή, πριν ανέβει οτιδήποτε.
 * @param photo Η αρχική φωτογραφία
 * @param max Το μέγιστο μήκος της μεγάλης πλευράς
 * @param quality Η ποιότητα του JPEG, από 0 έως 1
 */
export async function shrink(photo: Blob, max = 1280, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(photo);
  const { width, height } = fitWithin(bitmap.width, bitmap.height, max);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/jpeg",
      quality,
    ),
  );
}

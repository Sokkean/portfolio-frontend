/**
 * Removes a solid background (white, black or any flat color) from an image in the browser,
 * for logos exported without transparency. The background color is read from the corners;
 * pixels close to it are cleared by a flood fill from the edges, so the same color inside the
 * logo (enclosed by it) is kept. Pixels on the boundary get partial transparency, which keeps
 * anti-aliased edges smooth instead of leaving a light or dark fringe.
 * The image is scaled down to at most `maxSize` px on its longest side (keeps the PNG under the
 * 5 MB upload limit). Returns a PNG file (the API converts it to WebP and keeps the transparency).
 */
export async function removeSolidBackground(file: File, tolerance = 48, maxSize = 1024): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas is not available');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const image = ctx.getImageData(0, 0, width, height);
  const px = image.data;

  // Background color: the average of the four corners.
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  const bg = [0, 1, 2].map((c) => corners.reduce((sum, i) => sum + px[i * 4 + c]!, 0) / corners.length);
  const distance = (i: number) =>
    Math.sqrt((px[i * 4]! - bg[0]!) ** 2 + (px[i * 4 + 1]! - bg[1]!) ** 2 + (px[i * 4 + 2]! - bg[2]!) ** 2);

  // Flood fill from every edge pixel through pixels within the tolerance.
  const removed = new Uint8Array(width * height);
  const stack: number[] = [];
  const visit = (i: number) => {
    if (removed[i] || px[i * 4 + 3] === 0 || distance(i) > tolerance) return;
    removed[i] = 1;
    stack.push(i);
  };
  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < (height - 1) * width) visit(i + width);
  }

  // Clear the background; soften pixels that touch it (up to twice the tolerance).
  for (let i = 0; i < width * height; i++) {
    if (removed[i]) {
      px[i * 4 + 3] = 0;
      continue;
    }
    const x = i % width;
    const touches = (x > 0 && removed[i - 1]) || (x < width - 1 && removed[i + 1]) || (i >= width && removed[i - width]) || (i < (height - 1) * width && removed[i + width]);
    if (!touches) continue;
    const d = distance(i);
    if (d < tolerance * 2) px[i * 4 + 3] = Math.round(px[i * 4 + 3]! * ((d - tolerance) / tolerance));
  }
  ctx.putImageData(image, 0, 0);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not process the image');
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.png', { type: 'image/png' });
}

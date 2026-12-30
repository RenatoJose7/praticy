import { MAX_SCREENSHOT } from "@praticy/contracts/limits";

const SIDES = [1600, 1200, 800];

/**
 * Redesenha a imagem no próprio aparelho: fica leve e perde local e data da foto.
 * Devolve JPEG em endereço `data:`.
 */
export async function shrinkImage(file: Blob): Promise<string> {
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) throw new Error("Não consegui abrir esta imagem. Tente um print em PNG ou JPG.");
  try {
    for (const side of SIDES) {
      const scale = Math.min(1, side / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
      // JPEG não tem transparência: sem isto, ela viraria preto.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", 0.8);
      if (url.length - url.indexOf(",") - 1 <= MAX_SCREENSHOT) return url;
    }
  } finally {
    image.close();
  }
  throw new Error("Esta imagem é grande demais. Tente recortar só a parte do erro.");
}

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export default cloudinary;

type UploadOptions = {
  /**
   * Foto clínica (dado de saúde, LGPD art. 11): grava como "authenticated", que só abre com URL
   * assinada pelo servidor. Use `false` apenas para imagens de marketing.
   */
  private?: boolean;
};

export const uploadImage = async (
  fileUri: string,
  folder: string = "patient_records",
  { private: isPrivate = true }: UploadOptions = {},
) => {
  try {
    const result = await cloudinary.uploader.upload(fileUri, {
      folder,
      resource_type: "image",
      type: isPrivate ? "authenticated" : "upload",
      transformation: [
        { width: 1200, crop: "limit" }, // Redimensiona se for maior que 1200px
        { quality: "auto", fetch_format: "auto" } // Otimização automática de tamanho e formato
      ]
    });
    return result.secure_url;
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    throw error;
  }
};

const STORED_URL = /\/image\/(upload|authenticated)\/(?:s--[^/]+--\/)?(?:v(\d+)\/)?(.+)\.([a-z0-9]+)$/i;

/**
 * Recebe a URL gravada no banco e devolve uma URL que o servidor consegue baixar.
 * Fotos "authenticated" ganham assinatura nova; fotos antigas públicas voltam como estão.
 * A URL assinada é só para uso no servidor: nunca a envie ao navegador.
 */
export function serverFetchUrl(storedUrl: string): string | null {
  if (!storedUrl.startsWith("https://res.cloudinary.com/")) return null;
  const match = STORED_URL.exec(storedUrl);
  if (!match) return null;

  const [, type, version, publicId, format] = match;
  if (type === "upload") return storedUrl;

  return cloudinary.url(publicId, {
    type: "authenticated",
    sign_url: true,
    secure: true,
    format,
    ...(version ? { version } : {}),
  });
}

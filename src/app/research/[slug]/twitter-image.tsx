import { ogImageResponse, OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE } from "@/lib/ogImage";

export const alt = "鍼灸の研究アーカイブ｜はり太郎";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function Image() {
  return ogImageResponse("article");
}

import type { SanityImageSource } from "@sanity/image-url/lib/types/types";
import { urlFor } from "@/sanity/lib/image";

export type SanityPreviewImage =
 | { asset?: SanityImageSource | null }
 | null
 | undefined;

export function getPreviewImageUrl(image: SanityPreviewImage) {
 if (!image?.asset) return undefined;
 return urlFor(image.asset).width(160).height(160).fit("crop").url();
}

export function getFirstPreviewImageUrl(
 images: readonly SanityPreviewImage[] | null | undefined,
) {
 return getPreviewImageUrl(images?.find((image) => image?.asset));
}

/** Mirrors backend upload folder types for a multi-vendor marketplace. */
export const UPLOAD_FOLDERS = {
  PRODUCTS: "products",
  STORE_LOGOS: "store-logos",
  STORE_BANNERS: "store-banners",
  PROFILES: "profiles",
  PLATFORM_BANNERS: "platform-banners",
  CATEGORIES: "categories",
  MARKETING: "marketing",
  SELLER_DOCUMENTS: "seller-documents",
};

export const MAX_IMAGE_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_FILE_SIZE_LABEL = "10 MB";

/** Passed as documentType when folder is SELLER_DOCUMENTS. */
export const SELLER_DOCUMENT_TYPES = {
  ID_PROOF: "id-proof",
  BUSINESS_PROOF: "business-proof",
  ADDRESS_PROOF: "address-proof",
};

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const ACCEPT_IMAGE_INPUT = ALLOWED_IMAGE_TYPES.join(",");

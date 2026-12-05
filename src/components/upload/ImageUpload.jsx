import { useRef, useState } from "react";
import { ImageOff, ImagePlus, Loader2, RefreshCw, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button.jsx";
import { Label } from "@/components/ui/label.jsx";
import { useImageUpload } from "@/hooks/useImageUpload.js";
import { ACCEPT_IMAGE_INPUT, UPLOAD_FOLDERS } from "@/constants/uploads.js";
import {
  getImageKey,
  getImageUrl,
  normalizeStoredImage,
  normalizeStoredImages,
  toStoredImage,
} from "@/lib/storedImage.js";
import { deleteUploadedImage, validateImageFile } from "@/services/uploadService.js";
import { cn } from "@/lib/utils";

/**
 * Reusable image picker that uploads directly to S3 via a presigned URL.
 * Value is a stored image object { url, key } or an array of them when multiple=true.
 */
export function ImageUpload({
  label = "Upload image",
  folder = UPLOAD_FOLDERS.PRODUCTS,
  documentType,
  value = null,
  onChange,
  multiple = false,
  disabled = false,
  helperText,
  previewClassName,
  deferStorageDelete = false,
  protectedKeys = [],
}) {
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState(null);
  const [deletingKey, setDeletingKey] = useState(null);
  const [brokenUrls, setBrokenUrls] = useState({});
  const { upload, isUploading, progress, error, reset } = useImageUpload({
    folder,
    documentType,
  });

  const images = multiple
    ? normalizeStoredImages(Array.isArray(value) ? value : value ? [value] : [])
    : normalizeStoredImage(value)
      ? [normalizeStoredImage(value)]
      : [];

  const displayError = localError || error;
  const hasSingleImage = !multiple && images.length > 0;

  const emitChange = (nextImages) => {
    if (multiple) {
      onChange?.(nextImages);
      return;
    }

    onChange?.(nextImages[0] || null);
  };

  const appendImage = (storedImage) => {
    const newUrl = getImageUrl(storedImage);
    if (newUrl) {
      setBrokenUrls((prev) => {
        if (!prev[newUrl]) return prev;
        const next = { ...prev };
        delete next[newUrl];
        return next;
      });
    }
    emitChange(multiple ? [...images, storedImage] : [storedImage]);
  };

  const removeImage = async (index) => {
    const image = images[index];
    if (!image) return;

    const key = getImageKey(image);
    const isProtected = Boolean(key && protectedKeys.includes(key));

    setLocalError(null);

    if (key && !deferStorageDelete && !isProtected) {
      setDeletingKey(key);
      try {
        await deleteUploadedImage(key);
      } catch (err) {
        setLocalError(err.message || "Failed to delete image from storage.");
        return;
      } finally {
        setDeletingKey(null);
      }
    }

    emitChange(images.filter((_, i) => i !== index));
  };

  const handleFileChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (files.length === 0) return;

    setLocalError(null);
    reset();

    const selectedFiles = multiple ? files : [files[0]];

    for (const file of selectedFiles) {
      const validation = validateImageFile(file);

      if (!validation.valid) {
        setLocalError(validation.message);
        return;
      }

      try {
        const result = await upload(file);
        appendImage(toStoredImage(result));
      } catch (err) {
        setLocalError(err.message || "Image upload failed.");
        return;
      }
    }
  };

  return (
    <div className="space-y-2.5">
      {label ? <Label>{label}</Label> : null}

      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_IMAGE_INPUT}
          multiple={multiple}
          className="hidden"
          onChange={handleFileChange}
          disabled={disabled || isUploading || Boolean(deletingKey)}
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || isUploading || Boolean(deletingKey)}
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Uploading {progress}%
            </>
          ) : hasSingleImage ? (
            <>
              <RefreshCw className="mr-2 size-3.5" />
              Replace image
            </>
          ) : (
            <>
              <ImagePlus className="mr-2 size-4" />
              Choose image
            </>
          )}
        </Button>

        {hasSingleImage ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeImage(0)}
            disabled={disabled || isUploading || Boolean(deletingKey)}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            {deletingKey ? (
              <Loader2 className="mr-1.5 size-3.5 animate-spin" />
            ) : (
              <Trash2 className="mr-1.5 size-3.5" />
            )}
            Remove
          </Button>
        ) : null}

        {helperText ? (
          <p className="text-muted-foreground text-xs leading-relaxed">{helperText}</p>
        ) : (
          <p className="text-muted-foreground text-xs">
            JPEG, PNG, or WEBP up to 10 MB.
          </p>
        )}
      </div>

      {isUploading ? (
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-brand-amber transition-all duration-200"
              style={{ width: `${Math.min(Math.max(progress, 5), 100)}%` }}
            />
          </div>
        </div>
      ) : null}

      {displayError ? (
        <div className="flex items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <span>{displayError}</span>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              reset();
            }}
            aria-label="Dismiss upload error"
            className="shrink-0 opacity-70 hover:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {images.length > 0 ? (
        <div className={cn("flex flex-wrap gap-3", previewClassName && !multiple && "block")}>
          {images.map((image, index) => {
            const imageUrl = getImageUrl(image);
            const imageKey = getImageKey(image);
            const isDeleting = deletingKey === imageKey;
            const isBroken = Boolean(brokenUrls[imageUrl]);

            return (
              <div
                key={`${imageUrl}-${imageKey || index}`}
                className={cn(
                  "relative overflow-hidden rounded-lg border border-border bg-muted/30",
                  previewClassName && !multiple ? previewClassName : "size-20"
                )}
              >
                {isBroken ? (
                  <div className="flex size-full flex-col items-center justify-center gap-1 p-2 text-center text-[11px] text-muted-foreground">
                    <ImageOff className="size-5 opacity-70" />
                    <span>Preview unavailable</span>
                  </div>
                ) : (
                  <img
                    src={imageUrl}
                    alt=""
                    onError={() =>
                      setBrokenUrls((prev) => ({ ...prev, [imageUrl]: true }))
                    }
                    className="size-full object-cover"
                  />
                )}
                <button
                  type="button"
                  className="absolute top-1.5 right-1.5 rounded-full bg-background/90 p-1 shadow-sm transition hover:bg-background"
                  onClick={() => removeImage(index)}
                  disabled={disabled || isUploading || isDeleting}
                  aria-label="Remove image"
                >
                  {isDeleting ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <X className="size-3.5" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

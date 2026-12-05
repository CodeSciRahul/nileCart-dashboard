import { Monitor, Smartphone } from "lucide-react";
import { ImageUpload } from "@/components/upload/ImageUpload.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { UPLOAD_FOLDERS } from "@/constants/uploads.js";
import { getImageKey, getImageUrl } from "@/lib/storedImage.js";

function PlatformSlot({
  platform,
  label,
  guidance,
  folder,
  value,
  onChange,
  otherValue,
  previewClassName,
  allowDirectUrl = false,
  urlInputId,
  urlPlaceholder,
  altFallback,
  disabled = false,
}) {
  const Icon = platform === "mobile" ? Smartphone : Monitor;
  const otherKey = getImageKey(otherValue);
  const protectedKeys = otherKey ? [otherKey] : [];
  const currentUrl = getImageUrl(value);

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-muted/20 p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-brand-amber/15 text-brand-amber">
              <Icon className="size-4" />
            </span>
            <span className="text-sm font-semibold text-foreground">{label}</span>
          </div>
          <Badge variant={currentUrl ? "success" : "secondary"} className="text-[10px]">
            {currentUrl ? "Configured" : platform === "mobile" ? "Optional" : "Not set"}
          </Badge>
        </div>

        <ImageUpload
          label=""
          folder={folder}
          value={value}
          onChange={onChange}
          disabled={disabled}
          helperText={guidance}
          previewClassName={previewClassName}
          deferStorageDelete
          protectedKeys={protectedKeys}
        />

        {!currentUrl && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/60 px-4 py-6 text-center">
            <Icon className="mb-1.5 size-5 text-muted-foreground/60" />
            <p className="text-xs font-medium text-muted-foreground">
              {platform === "mobile"
                ? "No mobile-specific image uploaded"
                : "No website image uploaded"}
            </p>
            {platform === "mobile" ? (
              <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                Mobile app will fall back to the Website Image automatically.
              </p>
            ) : null}
          </div>
        )}
      </div>

      {allowDirectUrl ? (
        <div className="space-y-1 border-t border-border/60 pt-2.5">
          <Label htmlFor={urlInputId} className="text-[11px] text-muted-foreground">
            Or Direct Image URL / Path
          </Label>
          <Input
            id={urlInputId}
            placeholder={urlPlaceholder || "https://... or /images/..."}
            value={currentUrl}
            disabled={disabled}
            onChange={(e) => {
              const nextUrl = e.target.value;
              onChange?.(
                nextUrl
                  ? { url: nextUrl, ...(altFallback ? { alt: altFallback } : {}) }
                  : null
              );
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

/**
 * Side-by-side (desktop) / stacked (small screen) platform image manager
 * for Website Image and Mobile App Image with independent preview, replace, and remove.
 */
export function PlatformImagePair({
  websiteLabel = "Website Image",
  mobileLabel = "Mobile App Image",
  websiteGuidance,
  mobileGuidance,
  websiteValue,
  mobileValue,
  onWebsiteChange,
  onMobileChange,
  folder = UPLOAD_FOLDERS.MARKETING,
  websitePreviewClassName = "aspect-[16/9] w-full max-h-52",
  mobilePreviewClassName = "aspect-[4/5] w-40 max-h-52",
  allowDirectUrl = false,
  idPrefix = "platform-image",
  altFallback,
  disabled = false,
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <PlatformSlot
        platform="website"
        label={websiteLabel}
        guidance={websiteGuidance}
        folder={folder}
        value={websiteValue}
        otherValue={mobileValue}
        onChange={onWebsiteChange}
        previewClassName={websitePreviewClassName}
        allowDirectUrl={allowDirectUrl}
        urlInputId={`${idPrefix}-website-url`}
        altFallback={altFallback}
        disabled={disabled}
      />

      <PlatformSlot
        platform="mobile"
        label={mobileLabel}
        guidance={mobileGuidance}
        folder={folder}
        value={mobileValue}
        otherValue={websiteValue}
        onChange={onMobileChange}
        previewClassName={mobilePreviewClassName}
        allowDirectUrl={allowDirectUrl}
        urlInputId={`${idPrefix}-mobile-url`}
        altFallback={altFallback}
        disabled={disabled}
      />
    </div>
  );
}


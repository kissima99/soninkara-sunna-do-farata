import { useRef } from "react";
import { Loader2, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "@/components/profiles/ProfileAvatar";

type PhotoUploaderProps = {
  firstName: string;
  lastName?: string;
  previewUrl: string | null;
  blurred?: boolean;
  uploading?: boolean;
  buttonLabel?: string;
  onPhotoSelected: (file: File) => void;
  onRemove?: () => void;
};

export function PhotoUploader({
  firstName,
  lastName = "",
  previewUrl,
  blurred = false,
  uploading = false,
  buttonLabel = "Téléverser ma photo",
  onPhotoSelected,
  onRemove,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasPhoto = Boolean(previewUrl);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
      <ProfileAvatar
        firstName={firstName}
        lastName={lastName}
        photoUrl={previewUrl}
        blurred={blurred}
        className="h-28 w-28 shrink-0 rounded-full border-4 border-gold-200 shadow-soft"
      />

      <div className="flex w-full flex-1 flex-col items-center gap-3 sm:items-start">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          data-testid="photo-upload-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onPhotoSelected(file);
            event.target.value = "";
          }}
        />

        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <Button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="h-11 rounded-xl bg-brand-900 px-4 text-cream-50 hover:bg-brand-800"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading
              ? "Téléversement..."
              : hasPhoto
                ? "Changer la photo"
                : buttonLabel}
          </Button>

          {hasPhoto && onRemove && !uploading && (
            <Button
              type="button"
              variant="outline"
              onClick={onRemove}
              className="h-11 rounded-xl border-brand-900/15 px-4 text-brand-900 hover:bg-cream-50"
            >
              <Trash2 className="h-4 w-4" /> Retirer la photo
            </Button>
          )}
        </div>

        <p className="text-center text-xs text-ink-light sm:text-left">
          Depuis votre téléphone ou votre ordinateur — tous les formats photo
          sont acceptés (JPG, PNG, WEBP, HEIC…).
        </p>
      </div>
    </div>
  );
}

import { Store } from 'lucide-react';
import Button from '@/components/ui/Button';
import { getLogoUrl } from '@/features/logo/utils/logoUtils';
import useLogo from '@/features/logo/hooks/useLogo';

export default function LogoUpload({ logoUrl, onLogoChange }) {
  const { uploading, error, inputRef, handleFileChange, handleRemove } = useLogo(logoUrl, onLogoChange);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50">
        {logoUrl ? (
          <img
            src={getLogoUrl(logoUrl)}
            alt="Shop Logo"
            className="h-full w-full rounded-xl object-contain p-1"
          />
        ) : (
          <div className="text-center flex flex-col items-center gap-1">
            <Store size={20} className="text-gray-400" />
            <p className="text-[9px] text-gray-400">No Logo</p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={() => inputRef.current && inputRef.current.click()}
            disabled={uploading}
            variant="primary"
            size="xs"
            loading={uploading}
          >
            {uploading ? 'Uploading...' : logoUrl ? 'Change Logo' : 'Upload Logo'}
          </Button>

          {logoUrl && (
            <Button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              variant="danger"
              size="xs"
            >
              Remove
            </Button>
          )}
        </div>

        <p className="text-[10px] text-gray-400">JPG, PNG or WEBP - Max 2MB</p>
        {error && <p className="text-[11px] text-red-600">{error}</p>}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}

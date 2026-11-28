import { useRef, useState } from 'react';
import { uploadLogo, removeLogo } from '@/features/logo/api/logoApi';

export default function useLogo(logoUrl, onLogoChange) {
  const [uploading, setUploading] = useState(false);
  const [error, setError]         = useState('');
  const inputRef                  = useRef(null);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('File size must be under 2MB.');
      return;
    }
    setError('');
    setUploading(true);
    try {
      const data = await uploadLogo(file);
      onLogoChange(data.logoUrl);
    } catch (err) {
      setError(err?.response?.data?.message || 'Logo upload failed. Try again.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleRemove() {
    setUploading(true);
    try {
      await removeLogo();
      onLogoChange('');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to remove logo.');
    } finally {
      setUploading(false);
    }
  }

  return { uploading, error, inputRef, handleFileChange, handleRemove };
}

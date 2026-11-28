import { useEffect } from 'react';
import { useSettingsContext } from '@/context/SettingsContext';

export default function usePageTitle(title) {
  const settingsContext = useSettingsContext?.() || {};
  const shopName = settingsContext.settings?.shopName || 'BarakahPOS';

  useEffect(() => {
    if (title) {
      document.title = `${title} | ${shopName}`;
    } else {
      document.title = shopName;
    }
  }, [title, shopName]);
}

import { createContext, useCallback, useContext, useState } from 'react';
import ConfirmModal from '@/components/ui/ConfirmModal';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [confirmState, setConfirmState] = useState(null);

  const confirm = useCallback((message, options = {}) => {
    return new Promise(resolve => {
      setConfirmState({ message, resolve, ...options });
    });
  }, []);

  function handleConfirm() {
    confirmState?.resolve(true);
    setConfirmState(null);
  }

  function handleClose() {
    confirmState?.resolve(false);
    setConfirmState(null);
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmModal
        isOpen={!!confirmState}
        title={confirmState?.title || 'Confirm Action'}
        message={confirmState?.message || ''}
        confirmText={confirmState?.confirmText || 'Confirm'}
        variant={confirmState?.variant || 'danger'}
        onConfirm={handleConfirm}
        onClose={handleClose}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  return useContext(ConfirmContext);
}

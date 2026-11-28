import { useCallback, useState } from 'react';

export default function useConfirm() {
  const [confirmState, setConfirmState] = useState(null);

  const confirm = useCallback(message => {
    return new Promise(resolve => {
      setConfirmState({ message, resolve });
    });
  }, []);

  function handleConfirm() {
    confirmState?.resolve(true);
    setConfirmState(null);
  }

  function handleCancel() {
    confirmState?.resolve(false);
    setConfirmState(null);
  }

  return { confirm, confirmState, handleConfirm, handleCancel };
}

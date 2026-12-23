import { useContext } from 'react';
import { ToastContext } from '../context/ToastProvider';

const FALLBACK_TOAST = {
  success: () => {},
  error: () => {},
  info: () => {},
  dismiss: () => {},
};

export function useToast() {
  return useContext(ToastContext) || FALLBACK_TOAST;
}

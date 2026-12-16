import { useContext } from 'react';
import { MasterAppContext } from '../context/contexts';

export function useMasterApp() {
  const context = useContext(MasterAppContext);
  if (!context) {
    throw new Error('useMasterApp must be used within a MasterAppProvider.');
  }
  return context;
}

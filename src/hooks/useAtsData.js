import { useContext } from 'react';
import { AtsDataContext } from '../context/contexts';

export function useAtsData() {
  const context = useContext(AtsDataContext);
  if (!context) {
    throw new Error('useAtsData must be used within an AtsDataProvider.');
  }
  return context;
}

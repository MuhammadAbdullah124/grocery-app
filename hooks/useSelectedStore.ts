import { useSettingsStore } from '@/store/settingsStore';
import { useStores } from './useStores';

export function useSelectedStore() {
  const storesQuery = useStores();
  const storeId = useSettingsStore((state) => state.storeId);
  const setStoreId = useSettingsStore((state) => state.setStoreId);

  const stores = storesQuery.data ?? [];
  const store = stores.find((candidate) => candidate.id === storeId)
    ?? (stores.length === 1 ? stores[0] : undefined);

  return { store, stores, setStoreId, storesQuery };
}

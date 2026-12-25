import { create } from 'zustand';
import { persist, type PersistStorage } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';
import type { SharedHabitState } from './types';
import sharedHabitsReducer from './reducer';
import { STORAGE_KEYS } from '@shared/const';

const CURRENT_VERSION = 1;

const idbStorage: PersistStorage<unknown> = {
	getItem: async (key) => (await get(key)) ?? null,

	setItem: async (key, value) => {
		await set(key, value);
	},

	removeItem: async (key) => {
		await del(key);
	}
};

/**
 * Shared habits store providing state and a dispatch function.
 */
export const useSharedHabitsStore = create<SharedHabitState>()(
	persist(
		(set) => ({
			sharedHabits: [],

			sharedHabitsDispatch: (action) => set(
				(s) => ({ sharedHabits: sharedHabitsReducer(s.sharedHabits, action) })
			),

			refreshingShareIds: {},
			setSharedHabitRefreshing: (shareId, isRefreshing) => set((s) => {
				const refreshingShareIds = { ...s.refreshingShareIds };

				if (isRefreshing) {
					refreshingShareIds[shareId] = true;
				} else {
					delete refreshingShareIds[shareId];
				}

				return { refreshingShareIds };
			}),

			_hasHydrated: false,
			setHasHydrated: (state) => set(() => ({ _hasHydrated: state }))
		}),
		{
			name: STORAGE_KEYS.SHARED_HABITS,
			storage: idbStorage,
			version: CURRENT_VERSION,

			// Refresh statuses are runtime-only and must not be persisted
			partialize: (s) => ({
				sharedHabits: s.sharedHabits
			}),

			onRehydrateStorage: () => (s) => {
				s?.setHasHydrated(true);
			}
		}
	)
);

export const sharedHabitsStore = useSharedHabitsStore;

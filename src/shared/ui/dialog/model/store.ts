import { create } from 'zustand';
import type { DialogState } from './types';

// New key on each shown dialog animates transitions
let nextDialogId = 0;

export const useDialogStore = create<DialogState>(
	(set) => ({
		content: null,
		dialogId: 0,
		queue: [],

		open: (content, options) => set((state) => {
			// Keep background notifications queued unless replacement is explicit
			if (state.content && !options?.replace) {
				return { queue: [...state.queue, content] };
			}

			return {
				content,
				dialogId: ++nextDialogId
			};
		}),

		close: () => set((state) => {
			const [next, ...queue] = state.queue;

			return {
				content: next ?? null,
				queue,
				dialogId: ++nextDialogId
			};
		})
	})
);

export const dialogStore = useDialogStore;
import { create } from 'zustand';
import type { DialogContent, DialogState, OpenDialogOptions } from './types';

// New key on each shown dialog animates transitions
let nextDialogId = 0;

function getOpenState(
	state: DialogState,
	content: DialogContent,
	options?: OpenDialogOptions
): Partial<DialogState> {
	// Keep background notifications queued unless replacement is explicit
	if (state.content && !options?.replace) {
		return { queue: [...state.queue, content] };
	}

	return {
		content,
		dialogId: ++nextDialogId
	};
}

export const useDialogStore = create<DialogState>(
	(set) => ({
		content: null,
		dialogId: 0,
		queue: [],

		open: (content, options) => set((state) => getOpenState(state, content, options)),

		// Ignores stale async results when the dialog was closed or replaced
		openIfCurrent: (dialogId, content, options) => set((state) => (
			state.dialogId === dialogId
				? getOpenState(state, content, options)
				: state
		)),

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
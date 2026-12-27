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
	(set, get) => ({
		content: null,
		dialogId: 0,
		queue: [],

		open: (content, options) => {
			const state = get();
			const previous = state.content;

			set(getOpenState(state, content, options));

			if (options?.replace) {
				previous?.onClose?.();
			}
		},

		// Ignores stale async results when the dialog was closed or replaced
		openIfCurrent: (dialogId, content, options) => {
			const state = get();

			if (state.dialogId !== dialogId) return;

			const previous = state.content;

			set(getOpenState(state, content, options));

			if (options?.replace) {
				previous?.onClose?.();
			}
		},

		close: () => {
			const state = get();
			const [next, ...queue] = state.queue;

			set({
				content: next ?? null,
				queue,
				dialogId: ++nextDialogId
			});

			state.content?.onClose?.();
		}
	})
);

export const dialogStore = useDialogStore;

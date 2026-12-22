import { create } from 'zustand';
import type { DialogState } from './types';

// New key on each open animates replacement dialogs
let nextDialogId = 0;

export const useDialogStore = create<DialogState>(
	(set) => ({
		content: null,
		dialogId: 0,

		open: (content) => set({
			content,
			dialogId: ++nextDialogId
		}),
		close: () => set({ content: null })
	})
);

export const dialogStore = useDialogStore;
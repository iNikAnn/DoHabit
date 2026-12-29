interface EventTargetLike {
	addEventListener(type: string, listener: () => void): void;
	removeEventListener(type: string, listener: () => void): void;
}

interface VisibilityDocumentLike extends EventTargetLike {
	readonly visibilityState: DocumentVisibilityState;
}

interface AppForegroundTargets {
	windowTarget: EventTargetLike;
	documentTarget: VisibilityDocumentLike;
}

/**
 * Calls the handler when the app returns to foreground.
 * Returns a cleanup function that removes all listeners.
 */
function subscribeToAppForeground(
	onForeground: () => void,
	targets: AppForegroundTargets = { windowTarget: window, documentTarget: document }
): () => void {
	const { windowTarget, documentTarget } = targets;

	const onVisibilityChange = () => {
		if (documentTarget.visibilityState === 'visible') onForeground();
	};

	const onFocus = () => onForeground();
	const onPageShow = () => onForeground();

	// Platforms differ: background return, window focus and bfcache restore do not overlap fully
	documentTarget.addEventListener('visibilitychange', onVisibilityChange);
	windowTarget.addEventListener('focus', onFocus);
	windowTarget.addEventListener('pageshow', onPageShow);

	return () => {
		documentTarget.removeEventListener('visibilitychange', onVisibilityChange);
		windowTarget.removeEventListener('focus', onFocus);
		windowTarget.removeEventListener('pageshow', onPageShow);
	};
}

export { subscribeToAppForeground };

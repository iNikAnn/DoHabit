import styles from './Dialog.module.css';
import { Fragment } from 'react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useDialogStore } from '../model/store';
import { variants } from '../model/animations';
import type { DialogAction } from '../model/types';
import { useNativeBackClose } from '@shared/lib/dom';
import { Button, Overlay } from '@shared/ui';

/**
 * Dialog component controlled via global state.
 */
function Dialog() {
	const { t } = useTranslation();
	const content = useDialogStore((s) => s.content);
	const dialogId = useDialogStore((s) => s.dialogId);
	const closeDialog = useDialogStore((s) => s.close);
	useNativeBackClose(Boolean(content), closeDialog);

	const closeAction: DialogAction = {
		label: t('common.close'),
		variant: 'secondary',
		onClick: closeDialog
	};

	// Always show a close action unless explicitly hidden
	const actions: DialogAction[] = content
		? [...(content.hideCloseAction ? [] : [closeAction]), ...(content.actions ?? [])]
		: [];

	return (
		<AnimatePresence>
			{content && (
				<Fragment key={dialogId}>
					<Overlay key='dialog-overlay' onClick={closeDialog} />

					{createPortal(
						<motion.div
							key={dialogId}
							className={clsx('bg-surface-bordered', styles.dialog)}
							variants={variants}
							initial='initial'
							animate='animate'
							exit='exit'
						>
							<div className={styles.content}>
								{content.title && (
									<div>
										<h3>{content.title}</h3>

										{content.subTitle && (
											<small className={styles.subTitle}>
												{content.subTitle}
											</small>
										)}
									</div>
								)}

								{content.imgSrc && (
									<img src={content.imgSrc} alt={content.title} className={styles.img} />
								)}

								{content.text && (
									<div className={styles.text}>
										{content.text.split('\n').map((line, i) => (
											<div key={i}>{line}</div>
										))}
									</div>
								)}

								{content.children}

								{actions.length > 0 && (
									<ul className={styles.actions}>
										{actions.map(({ label, indicator, onClick, flex, ...rest }) => (
											<li
												key={label}
												style={{ flex }}
											>
												<Button
													className={styles.actionButton}
													indicator={{
														type: indicator?.type ?? 'none',
														style: { color: 'var(--color-secondary)', ...indicator?.style }
													}}
													{...rest}
													onClick={(event) => {
														const previousDialogId = useDialogStore.getState().dialogId;

														onClick?.(event);

														// Close only if the action did not close or replace the dialog
														if (useDialogStore.getState().dialogId === previousDialogId) {
															closeDialog();
														}
													}}
												>
													{label}
												</Button>
											</li>
										))}
									</ul>
								)}
							</div>
						</motion.div>,
						document.body
					)}
				</Fragment>
			)}
		</AnimatePresence >
	);
}

export { Dialog };
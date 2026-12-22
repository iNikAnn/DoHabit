import styles from './Dialog.module.css';
import { Fragment } from 'react';
import clsx from 'clsx';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useDialogStore } from '../model/store';
import { variants } from '../model/animations';
import { useNativeBackClose } from '@shared/lib/dom';
import { Button, Overlay } from '@shared/ui';

/**
 * Dialog component controlled via global state.
 */
function Dialog() {
	const content = useDialogStore((s) => s.content);
	const dialogId = useDialogStore((s) => s.dialogId);
	const closeDialog = useDialogStore((s) => s.close);
	useNativeBackClose(Boolean(content), closeDialog);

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

								{content.actions && (
									<ul className={styles.actions}>
										{content.actions.map(({ label, indicator, onClick, flex, ...rest }) => (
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
														// Close before the action so it can open another dialog
														closeDialog();
														onClick?.(event);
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
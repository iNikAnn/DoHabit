import { FaBars } from 'react-icons/fa';
import { MdLibraryBooks } from 'react-icons/md';
import type { NavItem } from './types';
import { getNavigationTarget } from '@shared/lib/router';

export const getNavItems = (): NavItem[] => ([
	{
		...getNavigationTarget('DIARY', {}),
		icon: MdLibraryBooks
	},
	{
		...getNavigationTarget('MENU', {}),
		icon: FaBars
	}
]);
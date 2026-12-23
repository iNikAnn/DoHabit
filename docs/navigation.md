# Navigation

All routes are modal sub-routes rendered inside `ModalLayout` through React Router `Outlet`. The main page is `/`, modal pages live under `/modal/*`, and unknown paths redirect to `/`.

Route definitions are split in two places:

- `src/shared/lib/router/routes.ts` — `ROUTES`: route key, relative path, and default i18n title key.
- `src/app/providers/router/config/routeConfig.tsx` — `modalChildRoutes`: maps every `AppRouteKey` to a page element.

The split follows layer boundaries: keys and types live in `shared` for all layers, while page imports belong to `app`. `modalChildRoutes` is typed as `Record<AppRouteKey, RouteObject>`, so TypeScript fails if a route key has no page or a page has no key.

## Add a modal page

Example for a page named `EXAMPLE`.

### 1. Create the page

`src/pages/example/ui/ExamplePage.tsx`:

```tsx
import styles from './ExamplePage.module.css';
import { useRouteState } from '@shared/lib/router';

function ExamplePage() {
	const { exampleId } = useRouteState<'EXAMPLE'>();

	return <div className={styles.page}>{exampleId}</div>;
}

export { ExamplePage };
```

`src/pages/example/index.ts`:

```ts
export { ExamplePage } from './ui/ExamplePage';
```

### 2. Register the route key

Add an entry to `ROUTES` in `src/shared/lib/router/routes.ts`:

```ts
EXAMPLE: {
	path: 'example',
	titleKey: 'example.title'
},
```

`path` is relative to `/modal`. `titleKey` is the default header title.

### 3. Add translations

Add `example.title` to every locale loaded in `src/shared/lib/i18n/config.ts`.

### 4. Define route state, if needed

Add the route to `ExplicitRouteStates` in `src/shared/lib/router/types.ts`:

```ts
EXAMPLE: {
	exampleId?: string;
};
```

Optional fields allow opening the page without state, including by direct URL. Required fields force callers to pass them.

### 5. Wire the page element

Add the key to `modalChildRoutes` in `src/app/providers/router/config/routeConfig.tsx`:

```tsx
EXAMPLE: {
	path: ROUTES.EXAMPLE.path,
	element: <ExamplePage />
},
```

Import `ExamplePage` from `@pages/example`. The record type enforces this entry for every route key.

### 6. Navigate to the page

`getNavigationTarget` returns `{ to, state }` props accepted by `Button` and `ListItem`:

```tsx
import { getNavigationTarget } from '@shared/lib/router';

<Button
	{...getNavigationTarget('EXAMPLE', { exampleId: '1' })}
	variant='primary'
>
	...
</Button>
```

For programmatic navigation:

```ts
const target = getNavigationTarget('EXAMPLE', { exampleId: '1' });
navigate(target.to, { state: target.state });
```

`state` may include `modalTitle` to override the default header title:

```ts
getNavigationTarget('EXAMPLE', {
	modalTitle: example.title,
	exampleId: example.id
})
```

### 7. Read route state

```ts
const { exampleId, modalTitle } = useRouteState<'EXAMPLE'>();
```

The hook returns state from the current location, or `{}` when there is none.

### 8. Verify

Run `npm run check`, then open the page both in-app and by direct URL: `/modal/example`. Check the header title and the close button.

## Behavior notes

- Use route keys in code, never raw paths.
- Header title priority: `modalTitle` from state, then `t(ROUTES[key].titleKey)`, then `DoHabit`. Static titles follow language changes.
- The header close button navigates back in history. For a direct URL open (`location.key === 'default'`) it replaces the route with `/`.
- Direct URLs carry no state, so pages must handle missing optional parameters.
- Keep `ROUTES` entries as multiline objects separated by a blank line.

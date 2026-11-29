<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## MedConnect frontend conventions

- Before implementing UI, find a comparable screen in the same workspace and check `src/shared/components` for an existing component. Preserve the workspace's layout, typography and action styles. Keep screen-specific changes in the feature or pass an explicit option to the shared component.
- For admin and reception list screens, use `admin-table/AdminListPanel.tsx` for the panel and toolbar, `admin-table/AdminListFilter.tsx` for compact filters, and `admin-table/AdminTable.tsx` for the table. Use `ScrollableTable.tsx` when another workspace needs a scrollable table. Give scroll regions an accessible label, keep action columns visible during horizontal scrolling with `stickyActions` where applicable, and show `-` for missing cell values.
- Use `pagination/DataTablePagination.tsx` for tables with record counts and page-size controls. Use `pagination/PaginationBar.tsx` for simple previous/next navigation. Preserve the screen's configured page size and return to the first page when filters change.
- Use `AutoSearchBar.tsx` for search that runs as the user types. Its default debounce is 300 ms. Use `DropdownMenu.tsx` for custom dropdowns outside the standard list filter.
- Use `Modal.tsx` for dialogs and `ToastMessage.tsx` for transient action feedback. The shared toast defaults to 4 seconds. Keep form validation near the relevant field so users can act on it.
- Use `layout/WorkspaceLayout.tsx`, `WorkspaceHeader.tsx` and `WorkspaceSidebar.tsx` where the screen follows the internal workspace layout. Keep role-specific navigation in the feature that owns it.
- After editing shared UI, check the affected screen at desktop and mobile widths when a browser is available. Verify relevant keyboard interactions and run ESLint and TypeScript checks for code changes.

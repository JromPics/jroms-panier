# Testing

Run `npm test` for automated Node domain tests and static checks. At the preparation of this patch, all 52 tests passed using Node 22.16.0. The Vue production build and actual browser interactions could not be verified in the preparation environment (Vue/Vite dependencies unavailable).

Before publishing, run `npm install`, `npm test`, `npm run build`, and `npm run preview`. Check on Windows and a phone:

- FR/DE, DE/FR, EN/DE; light and dark themes.
- Search, add, edit quantities, filter departments, mark done and reopen.
- Recipe search, desserts, favorites and serving scaling.
- Create, edit and delete own recipes; verify references in the plan.
- Plan meals for multiple days; confirm unit conversion, pantry deduction, and no duplicate transfer.
- Check budget with zero prices, missing prices, and compatible units.
- Reload, export/import a backup and test production PWA offline.
- Keyboard, focus, contrast and mobile touch targets.

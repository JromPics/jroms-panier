# Architecture

- `App.vue`: navigation, UI state, forms and user interactions.
- `catalog.js`: product identities and translations. IDs are independent of language.
- `i18n.js`: interface labels (FR, DE, EN).
- `model.js`: storage restoration, unit conversion and shopping list mutations.
- `shopping.js`: department and completion filters.
- `recipes.js`: built-in recipe catalogue and serving scaling; baseline two servings.
- `planning.js`: custom recipe validation, weekly ingredient aggregation, stock allocation and price estimates.
- `learning.js`: legacy storage compatibility only; no learning screen.
- `style.css`: responsive layout and theme tokens.
- `scripts/build-sw.mjs`: generates a versioned offline cache after production build.

The persistent state uses localStorage key `mon-panier-v1`. Restoration validates product and recipe references and retains older supported fields. Mass and volume are converted within their dimensions; pieces, packs, slices and cloves are distinct. Pantry is deducted only when the user confirms a transfer. A transfer flag prevents the same meal from being added twice by the weekly planner; this is not a transaction ledger, and deleting a transferred meal does not restore stock or remove shopping quantities. Custom recipes are manually translated and use a two-person ingredient baseline. Prices are per specified unit and totals are estimates, not receipts.

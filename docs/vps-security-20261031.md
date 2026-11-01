# VPS security release, 2026-10-31

Node 24.22.1 / Next 15.5.28 / React 19.2.9. The build never changes the database schema. Runtime credentials stay on the VPS; source, configuration and recovery evidence are managed by the VPS operations project.

Admin login keeps the configured Basic ID/password and uses an encrypted, host-bound cookie. Ordinary customer sessions retain their existing cookie names when moving to HTTPS. Unsigned admin cookies, non-admin roles, other users’ orders/addresses, invalid quantities and client-supplied prices are rejected. Prices, product types and names come from the database. Existing purchase and payment-declaration flows remain available. WEGO additionally preserves guest checkout with an automatic, encrypted order cookie and keeps product-kind shipping and all existing address fields.

`npm run lint` and `npm run test:security` verify the release. WEGO also retains `npm test`. Isolated HTTP actions, real restored database comparisons and browser checks are recorded in the operations project. No production trial orders, messages or real charges are required.

`deploy/compose.vps.yaml` pins an exact local source revision, mounts runtime-only secrets, persists WEGO uploads and retains old static assets across releases. Images and source bundles must be encrypted outside the VPS before relying on this recipe for disaster recovery. Old images and data are retained for a controlled rollback; rolling back also reintroduces old security defects. Public repositories have not been updated by this local release.

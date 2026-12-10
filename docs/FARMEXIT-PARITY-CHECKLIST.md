# Farm INN — FarmExit Public-Site Functional Parity Checklist

Status key: **Existing** = already present before this pass; **Added** = implemented in this pass; **Partial** = implemented with an explicit operational limitation.

This checklist covers the inventoried **public** FarmExit site only. FarmExit's gated owner/manager areas and any admin panel were not fully inventoried, so internal/admin parity with FarmExit is **not claimed**. Farm INN uses its own identity, copy, logo, and assets.

## Brand and navigation

| Item | Status | Notes |
|---|---|---|
| Supplied Farm INN logo | Added | Text SVG at `public/assets/farminn-logo.svg` embeds the supplied 117×82 PNG image; used in header, mobile drawer, footer, auth, static pages, admin sidebar, favicon, website-settings defaults, and project config. Displayed with `object-fit: contain` on a white/light rounded surface. |
| Farms / Management / Partnerships / Suppliers / HR nav | Existing + Added | Existing sections preserved; How It Works and List Your Farm added. |
| AR RTL / EN LTR toggle | Existing | Preserved. |
| Sign in | Existing | Email/password sign-in and registration preserved. Mobile OTP sign-in is intentionally excluded for now by owner decision. |
| Floating WhatsApp | Added | Uses `whatsapp_number` from website settings. |
| Footer buy/rent/quick-buy/quick-sell/market indicators | Existing + Added | Market-indicator anchor added. |
| Footer request manager/open requests/join as manager/owners portal/supplies/HR | Added | Links added to existing/new portal and directory routes. |
| About / Contact / Terms | Existing | Contact form is now wired to `POST /api/contact`. |
| Careers / Privacy / FAQ | Added | Real pages instead of broken links. |

## Homepage

| Item | Status | Notes |
|---|---|---|
| Hero quick-buy/quick-sell cards | Added | Original Farm INN copy. |
| Four-mode search: sale/rent/management/partnership | Existing + Added | Existing purpose routing preserved; type, area range, and EGP budget range added. |
| Governorates | Existing + Added | Seed taxonomy expanded across Egypt, including Beheira, Ismailia, Menoufia, Qalyubia, Giza, Sharqia, Beni Suef, Minya, and Fayoum. |
| Farm types | Added | Vegetable, fruit, livestock, mixed, poultry in search/forms/filters and seed taxonomy. |
| Real stats | Added | Published listings, approved-listing feddans, published opportunities, and governorates with listings come from the database; fabricated homepage values removed. |
| About/review-before-publishing | Added | Explains review and real-data statistics. |
| Buyer/renter, owner, manager entry cards | Added | Linked to marketplace/portal/professional routes. |
| Farms tabs and sorts | Added | All/sale/rent plus newest/price ascending/price descending links. |
| Management owner/manager cards and open requests | Added | Open requests are database-backed. |
| How-it-works three tabs × four steps | Added | Buyers/renters, owners, managers. |
| Market price index | Added | Average asking sale/rent per feddan by governorate from approved listings, with explicit non-valuation disclaimer. Empty state when no approved listings exist. |
| Closing CTAs | Added | List farm, quick buy, join as manager. |

## Farms marketplace

| Item | Status | Notes |
|---|---|---|
| Buy/rent, location, type, area, price filters | Existing + Added | Server-side page and API filtering expanded. |
| Quick-sale checkbox | Added | Backed by `farms.is_quick_sale`. |
| Area slider 0–500 feddans | Added | Maximum-area range control; numeric minimum retained. |
| Type checkboxes | Added | Five farm types. |
| Governorate + area | Added | Area-name fields and filter added. |
| Sale terms | Added | Installments, exchange, factory, villa, apartment, car. |
| Water / irrigation / energy / crop filters | Added | Well/canal/Nile/artesian; drip/sprinkler/flood; electricity/solar/diesel; fruit/citrus/field/palm/export. |
| Price slider 0–100M EGP | Added | Maximum-price range control; numeric minimum retained. |
| Sorts | Added | Newest, price, and area sorts in API; page exposes newest/price/area. |
| Empty state | Existing + Added | Clear-filters link and saved-search alert form. |
| Listing detail and inquiry | Existing | Preserved. |
| Favorites / compare | Added | Authenticated, database-backed; compare capped at three. |
| Visit request / content report | Added | Database-backed with owner notification for visits and admin report review. |
| Saved-search alerts | Partial | Criteria/contact are stored. External delivery is not configured; no fake delivery is claimed. |

## Management

| Item | Status | Notes |
|---|---|---|
| Marketplace and request submission | Existing + Added | New requests enter `pending_review`; portal route added. |
| Location/activity/size/type/experience filters | Added | Experience: beginner/expert/specialist. |
| Sort newest/area | Added | Server-side. |
| Proposal offer | Existing + Added | Fee/duration/details preserved. |
| Proposal experience/specialization, previous farms, availability, references | Added | Stored in dedicated columns. |
| Owner accept/reject/shortlist | Added | Owner-only status endpoint and portal controls; manager notified in-app. |
| Notifications | Added | In-app notification table and portal page. External delivery is not claimed. |

## Partnerships

| Item | Status | Notes |
|---|---|---|
| Marketplace and submission | Existing + Added | New opportunities enter `pending_review`; portal route added. |
| Location/activity/size/goal/partner-type filters | Added | Server-side. |
| Sort newest/area | Added | Server-side. |
| Detail and application/inquiry | Added | Public detail route and existing application endpoint linked from cards/detail. |
| Owner application visibility | Partial | Owner partnership API returns applications; portal list exists, but a dedicated rich application-management UI remains limited. |

## Suppliers

| Item | Status | Notes |
|---|---|---|
| Directory search and approved cards | Existing + Added | Search/category filtering is server-side; only `active` suppliers display. |
| Categories | Added | Fertilizers, seeds, irrigation equipment, machinery, animal feed, pesticides/protection. |
| Public application | Added | Name/company, Egyptian phone, category, description minimum 10 characters, privacy consent; enters `pending_review`. |
| Admin review | Added | Supplier review tab and allowlisted status transitions. |

## Human Resources

| Item | Status | Notes |
|---|---|---|
| Directory and categories | Existing + Added | Veterinarian, consultant, agricultural engineer, labor, contractor. |
| Permanent/temporary and experience filters | Added | Server-side. |
| Public application | Added | Name, Egyptian phone, category, years, qualification, bio/work history minimum 10 characters, public/private consent. |
| CV/photo uploads | Added | CV PDF max 3MB; photo JPEG/PNG/WebP max 1MB; MIME, extension, size, and file-signature checks. Files are stored under a private upload path and public static serving of that path is blocked. |
| Public display consent | Added | Directory only shows active profiles with `public_consent = 1`. |
| Admin review | Added | HR review tab and allowlisted status transitions. Private file download for admins is not exposed in this pass. |

## Quick buy and quick sell

| Item | Status | Notes |
|---|---|---|
| Quick-buy contact, desired farm, cash | Existing + Added | Desired-farm details added. |
| Repeatable real-estate/industrial/vehicle assets | Added | Description, estimated value, delete, count, and live subtotal; server validates and stores JSON plus subtotal. |
| Installments/exchange acceptance | Added | Stored explicitly. |
| Quick-sell name/phone/farm/details | Existing + Added | Activity and water source added. |
| Quick-sell installments/exchange | Existing | Preserved. |
| Marketplace-listing link | Added | Links to portal farm creation. |
| Assisted/no-publication/no-guarantee notices | Added | Shown in UI and API responses. |

## Authentication, portal, and admin

| Item | Status | Notes |
|---|---|---|
| Egyptian mobile + six-digit OTP | Excluded for now | Intentionally not implemented by owner decision; no OTP UI, endpoints, SMS configuration, or complete-profile OTP flow is active. |
| Existing email/password auth and RBAC | Existing | Preserved. Public registration never creates an admin. |
| Admin bootstrap | Added | Only from `ADMIN_EMAIL`/`ADMIN_PASSWORD` environment configuration; no default/demo admin is seeded. |
| Sample data | Added | Seeded only with `SEED_SAMPLE_DATA=true` outside production. Existing database records are not deleted by this change. |
| Portal dashboard/new farm/new management/new partnership/professional profile | Existing + Added | Dedicated portal subroutes and forms added. |
| Favorites/compare/alerts/notifications portal pages | Added | Database-backed lists. |
| Admin listings/requests/suppliers/HR/reports/users/settings/audit | Existing + Added | Supplier, HR, report/inquiry, and audit tabs added; status transitions use allowlists; website settings remain separate from account settings. |
| CSRF/origin protection | Added | Mutating API requests with a mismatched `Origin` header are rejected; existing security headers/rate limits/validation patterns preserved. |

## Database and verification limitations

- PostgreSQL remains the primary production database. Migration `003_farminn_parity.sql` is additive: new columns, tables, and indexes only.
- The pre-existing SQLite development/preview fallback was extended additively so local preview does not break; it is not introduced as a second primary production database.
- Local verification in this pass is targeted syntax/unit/render checks plus a lightweight SQLite-backed smoke test if available. Production PostgreSQL was not available for live verification, so it must be verified in the deployment environment before claiming it is live.
- No push or deployment was performed in this pass.

# Captures Moments Studio 07 — Website

A static, GitHub Pages-ready photography/content studio website with a Supabase-powered owner dashboard.

## Included

- `index.html` — public website, dynamic services/packages/gallery, service detail modal, enquiry form.
- `admin.html` — owner dashboard for services, packages, portfolio media/categories, homepage/contact settings.
- `setup.sql` — schema, seed service/category definitions, RLS policies, and Storage bucket/policies.
- `config.js` — public Supabase URL + publishable/anon key configuration.
- `assets/owner-profile.webp` — supplied owner portrait, copied without editing.
- `assets/studio-logo.webp` — official logo/badge supplied by the owner and used across the public site, admin header and favicon.
- `styles.css`, `admin.css`, `app.js`, `admin.js`.

## 1. Create and configure Supabase

1. Create a Supabase project.
2. In **Authentication → Users**, create the owner account with:
   `kailashchaudhary752@gmail.com`
   Use a strong unique password. Confirm the email if your project requires confirmation.
3. Open **SQL Editor**, paste all of `setup.sql`, and run it.
4. In **Project Settings → API** (or API Keys), copy:
   - Project URL
   - Publishable key (preferred) or legacy anon/public key
5. Edit `config.js`:
   - Replace `YOUR_SUPABASE_PROJECT_URL`
   - Replace `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY`
   - Keep `ownerEmail` as the owner email used above.
6. In **Authentication → URL Configuration**, add the deployed GitHub Pages address to the allowed redirect URLs. Example:
   `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/`
   Set the Site URL to the same origin/path as appropriate.
7. In **Authentication → Providers → Email**, keep Email enabled. Use a strong password; enable MFA for the owner account if available.

### Security model

- The browser only receives the Supabase project URL and public publishable/anon key. These are intended for public clients.
- Never put a `service_role` or secret API key in `config.js`, HTML, JavaScript, GitHub, or a browser.
- Every application table has RLS enabled. Public visitors can read only active services/packages/categories and published portfolio items. Public settings are readable for the site. Only the exact verified JWT email `kailashchaudhary752@gmail.com` can mutate rows.
- Storage bucket `studio-media` is public-read for media display; Storage RLS restricts upload/update/delete to the owner email.
- This dashboard is not hidden as a security measure; authorization is enforced by Supabase Auth and RLS. The owner email is also checked in the UI for a friendly denial, but the database policies are the real boundary.
- If the owner email ever changes, update the email in `config.js` and replace the owner email string in every owner policy in `setup.sql` (then re-run policy changes carefully).

## 2. Add packages and portfolio

1. Open `/admin.html` on the deployed site.
2. Sign in using the owner account created in Supabase.
3. Use **Services** to edit, add, reorder (via display order) and publish service entries.
4. Use **Packages** to create multiple packages for each service. Enter price, duration, features and deliverables. The public site shows only active packages.
5. Use **Portfolio** to upload up to 30 JPG/PNG/WebP images in one batch (max 12 MB each) or link a video URL. Assign a category, caption, order and publish status. The public gallery only shows published items.
6. Use **Homepage & Contact** to update the portrait URL/upload a new portrait and edit public contact links.

The database is intentionally seeded with service definitions and empty portfolio categories only. No sample prices or fabricated client portfolio are inserted. Add your actual prices and client-approved media in the Admin Panel.

## 3. GitHub Pages deployment

1. Create a GitHub repository.
2. Upload the complete contents of this folder to the repository root (not the ZIP itself).
3. In GitHub: **Settings → Pages → Deploy from a branch**. Select `main` and `/ (root)`.
4. Wait for the deployment URL. There is intentionally no `CNAME` file.
5. Add the resulting Pages URL in Supabase Auth URL Configuration.
6. Test the public website and `/admin.html`.

## 4. Local preview

Because the site uses browser modules/CDN requests, serve the folder through a local web server rather than opening `index.html` as a `file://` URL. For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## 5. Booking enquiry behaviour

A visitor selects a package, completes the enquiry form, and the browser opens a prefilled WhatsApp message to `+91 96250 35957`. The visitor reviews and sends it. Opening WhatsApp is **not** a confirmed booking; availability and confirmation happen separately with the studio.

## 6. Important implementation notes / current limits

- The provided owner photo is used as-is; the file is not face-regenerated or retouched.
- The official studio logo supplied by the owner is used as provided; it has not been regenerated or altered.
- Portfolio media is owner-managed. The supplied website screenshot is used only as a visual reference, not as portfolio content.
- Uploaded portfolio images are stored in Supabase Storage. The current upload UI validates image type and size. Video URLs are linked/embedded rather than uploaded from the browser; YouTube and Vimeo links use privacy-enhanced/player embeds, while direct MP4 URLs use the native video player.
- Deleting a gallery database row does not automatically delete its Storage object; remove unused files from Supabase Storage periodically to avoid orphaned media.
- Contact settings are read from Supabase and update the public contact links when saved from the Admin Panel.
- This package has not been connected to your live Supabase project because project URL and public key were not supplied. The database setup, policies, and front-end integration are prepared, but authentication, database reads/writes, media uploads and live end-to-end tests must be completed after your project is configured.
- For the strongest owner-only access, keep the owner email account secure, enable MFA, and do not share its password.

## 7. Test checklist after setup

- [ ] Public page loads with portrait and logo.
- [ ] Services render from Supabase.
- [ ] Each service opens its own details and package list.
- [ ] Selecting a package opens the enquiry form with service/package/price.
- [ ] WhatsApp opens with all entered details for review.
- [ ] Phone, WhatsApp, Instagram and email links open correctly.
- [ ] Owner can sign in at `/admin.html`; a different email is denied.
- [ ] Owner can add/edit/delete services and packages.
- [ ] Owner can add categories and upload/publish portfolio images.
- [ ] Public visitors cannot write to tables or upload to Storage.
- [ ] Mobile layouts checked at phone and tablet widths.
- [ ] GitHub Pages deployment and Supabase allowed redirect URL verified.

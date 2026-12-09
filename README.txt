CAPTURES MOMENTS STUDIO 07 — WEBSITE PACKAGE
================================================

FILES
- index.html                  Public website
- admin.html                  Separate owner dashboard (login protected)
- setup.sql                   Supabase database, access rules and media storage setup
- assets/kailash-profile.webp Your homepage profile photo
- CNAME                       Custom domain for GitHub Pages
- .nojekyll                   GitHub Pages helper

BRAND DETAILS ALREADY SET
- Studio: Captures Moments Studio 07
- Instagram: @CAPTUREMOMENTSSTUDIO07
- WhatsApp: +91 9625035957
- Location: Delhi NCR, India
- Device note: Samsung Galaxy S25 + Gimbal
- Domain selected: capturesmomentsstudio07.com

SERVICE FLOW
1. Visitor clicks a service card.
2. That service's detail view opens first.
3. Its packages and portfolio photos/videos are shown inside that view.
4. Visitor clicks Choose Package.
5. The booking form opens with content-creator type selection.
6. Submit opens WhatsApp with the booking details prefilled.

Wedding and Pre-Wedding use the same portfolio key: wedding.
The creator-role options include Photo Content Creator, Videography Content Creator,
Cinematic Content Creator and Film Making Content Creator.

ADMIN PANEL & OWNER-ONLY ACCESS — REQUIRED SETUP
The admin dashboard is a separate file at /admin.html. Its editing/upload functions
require a Supabase project; they are not secured by a hidden browser password.
Follow these steps before using it to publish changes:

1. Create a Supabase project at https://supabase.com/.
2. Open SQL Editor in Supabase and run the complete setup.sql file.
3. In Authentication > Users, create your own email/password account.
4. Copy your user UUID. In SQL Editor, run this command after replacing the value:
   insert into public.site_admins (user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;
5. Copy the Supabase Project URL and anon/publishable key (NOT service_role).
6. Open admin.html on your website, enter the Project URL and anon/publishable key,
   save the connection, then sign in with your owner account.
7. In index.html, replace these two placeholders near the start of its script:
   YOUR_SUPABASE_PROJECT_URL
   YOUR_SUPABASE_ANON_KEY
   Use the same Project URL and anon/publishable key. Never put a service_role key
   in either HTML file.
8. Keep index.html, admin.html, setup.sql, CNAME and the assets folder in the same
   GitHub repository root. The SQL file is for setup only; it does not need to be
   served publicly. After setup, visit /admin.html to manage content.

GITHUB PAGES / DOMAIN
1. Create a GitHub repository and upload the package contents (not the ZIP itself).
2. In repository Settings > Pages, publish from the main branch and root folder.
3. The CNAME file is already set to capturesmomentsstudio07.com.
4. Add the DNS records requested by GitHub Pages at your domain registrar, then wait
   for DNS/HTTPS provisioning. Domain registration and DNS are separate from this ZIP.

DEFAULT PRICING
The existing Wedding examples are ₹3,999 / ₹6,999 / ₹9,999. Other services are
custom-quote by default until you add their packages and prices in Admin.
Confirm your final prices, inclusions, turnaround times and travel charges before
public launch.

IMPORTANT
- Public visitors can view published content and submit WhatsApp enquiries.
- Only a user added to public.site_admins can manage website content, subject to the
  supplied Supabase Row Level Security policies.
- Keep the Supabase service_role key private; never paste it into website files.
- Portfolio photos/videos are uploaded by you through Admin after Supabase setup.
- The initial service cover photos use remote image URLs and include visual fallbacks
  if a remote image fails to load. Replace them with your own work from Admin.

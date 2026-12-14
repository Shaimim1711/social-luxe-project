# Social Luxe

Design-first website for Social Luxe and **Luxe Concierge by SL**.

## Design

- Black-and-white interface with project photographs shown in their original colours.
- Inter Tight headings, body and wordmark; Mrs Saint Delafield for the concierge signature, Allura for other calligraphy.
- Responsive desktop/mobile layouts, accessible mobile navigation, native FAQ disclosures, reduced-motion support and subtle pointer-driven 3D tilt on project and venue photos. Content is immediately visible with no scroll reveals.
- Dedicated /marketing/ and /concierge/ pages plus /the-house/, /enquire/ and draft policy pages /privacy/, /cookies/, /terms/ and /booking-policy/. The former /work/ page redirects to /marketing/.
- Five original Instagram posts move in a seamless, continuously scrolling homepage reel. Hover slows it down; pointer/touch drag adds momentum, and buttons or keyboard controls select a card. Motion pauses on keyboard focus, open dialogs, hidden tabs, offscreen galleries and the Pause control. Reduced-motion preferences disable autoplay and momentum.
- Nine documented projects with Instagram photography and official logos, filters, keyboard-accessible carousels and native project dialogs.
- The Marketing page combines the project catalogue with a venue partner collection featuring Desa Kitsuné, Giselle and Bella.

## Edit and preview

The site is static and has no npm dependencies or backend. Edit build.py, projects.json, templates/, styles.css, app.js, motion-gallery.js and hover-effects.js; run:

    python3 build.py
    python3 -m http.server 4173 --directory public

The public/ directory is committed so Vercel can deploy directly without a build toolchain.

## Enquiries

Three distinct guided enquiry routes: /enquire/ for general contact, /enquire/marketing/ and /enquire/concierge/. Each form has three steps: name, request and reply details. Marketing and Concierge support multiple services and an optional date or date range. The Preview never submits or stores answers. Social Luxe intends to receive live requests in Supabase later; no provider is connected in this version. See docs/typeform-enquiry.md for the staging handoff.

## Content status

This is an aesthetic development version.

- The website uses original photography from documented Instagram collaborations, official venue images and logos downloaded from the brands' and venues' own websites.
- The nine projects feature Ella Cervetto × The Lawn, Tyniesha Hales × Skool, Ziara Rae × PATRÓN, Jason Derulo at Pony, Wiz Khalifa's private dinner, Tori Levett × Zumana, Sevara & Josh × Savaya/PATRÓN, El × Pony and Michelle × Sana Uluwatu. Descriptions follow the role stated in each public source.
- Desa Kitsuné, Giselle and Bella are partners explicitly confirmed by the client. Their official venue photography illustrates the locations; it is not presented as a Social Luxe campaign or production.
- Projects are an editorial selection, not a performance ranking: public Instagram metrics are incomplete and not comparable.
- The homepage now features original Instagram imagery in place of the previous chrome sculpture. Generated photographs are not used.
- Archive links point to public primary-source posts with contextual descriptions. No invented results or fake testimonials.
- Service descriptions, budgets, brand typography, imagery and final business policies need client review before a branded launch.
- Search indexing is disabled in robots.txt, page metadata and Vercel headers while the site is in development.
- No custom domain, subdomain, DNS record, analytics, email automation or payment integration is configured.

See docs/research.md for brand research, docs/instagram-research-v2.md for the original project sources and docs/venue-expansion-research.md for the additional projects, venue identities and asset provenance.

Before publishing the draft policies, complete the launch review in docs/policy-launch-review.md.

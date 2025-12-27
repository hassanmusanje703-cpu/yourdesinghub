YOUR DESIGN LAB — Static site

Quick start

1. Preview locally:
   - `python -m http.server 8000` or use VS Code Live Server

2. Deploy to GitHub Pages
   - Create a GitHub repo and push this project
   - Option A (automatic): GitHub Actions workflow is included at `.github/workflows/pages.yml`. Push to `main`; the workflow will deploy the repository to GitHub Pages using `gh-pages`.
   - Option B (manual): enable GitHub Pages in repository settings, set the source to `gh-pages` or `/docs` as preferred.

SEO & Indexing
- `sitemap.xml` and `robots.txt` are included. After deployment, add your site to Google Search Console and submit the sitemap to improve indexing.

Payment integration notes:
- The site includes a client-side payment modal. For real credit-card processing we recommend using Stripe Checkout (server-side). A sample Express server is provided at `scripts/stripe-server-example.js` — start it with your Stripe secret key in `STRIPE_SECRET_KEY` and it will expose `/create-checkout-session` used by the site to redirect to Stripe Checkout.
- Do NOT store your secret key in the repo. Use environment variables (e.g., `STRIPE_SECRET_KEY=sk_test_...`).
- If you prefer a full client-only PayPal flow or another provider, tell me which provider and I can add it instead.


Notes
- Add a `CNAME` file to the root for a custom domain, and update DNS accordingly.
- The default hero image is `assets/home-bg.jpg`; replace with your preferred image to control the social preview image.

## Quick publish script
A convenience PowerShell script is available to initialize the repo, create branch `site`, commit, and (if you have the GitHub CLI `gh` installed) create a public repo `your-design-lab-site`, push, and open a PR:

```powershell
# Run from project root
./scripts/publish.ps1
```

If you don't use `gh`, create a public repo on GitHub named `your-design-lab-site`, then add the remote and push the `site` branch as shown by the script.

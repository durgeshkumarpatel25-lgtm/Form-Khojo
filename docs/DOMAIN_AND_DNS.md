# Domain & DNS Connection (`formkhojo.in`)

## 1. Connecting `formkhojo.in` to Cloudflare

1. Add `formkhojo.in` to your Cloudflare account (Free plan).
2. Update your `.in` registrar (e.g., GoDaddy, BigRock, Namecheap, Porkbun) nameservers to the two Cloudflare nameservers assigned to your zone.
3. Wait for DNS propagation (usually 15 minutes to 24 hours).

## 2. DNS & SSL/TLS Settings

- **Apex (`formkhojo.in`) & `www.formkhojo.in`:** Attach as Custom Domains directly in Cloudflare Workers / Pages → Settings → Domains & Routes.
- **SSL/TLS Encryption Mode:** Set to **Full (strict)**.
- **Always Use HTTPS:** Enabled.
- **Redirect Rule:** Redirect `www.formkhojo.in/*` → `https://formkhojo.in/$1` (HTTP 301) so canonical URLs stay consistent.

## 3. Google Search Console Integration

1. Open Google Search Console and add `https://formkhojo.in` as a URL-prefix or Domain property.
2. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` to the verification token from Google Search Console (or add the TXT DNS record in Cloudflare).
3. Submit your dynamic sitemap:
   ```text
   https://formkhojo.in/sitemap.xml
   ```
4. Confirm `https://formkhojo.in/robots.txt` is reachable and does not block `/jobs/*` or `/tools/*`.

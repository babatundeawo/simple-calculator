# Deployment notes (for the owner)

**How it works:** every push to `main` runs `.github/workflows/deploy.yml`, which publishes the site to GitHub Pages. No terminal is ever needed.

## Check a deployment
GitHub website > your repo > **Actions** tab > click the newest run. Green tick = live. Red cross = click the run, then the failed step, and read the message.

## Update later (GitHub Desktop)
1. Edit the file in any text editor (see CUSTOMIZING below).
2. Open GitHub Desktop and review the changed files.
3. Type a short summary, click **Commit to main**.
4. Click **Push origin**.
5. Wait about a minute, then refresh the site. If the old version shows, close and reopen the page; an "New version ready" bar will offer a refresh.

When you change any cached file, edit `VERSION` at the top of `sw.js` (for example `calc-v2`) so phones pick up the update.

## Roll back
GitHub website > **Pull requests** > **Closed** > open the merged pull request > **Revert**. Or, for a direct push: **Commits**, open the bad commit, click the `...` menu > **Revert**. Merge the revert and Actions redeploys.

## Custom domain
Settings > Pages > **Custom domain**. Enter it, Save, and add the DNS records GitHub shows at your domain registrar. Then update the web address in `index.html`, `sitemap.xml`, `robots.txt` and `404.html`.

## CUSTOMIZING
- Colors: top of `styles.css` (`--acc` is the accent).
- Text: `index.html`.
- Icons: replace the PNGs in `icons/` with the same file names and sizes.

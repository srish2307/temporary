# Deploy Franbella Bakehouse to GitHub Pages

This site is a static website. Its `index.html`, CSS, JavaScript, and assets are in the repository root, so GitHub Pages can publish it directly without a build step.

## 1. Create a GitHub repository

Create a repository on GitHub for this website. If you want to use GitHub Pages on a free plan, make the repository public. Do not initialize it with a README or other files; this website already has its own Git history.

## 2. Push this repository to GitHub

In a terminal opened at the website folder, add the GitHub repository as `origin` and push the `main` branch. Replace the URL with the HTTPS URL shown by your GitHub repository:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

If `origin` is already set, update it instead:

```powershell
git remote set-url origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

## 3. Enable GitHub Pages

1. In GitHub, open the repository and go to **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select branch **`main`** and folder **`/(root)`**, then click **Save**.
4. Wait for the deployment to finish. You can check its progress in the repository’s **Actions** tab.

## 4. Point `franbella.com` to GitHub Pages

In GitHub, return to **Settings → Pages**. Enter `franbella.com` in **Custom domain** and save. GitHub may add a `CNAME` file to the publishing branch; make sure a root-level `CNAME` file containing exactly `franbella.com` is present and gets pushed.

Next, sign in to the company or registrar where `franbella.com` was purchased and open its DNS management page. Add these records:

| Type | Host / Name | Value / Points to |
| --- | --- | --- |
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| CNAME | `www` | `YOUR-USERNAME.github.io` |

Replace `YOUR-USERNAME` with your GitHub username. Do not add the repository name or a path to the CNAME value. Remove conflicting records for the root (`@`) or `www` if they point elsewhere. Keep unrelated records such as MX records used for email.

DNS changes can take time to propagate. Once GitHub verifies the domain and provisions its TLS certificate, return to **Settings → Pages** and enable **Enforce HTTPS**. Check that both `https://franbella.com` and `https://www.franbella.com` load securely.

## 5. Publish future updates

After making and testing site changes, commit them and push to `main`:

```powershell
git add .
git commit -m "Describe the website update"
git push
```

GitHub Pages will deploy the updated files automatically. Check the **Actions** tab if the new version does not appear.

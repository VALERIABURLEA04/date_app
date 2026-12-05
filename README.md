# Only Us — date invitation prototype

This ASP.NET Core MVC prototype follows the supplied screens in this order:

1. Landing page with a sample invitation.
2. Choose whether to invite a boyfriend or girlfriend.
3. Choose the invitation card shape and color with a live preview.
4. Choose how the invitation opens and edit its hint text. Secret code mode lets the creator set a 4–8 digit code and test it in the phone preview.
5. Choose an invitation picture from three built-in images, or upload a personal image.
6. Choose a picture for the date screen, decide who picks the date and time, and edit the heading and button text.
7. Configure a choice screen for food, movies, activities, drinks, or places. Selecting an option highlights it in both the editor and phone preview; it remains visible. Choose one or several options. New Year themes are excluded.
8. Edit the final screen and enter the recipient's email address.

All interface text is in English. Next and Back keep the current selections. Browser Back/Forward also works. Choices are saved in the browser's `localStorage`, and uploaded images are stored in browser IndexedDB so they survive a refresh on the same device. The final page sends the invitation text directly through the configured SMTP server and reports success only after the server accepts it. A public interactive invitation link and cross-device photo delivery still require server-side storage.

The visual direction adapts the light background, pink accents, rounded cards, progress bar, and phone preview from [OnlyTeplo's date invitation page](https://onlyteplo.ru/meeting) and the supplied screenshots. The artwork and layout here are original to this project.

## Run

Open `PAD-dateAplication.sln` in Rider and run the **http** or **https** project profile. Both profiles have `launchBrowser: true` in `Properties/launchSettings.json`, so the app opens in a browser when started through a launch profile. A plain build compiles the project but does not launch it.

The project targets .NET 10. The current MVC template includes SQL Server Identity configuration; this prototype does not use accounts or the database. Later work can add persisted invitations, a public share link, and server-side validation. GitHub Pages can host a static frontend, but any ASP.NET Core backend will need separate hosting.

## Publish the interface on GitHub Pages

`docs/` contains a static version of the invitation builder for GitHub Pages. Generate it again after editing the MVC interface:

```powershell
node scripts/build-pages.mjs
```

Commit and push the updated `docs/` files to `main`. In the GitHub repository, select **Settings → Pages → Build and deployment → Deploy from a branch → main → /docs → Save**. The project site will be `https://valeriaburlea04.github.io/date_app/`. A push that changes `docs/` triggers a new Pages deployment.

GitHub Pages cannot run the ASP.NET Core API. The Pages version therefore shows the email settings as a demo and disables the send button. Email delivery works only when the ASP.NET Core app is running on a server with its Gmail settings configured.

## Set up Gmail sending

The app uses `smtp.gmail.com` on port `587` with TLS. Gmail requires an account with [2-Step Verification and an App Password](https://support.google.com/mail/answer/185833?hl=en) for this SMTP login. The Gmail address is the sender and SMTP username. Do not put the App Password in `appsettings.json` or `launchSettings.json`.

In PowerShell, from the repository root, run the setup helper:

```powershell
.\scripts\setup-gmail.ps1
```

Enter the full Gmail address as the username and the Google App Password as the password in the credential dialog. The helper saves both in .NET User Secrets outside the repository. Restart the app in Rider afterward. If SMTP is not configured or Gmail rejects the login, the page shows an error and does not claim the email was sent. The endpoint permits at most three send attempts per IP address in ten minutes.

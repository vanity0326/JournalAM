# My Journal

A personal journal you can keep using beyond 2027. It includes quick and structured entries, timeline search, follow-ups, attachments, year-in-review recaps, editable text-message and social-post drafts, and a deliberate copied-message/post capture form.

## Deploy to Netlify

1. Put this project folder in a Git repository and connect it to the Netlify site you want to use. Deploy the project root containing `netlify.toml`, `package.json`, `public/`, and `netlify/functions/`.
2. In Netlify, open **Project configuration → Environment variables** and add `JOURNAL_PIN`. Make it available to Functions in the production context. Choose a long, unique value; do not put it in the HTML or commit it to Git.
3. Deploy the site and open its URL. Enter the PIN when prompted.

The function stores entries in the site-wide `personal-journal` Netlify Blob store. Netlify documents that site-wide stores persist across deploys: [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/). Configure the secret through Netlify’s environment-variable settings: [Netlify environment variables](https://docs.netlify.com/build/environment-variables/get-started/).

## Confirming saves

After the journal opens, the status should say **Loaded from Netlify**. After saving or editing an entry, it should say **Saved to Netlify**. If the request fails, a warning says it was saved in this browser but did not sync. In Netlify, verify the `personal-journal` store under **Data & Storage → Blobs**. Download JSON backups regularly from **Data and export**.

The browser cache, Netlify Blobs, and downloaded JSON backups are not encrypted by this app. The PIN is a shared endpoint gate, not a full account/login system. Keep it private and use HTTPS.

Attachments are sent through a Netlify Function. Netlify documents a 6 MB buffered request/response limit; base64-encoded binary data reduces the practical binary payload to about 4.5 MB. A large entry or attachment can fail to sync; the journal will show a warning. See [Netlify Function limits](https://docs.netlify.com/build/functions/configuration/).

# Supabase setup

1. Open the Supabase SQL Editor for this project.
2. Run all of `supabase-schema.sql`.
3. Enable Email provider in Authentication > Providers.
4. For local development, open Authentication > Providers > Email and turn off **Confirm email**. Turn it back on before production and configure custom SMTP.
5. Create the first account through the website.
6. In Table Editor, change that account's `profiles.role` to `admin`.
7. Add the Supabase client script before the page script on each HTML page if it is not already present:

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="supabase-config.js"></script>
```

The frontend now uses Supabase directly. Keep the current backend and its uploads until any old data has been transferred. The anon key is intended for browser use; never expose a service-role key.

Profile images use the `profile-images` bucket. Audio, video, and PDF sermon buckets are private and are opened with signed URLs. Prayer points use the `prayers` table and are readable and submittable by authenticated members; admins can add or delete them. The first admin must be promoted manually in `profiles`; do not allow users to edit their own `role` or `status`.

## Permanent member deletion

The browser cannot safely delete a user from Supabase Auth. Deploy the included Edge Function from the project root:

```text
supabase functions deploy delete-member
```

The Supabase CLI supplies the project URL and service-role secret to the function. Never paste the service-role secret into any HTML or JavaScript file. After deployment, the admin delete button should call `delete-member` with `{ "userId": "the-user-id" }`, then refresh the member list.

Before removing the old backend, test registration, login, profile editing, image upload, sermon upload/playback, member approval, testimony approval, suggestions, FAQs, and logout in both a member and admin account.

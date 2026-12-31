# Hackclub Embassy - Devlogs

Hello, reviewer. 

Here are my devlogs for Embassy. No AI was used when writing these logs.

## 3/12/2026

Hello! Decided to join embassy on this day. This is the main repository with all of the project components, in a monorepo. So far, I've been spending my time scaffolding the project, which includes:

- Setting up the monorepo structure (with ``shadcn/create``)
- Initialising ``better-auth``, ``t3-env``, ``trpc``, and ``prisma``. These packages are all in their respective folders in ``/packages``
- Setting up infrastructure on my homelab with gitops support so that I can deploy the app to the internet.
- Basic auth support, including OTP, passkeys, and regular email + password signin.
- Basic UI for controlling your auth.

After, I spent the next couple days (~25th november - 3/12) designing the UI for Orca. I took a lot of inspiration from Coolify's dashboard, as I didn't know how to structure my UI yet, so I semi copied their design structure. This will get changed later.

Created the sidebar, user profile settings, and signin pages. I also added ``/packages/s3`` for profile images, which users can upload using my RustFS bucket on HC Nest.

Here are some images of my progress on the UI so far:

![](https://cdn.linus.my/public/f0ui7cwbsixsvkrfhsww.png)


(With the profile settings, I will add ability to change emails soon)
![](https://cdn.linus.my/public/ftiq7xyyx2dl7p58ohuy.png)



I will be further developing the UI in my next update, along with adding the tables for Orca Teams, as well as access control permissions for everything. Stay tuned!

## 30/12/2026

### changes prior to 30th
Just came back from my holidays! There was a couple minor changes from 3rd to 30th of december, with the majority being the **Permissions API**, and how granualar access control will work. 

For this, I created a separate ``@linuskang/permissions-api`` utility package to handle auth with different roles within the database and teams.
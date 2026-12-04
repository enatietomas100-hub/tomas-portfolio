TOMAS DEVELOPER PORTFOLIO
========================

FILES
-----
index.html       Public portfolio home page
project.html     Project detail page
project.js       Project detail content and GitHub links
admin.html       Private admin sign-in and dashboard
admin.js         Admin upload and visitor-message controls
styles.css       Responsive dark/light design
script.js        Navigation and theme controls
supabase.js      Public contact form and published gallery
supabase-config.js  Supabase project URL and publishable browser key
supabase_schema.sql Supabase tables, RLS policies, and Storage bucket
assets/profile.jpg Default profile photo

SETUP
-----
1. Keep all files and the assets folder together.
2. Open supabase_schema.sql in the Supabase SQL Editor and run it.
   If you already ran an earlier version, run this updated version too so
   the authenticated admin can read visitor messages.
3. In Supabase Authentication, create the administrator account using the
   email configured in supabase.js and the SQL policy. Disable public sign-up.
4. Confirm the Storage bucket named portfolio-media exists and is public.
   The SQL script creates it and sets access policies.
5. Upload the complete folder to the root of your GitHub Pages repository.
   Keep index.html at the repository root. Do not upload only index.html.
6. In GitHub, open Settings > Pages and publish from the main branch / root.

ADMIN
-----
Open /admin.html and sign in with the authorized Supabase administrator.
The dashboard can update the profile image, upload files up to 25 MB,
delete gallery files, and read visitor messages. Public visitors cannot use
the admin dashboard unless they have the authorized account.

PROJECT SOURCE LINKS
--------------------
Project cards open project detail pages. The Student Management System and
Bank Management System currently link to the GitHub profile's repository
list because separate project repository URLs have not yet been configured.
Replace those URLs in project.js with each project's exact GitHub URL when
available. The Personal Portfolio link points to this portfolio repository.

SECURITY
--------
The browser publishable key is intended for public website use. Never put a
Supabase secret key or database password in these files or in GitHub.
Keep Row Level Security enabled. Use fake/sample records in public coursework
screenshots and SQL files; do not publish real people's private details.


PROJECT REPOSITORIES
Student Management System: https://github.com/enatietomas100-hub/student-managment-
Web Development Experiments: https://github.com/enatietomas100-hub/get_test
The Bank Management System card remains linked to the GitHub repositories page until its exact SQL project repository is identified.

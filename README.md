# Sindhuja Naragam · Portfolio

React + Vite + three.js. Dark theme, 3D project spiral, certificate ring, swipeable cards on phones and slow devices.

## Run
    npm install
    npm run dev       # local
    npm run build     # outputs dist/

## Deploy
- **Vercel:** import the repo, framework "Vite", deploy. No settings needed.
- **GitHub Pages:** set the repository's Pages source to **GitHub Actions**. Pushing to `main` builds the Vite app and deploys `dist/` automatically. `base` is already `./`.

## Make the contact form send mail
1. Create a free form at formspree.io.
2. Paste its URL into `formEndpoint` in `src/data.js`.
Until then the form opens the visitor's email app addressed to you.

## Edit content
Everything lives in `src/data.js` (profile, projects, certificates, skills). Images are in `public/img/`.
Replace `public/Sindhuja_Naragam_Resume.pdf` to update the resume.

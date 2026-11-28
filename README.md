# Yojana Path

Yojana Path helps people in India find government schemes and employment opportunities as their circumstances change. The active pilot follows diploma holders in Uttar Pradesh from graduation to their first job. Five other life stages, from school years to later life, are available to explore as previews.

**[Open the live app](https://mayankkkp.github.io/yojana-path/)**

## Try a profile change

1. Open **My profile**, choose **Fill example profile**, then **Save & see matches**. The example represents a diploma holder in Uttar Pradesh looking for a first job.
2. Open an opportunity to see which conditions the profile meets, which questions still need answers, and which documents to prepare. Each listing links to the official provider.
3. Return to **My profile**, change **Current work status** to **Employed**, and save again. The **New since your profile update** section highlights the first-job incentive and links to its remaining eligibility checks.

## What the pilot covers

| Opportunity | What you can explore |
| --- | --- |
| National Apprenticeship Training Scheme (NATS) | Registration for apprenticeship training after a diploma or degree |
| IndianOil Technician Apprenticeship | A dated recruitment notice with trade-specific criteria and an application deadline |
| UP Rojgaar Sangam | Jobseeker registration, district job fairs and career services |
| National Career Service | Job search, counselling and employment events |
| PM Viksit Bharat Rozgar Yojana | A first-job incentive for qualifying employees entering formal employment |

Eligibility and availability are shown separately. A profile can meet the listed conditions even after an application window closes. Open the official notice to confirm the current rules and complete an application.

The app stores profile answers, bookmarks, document checklist ticks and manually entered application statuses in the current browser. Document files stay with the visitor. Use **My profile → Clear local workspace** to remove saved data.

## Run locally

Open [dist/index.html](dist/index.html) in a browser. The app uses plain HTML, CSS and JavaScript and has no build step. For a local HTTP preview with Python 3, run the following from the repository root.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Then open [the local preview](http://127.0.0.1:8000/).

## Repository layout

```text
.github/workflows/pages.yml   GitHub Pages deployment
dist/
  index.html                  App entry point
  data/catalog.js             Listings, eligibility rules, documents and source links
  scripts/app.js              Screens, navigation and browser storage
  scripts/eligibility.js      Profile matching and application deadlines
  styles/app.css              Layout, components and responsive styles
  images/                     Brand mark and journey illustration
README.md
```

## Update and publish

Edit [the catalog](dist/data/catalog.js) to add or revise a listing. Check the provider’s notice, record the verification date, and distinguish ongoing portal registration from an opening with a deadline. Keep the listing ID stable so existing bookmarks and application records still point to it.

Push changes to `main` to publish. The [Pages workflow](.github/workflows/pages.yml) deploys the contents of `dist/` at the live URL above. [View deployment runs](https://github.com/mayankkkp/yojana-path/actions/workflows/pages.yml).

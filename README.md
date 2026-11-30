# Yojana Path

[Open Yojana Path](https://mayankkkp.github.io/yojana-path/) · [Browse by life stage](https://mayankkkp.github.io/yojana-path/#stages) · [See source updates](https://mayankkkp.github.io/yojana-path/#sources)

Find official scholarships, jobs, apprenticeships and benefits across six life stages. The catalog includes national programmes and opportunities from Uttar Pradesh providers. Each listing names its source, shows eligibility information and links to the official application route.

## Try it

Use the हिन्दी / English button to switch the interface, listing details, profile, document checklists and tracking views. Ten additional NSP scholarships have scheme-specific eligibility questions and help for unsure answers. Saved listings show the next outstanding document and offer a calendar reminder for a confirmed upcoming deadline. Share listing sends the public title, deadline when published and a link. Report an issue prepares a public GitHub issue for the visitor to review and submit.

In **Opportunities**, choose a qualification and then a stream or trade, study status and relevant experience (zero months for a fresher). Select **Best fit** or **Closing soonest**. Filters use documented conditions from supported notices. Unclassified listings are available when practical filters are cleared.

In **My profile**, optionally enter a preferred name, age, individual qualifications with completion status, and years and months of relevant work. Try the Riya, Aman or Neha example in the form. Saving an example replaces the profile on this device. Changing a filter does not change the saved profile.

1. Open **Life stages** and choose **Higher education**. Open the PM-USP scholarship to see the income ceiling, Class 12 percentile rule, documents and notice.
2. In **My profile**, enter an annual family income. Return to the scholarship and answer the remaining questions to see how your answers compare with the published rules.
3. Bookmark a listing, tick a document and change its application status. Check **Saved**, **Documents** and **Applications** to see the changes.
4. Open **Source updates** to see when the directories were last retrieved and which official pages need a fresh review.

Profiles, answers, bookmarks and tracking stay in the current browser. Applications and document uploads take place on the provider’s site. This is an independent discovery project.

## Catalog and updates

| Coverage | How it works |
| --- | --- |
| National Scholarship Portal | The updater reads the student application opening and closing dates for each supported listing, alongside its official guidelines. Verification dates for institutions are excluded. |
| School, higher education, starting work, working life, home and family, later life | Each stage has reviewed listings with source links and profile checks. |
| IIT Kanpur technical, scientific and administrative jobs | The updater reads recruitment tables, including identifiable extensions. Each imported record links to the individual notice and displays a short qualification excerpt when available. |
| UP MSME schemes and services | The updater reads the public state directory and detail pages. Intake and remaining requirements are confirmed on the official page. |
| UPSC recruitment advertisements | Reads the advertisement index and links to the official notice and its Hindi version when available. Check the individual post for its deadline. |
| ICTS–TIFR staff recruitment | Reads the staff vacancy table for role, published closing date, and available qualification, marks and experience fields. |
| Reviewed national and UP programmes | The updater checks source content for changes. A reviewer updates the eligibility rules before a flagged listing can show a profile match again. |

The [GitHub Pages workflow](.github/workflows/pages.yml) runs after a push to main, on manual dispatch and on a six-hour schedule at 05:47, 11:47, 17:47 and 23:47 IST, subject to GitHub runner availability. The workflow retrieves the data, runs tests, saves the snapshot and deploys the site. It uses GitHub's built-in workflow token. [Deployment history](https://github.com/mayankkkp/yojana-path/actions/workflows/pages.yml)

The seven scheduled directories are complemented by five reference portals in **Source updates**: myScheme, UP Scholarship, National Career Service, Staff Selection Commission and UP Rojgaar Sangam. These portals open directly and have no scheduled importer here.

Hindi copy for the current catalog is bundled with the site. On refresh, new public catalog fields can be translated on the build runner using [Helsinki-NLP OPUS-MT English–Hindi](https://huggingface.co/Helsinki-NLP/opus-mt-en-hi) and its [CTranslate2 conversion](https://huggingface.co/Sams200/opus-mt-en-hi). Machine-translated listing details carry a notice. Checks stop publication if numeric facts change in translation or English text remains in a tested Hindi view. External application portals control their own languages.

A feed failure preserves its last records and successful check time. Entries that disappear from a successfully parsed directory remain addressable from saved links. Imported entries require confirmation with the provider. Dated notices use Indian Standard Time, and the final day prompts visitors to check the closing time when the source gives only a date. A source which has gone unchecked for over 48 hours is flagged.

## Repository

| Path | Contents |
| --- | --- |
| `dist/index.html`, `dist/images/`, `dist/styles/` | Website, artwork and responsive layout |
| `dist/data/catalog.js`, `dist/data/life-stages.js` | Reviewed listings and their published rules |
| `dist/data/source-updates.js` | Latest saved directory records and monitoring results |
| `dist/scripts/` | Browsing, matching, source status and local workspace |
| `tools/refresh_sources.py` | Official directory readers and source monitoring |
| `tools/check-app.cjs`, `tools/test_refresh_sources.py` | Catalog, route, eligibility and parser tests |

## Develop and maintain

Open `dist/index.html` directly or serve the static files with `python -m http.server 8000 --directory dist`. For the updater, install Python 3.12+, Node.js and the workflow's pinned HTML parser.

```sh
python -m pip install lxml==6.1.1 pypdf==6.21.4
python -m unittest discover -s tools -p "test_*.py"
python tools/refresh_sources.py
node tools/check-app.cjs
```

For a flagged reviewed listing, compare the new official notice, correct the conditions, dates and documents, and set its `verified` date to the day of human review. Preserve the listing ID and the meaning of existing saved answers. Automated retrieval dates are separate from the editorial review date.

The sources cover a selection of Indian opportunities. Government approval of an application, real-time vacancy availability and coverage of every government scheme are outside the scope of the catalog.

# Trust Journey survey site

Source of trustjourney.artandtech.dev. Vercel deploys every push to `main`.

- `survey.html`: the questionnaire as fielded on QuestionPro, read-only (`report/build_survey.py`, from the QuestionPro codebook and exports). It replaced the October interactive test survey on 2026-12-18; `spec.js` was removed with it.
- `index.html`, `nav.js`, `site.css`: home page and shared navigation.
- `journeys.html`: trust journeys from the real completed surveys (`report/build_journeys.py`). People are numbered at random; no response IDs or written answers. The 20 sample responses were removed on 2026-12-18.
- `api/submit.js`, `api/responses.js`: left over from the October test survey (Neon, `public.survey_responses`). No page calls them any more.
- `analysis.html`: the analysis of the real survey responses, open without a password since 2026-12-18 at the owner's request. It is the public build (`report/build.py --public`): no response IDs. The version with IDs stays in the private Claude artifact.

Everything in this repo outside `api/` is published as a public file. Never commit response data, exports, or the private build of the analysis (the one with response IDs) here.

Each page shows a "Last updated" line under its title in UK, PT, ET and CT time. `nav.js` reads it from `<meta name="last-updated">`; set it with `report/stamp.py PAGE.html` (pipeline) whenever a page's content changes.

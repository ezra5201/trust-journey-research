# Trust Journey survey site

Source of trustjourney.artandtech.dev. Vercel deploys every push to `main`.

- `survey.html`, `index.html`, `spec.js`, `nav.js`, `site.css`: the test site.
- `journeys.html`: trust journeys from the real completed surveys (`report/build_journeys.py`). People are numbered at random; no response IDs or written answers. The 20 sample responses were removed on 2026-12-18.
- `api/submit.js`, `api/responses.js`: save and export test responses (Neon, `public.survey_responses`).
- `analysis.html`: the analysis of the real survey responses, open without a password since 2026-12-18 at the owner's request. It is the public build (`report/build.py --public`): no response IDs. The version with IDs stays in the private Claude artifact.

Everything in this repo outside `api/` is published as a public file. Never commit response data, exports, or the private build of the analysis (the one with response IDs) here.

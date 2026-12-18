# Yue Yao — AI, Robotics & Society

Personal academic website for Yue Yao, featuring research, publications, exhibitions, education and a downloadable résumé.

Website: https://yy3462-create.github.io/

## Updating the website

The site uses plain HTML and CSS, with a small JavaScript interaction on the SVD analysis page. Edit `index.html` for content, `styles.css` for presentation, and files in `assets/` for the portrait and résumé. GitHub Pages publishes the root of the `main` branch; `.nojekyll` preserves the static files without a Jekyll build.

## Media credits

- Portrait supplied by Yue Yao.
- ReTracing photograph: Yitong Wang and Yue Yao, Figure 2 of [ReTracing](https://arxiv.org/html/2602.11242v1), CC BY 4.0. The original credit is also displayed beside the image on the website.

- EPA audit: [ACM proceedings paper](https://doi.org/10.1145/3846167.3848608). Figures 1 and 2 (left) from the [camera-ready manuscript](https://arxiv.org/html/2608.10329v2), Jianing Fan and Yue Yao, CC BY 4.0. The oral paper appears on the [Munich program](https://conference2026.eaamo.org/program/paper_session/).
- ReTracing preview video and pipeline: [official project](https://ellywang66.github.io/ReTracing/), Yitong Wang and Yue Yao. Preview transcoded to H.264 MP4 for browser compatibility. Full film linked from the CVPR Art project page.
- ReTracing motion reconstruction: Figure 5 of the [paper](https://arxiv.org/html/2602.11242v1), CC BY 4.0; resized for the website.
- Archived robot simulation asset: `media/hexapod_r4d2_d25m_mujoco.mp4` from [Co-Design Rankings Do Not Survive Realization](https://github.com/yy3462-create/codesign-realization-gap). Poster is a frame from the clip. This is a flat-ground abstract-model trajectory replay rendered in MuJoCo.
- SVD coursework figures: unchanged Figures 3 and 4 from the author-supplied *SVD as a Lens for Visual Information Structure*, Bruce Fan, Yue Yao, William Chang, Leonard Holler, MATH UN2015, Spring 2026.
- MoMA chart: regenerated from [gender_by_year_acq.csv](https://github.com/yy3462-create/moma_artist_analysis/blob/main/data/processed/gender_by_year_acq.csv). Female counts are divided by all artist–acquisition-year records (Female, Male, Unknown), summed per decade. Coverage: 1929–2016; artists may recur across years. This chart does not count artworks or globally unique artists.

Exploratory projects are presented briefly in Explorations, separately from publications. Source coursework PDFs and the unpublished locomotion manuscript are not bundled with the site.

- Featured robot project: [Locomotion Selects for Symmetry](https://jl6017.github.io/icos-codesign/), Jiong Lin, Yue Yao and Hod Lipson, Creative Machines Lab, Columbia University. Video `media/g0_444_0_r4d2_d25m_mujoco.mp4` is the official A3a abstract-model replay; poster is its 6-second frame. The older ranking-transfer repository is not the featured project link.
- Impressionist painting grid: 18 selected image records from the author-supplied `svd_dataset/metadata.csv`: Monet (3), Pissarro (5), Renoir (5), Sisley (5). Fifteen Met images are individually verified public domain, supplied under [Met Open Access / CC0](https://www.metmuseum.org/hubs/open-access); three Monet reproductions are public domain images from Wikimedia Commons. Full per-image artist, artwork, museum, source and license records are in `assets/paintings/credits.json`. Mechanical 320px maximum thumbnails retain full compositions; the gallery is an HTML grid, not a generated or flattened image. The dataset has 65 painting image records and 65 photographs; those counts do not establish 65 unique artworks.

- Oxford writing: *Materiality, Medium, and Site in Transformation: Tracing Shape of the Wind*, Yue Yao, Hilary Term 2021. Listed as an unpublished Oxford research essay in Art & Writing. Public PDF removes the candidate number, fixes handscroll viewing direction and the Huang Gongwang figure date, and trims video player strips; all other text is retained. Artwork is by Bingyi, not Yue Yao. Homepage image is the original right panel of Figure 1, credited in the essay to *Bingyi: Fuchun, 2012.05* (Rick Widmer).
- `svd.html`: *Visual Style in the Singular Spectrum*, a richer presentation of the collaborative SVD exploration. The reconstruction demo uses three genuine processed painting matrices from the supplied dataset; float64 SVD reconstructions at ranks 1, 5, 10, 20, 40, 80, 160, 320 and 512. The demo is a new explanatory computation, not a rerun of all reported group statistics. `assets/svd-demo/data.json` records image paths, retained energy fractions and relative Frobenius errors. Images show clipped 8-bit grayscale values; metrics use unrounded matrices. Full-rank reconstruction errors are below 3e-15. Figures 1, 3 and 4 from the original report retain their numbering.

- UBC writing: *Memory, Space, and Selfhood in Transition: Yin Xiuzhen’s Heterotopographic Vision of Beijing*, Yue Yao, 2019. Listed as a symposium presentation in the [official UBC program](https://ahva.ubc.ca/events/event/15th-annual-undergraduate-art-history-symposium/), not as a confirmed journal publication. The supplied 11-page essay is preserved unchanged. Homepage image is Figure 1, *Portable City: Beijing* (2001), extracted without cropping; © 2019 Yin Xiuzhen, courtesy of Pace Gallery. The artwork is by Yin Xiuzhen; Yue Yao is the essay author.

- *Becoming* (2026, 3:24) plays in a dialog directly from Selected work and the Robot Design in Motion section. The 1080p video with its original stereo track loads on demand. The Droplet chapter of the AI Design Workflow page also includes a muted preview. Concept and robot design by Yue Yao, photography by Keely Huang.
- The *Becoming* cover comes from the mirrored set at 00:27.87. The AI workflow cover shows the hinge pin at 00:13.5 in the leg assembly video. The *Locomotion Selects for Symmetry* cover shows an ICOS floor test, and the standing photograph shows the four-legged prototype. Both images document later hardware work. The two gait videos remain simulation replays.
- The *Robot Design in Motion* cover shows the three ICOS shell CAD diagrams. The linked full figure includes the scores, reflection plane legend and servo mount.
- The ICOS prototype view uses a stabilized forward-and-reverse camera move from the December 1 footage. The full 360° view uses the rotation from the ICOS 4332 CAD assembly video. The original standing photograph is linked below the films.
- `robotics.html` opens with an interactive diagram based on the final slide of Yue Yao’s *My AI Workflow for Robot Design*. `workflow-map.js` switches between the overview and two cases, keeping the same step selected for comparison. The model reviews are summaries. The Droplet case covers form studies, the eight-servo constraint, 132 simulated walks per design, an overnight file review, the leg assembly guide and the team’s supported bench test. Clips 3, 4 and 5 from the presentation supply the additional simulated gait, 12-step assembly and manual joint check. The hand-held clip was converted from HDR to SDR for browser playback.
- The ICOS case covers V79–V83, a comparison between a photo of the jammed bolt and its CAD view, and the electronics tray. The 4332 assembly and shared-shell simulation come from Yue Yao’s [November ICOS build record](https://github.com/yy3462-create/icos-weekly-update). The V82 steel pin was a proposal. The separate FreeCAD quadruped joint sweep is linked after the two cases.
- Selected work retains eight static covers. Video previews play silently in view and respect reduced motion. A visitor can pause motion or open a film with playback controls. Closing the player stops the film and resumes eligible previews.
- The *Kinetic Characters* gallery pairs four story animatics with the original concept sheets for Longneck, the one-eyed wooden character, the pendulum painter and Zip. The Selected work gallery uses a studio render of the one-eyed automaton, Zip and Longneck. All are from Yue Yao’s character design series.

## Search discovery

The homepage has a canonical URL, a name-and-affiliation title, and ProfilePage/Person JSON-LD identifying Yue Yao and her existing GitHub and LinkedIn profiles. Open Graph metadata supplies shared-link previews. `robots.txt` allows crawling and points to `sitemap.xml`, whose last-modified dates reflect actual page changes. These make the site understandable and discoverable; they do not guarantee Google indexing or name-query ranking.

To inspect Google indexing, verify the URL-prefix property `https://yy3462-create.github.io/` in Google Search Console using its supplied HTML verification tag or file, then submit `sitemap.xml` and request indexing for the homepage and `svd.html`. Google account sign-in is required. The Google-supplied HTML verification tag is retained in the homepage; preserve it when editing the page to maintain ownership verification.

# Molecule/Medicine in Numbers

One static page of counts about pharmacology, from the approved drugs themselves to their targets, measured potencies, pharmacokinetics, trials, manufacturing and approvals. The sources are the public files of ChEMBL, the Guide to Pharmacology, the RCSB PDB, GPCRdb, ClinVar, HGNC, NCI-ALMANAC, ClinicalTrials.gov, FDA, EMA and the CiPA repository. The charts are SVG that `src/charts.js` draws, each with its numbers as a table and a CSV. The molecules are drawn from ChEMBL molfiles. The page runs without other libraries.

The buttons at the top show part of the page. `?lens=basic`, `?lens=clinical`, `?lens=safety` and `?lens=genomics` in the address do the same.

## Commands

| Command | What it does |
| --- | --- |
| `npm run serve` | Serves the page at http://127.0.0.1:8080/ |
| `npm run lint` | Runs ESLint, Stylelint and html-validate, which also reject comments |
| `npm test` | Runs the linters, the unit tests, and Playwright tests at desktop and phone widths |
| `npm run snapshot` | Rebuilds `src/snapshot.js` from the public sources |
| `npm run snapshot -- targets network kinome` | Rebuilds only the named sections |

The section names are `chembl`, `drugs`, `chemistry`, `targets`, `network`, `kinome`, `gtopdb`, `genetics`, `structures`, `activities`, `agreement`, `kinetics`, `almanac`, `pk`, `ddi`, `cipa`, `trials`, `reporting`, `psychoactive`, `recalls`, `nitrosamines`, `shortages`, `excipients`, `approvals`, `orangebook`, `ema` and `biosimilars`. A name the script does not know stops the run. Set `SNAPSHOT_CACHE` to a folder to keep the downloaded files between runs. The end-to-end tests need a Chromium for Playwright, which `npx playwright install chromium` downloads.

## Publishing

The `Publish site` workflow deploys to https://collide2954.github.io/molecule-medicine/ after every push to `master` and after each weekly snapshot. The repository's Pages source must be set to GitHub Actions.

`.github/workflows/snapshot.yml` rebuilds the data every Sunday. When a source fails, its section keeps the last values, the run shows a warning, and the page shows the range of dates.

## Files

- `src/queries.js` has every API and file behind the numbers.
- `src/facts.js` has the sources, the landmark molecules, the decoder examples and the fixed tables, each with a source.
- `src/findings.js`, `src/targets.js`, `src/bioactivity.js`, `src/pharmacokinetics.js`, `src/trials.js`, `src/manufacturing.js` and `src/approvals.js` compute the counts of each part and write the first sentence of each section.
- `src/chem.js` reads and packs molfiles, finds rings and ring systems, and computes the bond geometry the drawings use.
- `src/theory.js` and `src/pk.js` hold the receptor and dosing models the two explorers draw. `src/stats.js` holds quantiles, densities, Kaplan–Meier curves and the agreement statistics.
- `src/charts.js` draws the charts.
- `scripts/snapshot.mjs` pulls the data every week, one module per group of sections. `scripts/sections.mjs` runs each section and keeps the last good values when one fails. `scripts/export.mjs` writes the data to `snapshot.json`, which the page links as a download.
- `og.png` is the preview picture of a shared link.

## Reading the numbers

An approved drug is a parent compound that ChEMBL lists at maximum phase 4, approved in at least one jurisdiction, with its salts and hydrates folded in. First approval years are the earliest approval ChEMBL records. For medicines older than modern registration they come later than first use. Drugs@FDA dates every application approved before 1 January 1982 to that day, and ChEMBL inherits those dates.

Targets are the ones ChEMBL's mechanisms of action name for approved drugs. A drug–target pair is one drug on one target, so a drug acting on three targets makes three pairs. Each caption says whether it counts drugs, targets or pairs. 

Protein classes come from ChEMBL's protein classification, taking the deepest class among a target's components. Targets that are mRNA, ribosomes or other non-proteins are filed by kind. Genes of drug targets are those of human single-protein and protein-complex targets, matched to HGNC by UniProt accession, because protein families and groups list every member. The genetic support figure is a fixed table from Minikel et al. 2024 and does not change weekly.

Kinome selectivity is S(3 µM), the share of wild-type kinase constructs bound with Kd below 3 µM, beside the Gini coefficient of each inhibitor's affinities.

Counts of ChEMBL activity records come from the Elasticsearch index behind ChEMBL's web interface, which aggregates all 24 million records in one request. The per-document pulls for Davis 2011, Karaman 2008, Klaeger 2017 and K4DD use the same index. Davis 2011 repeats most of the Kd values it shares with Karaman 2008, so the agreement figure pairs Davis with the kinobeads study instead, which used another method. NCI-ALMANAC scores are NCI's own. Each combination well is scored against the Bliss expectation from the single-drug wells on the same plate, averaged by cell line and then across cell lines.

The explorers compute their curves in the page and fetch nothing. Human PK values are the median, for each approved drug, of the oral bioavailability, half-life and plasma protein binding that ChEMBL abstracts from whole-body human studies. They come from studies of different designs and populations, so read them as typical values. CiPA margins divide each IC50 by the free therapeutic Cmax in FDA's CiPA repository, pinned to one commit.

Trial counts come from the ClinicalTrials.gov API, one count per request. A drug trial is an interventional study with a drug or biologic intervention. Phases are as registered. Phase 1/2 and 2/3 trials stay apart in the design grids and fold into phase 2 and phase 3 in the registrations chart. The reporting cohort is interventional phase 2 to 4 trials flagged as studying an FDA-regulated drug or biologic whose actual primary completion fell in 2018 to 2021.

A results submission counts in the month it falls in, so the 12-month mark is a year to the day. Trials without results are censored at the snapshot date, and trials that filed a certification or extension request to delay form their own curve. The flag arrived with the final rule of 42 CFR Part 11. Most drug trials in the window registered before the rule took effect on 18 January 2017 and never set the flag, so they are left out. 

A psychedelic or cannabinoid trial counts when a drug, biologic or supplement intervention carries the compound's name, another name or a code name. DMT leaves out multiple sclerosis trials, where the letters stand for disease-modifying therapy, and ketamine counts in trials of depression. Development success rates and R&D costs are fixed tables from Wong, Siah and Lo 2019, Wouters et al. 2020 and DiMasi et al. 2016, and they do not change weekly.

A recall here is one product in an openFDA enforcement report, so a single recall event can count once for each product in it. Years are when FDA's weekly report listed it. Causes are read from the reason FDA records, first from the category that opens it, such as "Lack of Assurance of Sterility" or "CGMP Deviations", then from the rest of the text. Any reason that names a nitrosamine counts as a nitrosamine recall, whatever its category.

Shortages are FDA's list as openFDA serves it, one listing per package, folded here into one entry per drug name, and current if any of its packages is. The Inactive Ingredient Database is read from the newest quarterly file on FDA's download page. The solvent and elemental impurity limits are fixed tables typed from ICH Q3C(R8) and Q3D(R2).

A novel approval is the first approval of an NDA that Drugs@FDA classes as chemical type 1, a new molecular entity, alone or with type 4, or of a BLA of type 1. An antibody is a BLA whose ingredient is named for -mab. Drugs@FDA counts approvals that CDER's own lists leave out, so a year's total can run one or two above CDER's.

Priority review and orphan designation come from Drugs@FDA's review priority and submission properties. FDA and EMA approvals are paired by substance name, lower-cased with salts, hydrates and four-letter biologic suffixes dropped. The EU side is EMA's first centralized authorization of a substance that is neither a generic nor a biosimilar. Generic approvals are approved original ANDAs. Equivalence codes, patents and exclusivities come from the Orange Book data files, with each patent counted once per application and pediatric extensions folded into their patent. Biosimilars are FDA's own list, which dates some approvals to the month only.

Molecular weight, ALogP, polar surface area, hydrogen-bond donors and acceptors, rotatable bonds, rule-of-five violations and QED are the properties ChEMBL calculates.

Rings, ring systems, Fsp3 and elements are computed here from ChEMBL's 2D molfiles. Rings are the smallest set of smallest rings. A ring is aromatic when its π electrons number 4n + 2, counting double bonds shared across a fused system. Ring systems join rings that share an atom and keep exocyclic double-bonded atoms, as Bemis–Murcko frameworks do. Stereocenters are counted from ChEMBL's canonical SMILES.

# Future website direction for TrySoup

This is a product-site direction document for a future redesign of `trysoup.dev`. It is separate from the current internship deliverable: the shipped site in this repository is a company/project catalogue driven by `site.json`, not a replacement for the live product website.

## 1. What the live site already does well

The current site has a clear product promise at the top: a user's dataset and one YAML file produce a fine-tuned model. It immediately follows that promise with a primary getting-started action and a copyable install command. The page then shows a first-run workflow, from installation and configuration through data preparation, training, and using the adapter. Farther down, it organizes the product by jobs and capabilities, explains layer streaming, gives hardware context, and answers common questions.

That information architecture is a good base. The redesign should preserve its directness and command-first character rather than turning the product into a generic AI SaaS landing page.

## 2. Design patterns selected from human-made templates

- **Human+Machine — BYQ Studio**: use its modular project/page thinking and confident typographic hierarchy. Apply this to capability pages and case-study-like technical explanations, not to its dramatic hero photography.
- **Tessel — Masterthemes**: use generous spacing, thin rules, restrained navigation, and a clear separation between primary headlines and secondary labels. Its calm layout is a useful counterweight to dense technical content.
- **Planar — Medium Rare**: use reusable visual tiles to explain individual product actions and states. Build tiles from real Soup CLI concepts—config, dataset, run state, adapter, serving endpoint—instead of stock images or generic decorative illustrations.

Do not copy template assets, exact layouts, or proprietary components. Treat these as design references only.

## 3. Proposed design system

### Visual character

Keep the current Soup identity recognizable: warm off-white surfaces, deep ink, and a restrained terracotta/copper accent for the editorial layer. Use a darker terminal/workbench surface for commands, configuration, output previews, and benchmark panels. Avoid using large gradients or generic AI imagery as the primary visual language.

### Typography and layout

Use a strong sans-serif for interface and body copy, a compact monospace for commands and technical metadata, and large fluid headings with short line lengths. Use a consistent 8px spacing rhythm, a 72rem content width, thin separators, and one restrained card radius. Keep project/capability tiles visually related without making every section a card.

### Reusable components

- `CommandBlock`: command text, Copy action, optional prompt/output state, and a clear success/error announcement.
- `WorkflowStep`: numbered step, concise explanation, command/config fragment, and resulting artifact.
- `CapabilityTile`: one job to be done, who needs it, supported inputs, output, and a link to documentation.
- `EvidencePanel`: metric, model/hardware/software context, run version, date, and a link to the underlying measurement record.
- `HardwareMatrix`: tested device, VRAM, model/quantization, supported state, and evidence level.
- `CompatibilityRow`: integration/tool name, level of support, and documentation link.
- `FAQItem`: native accessible disclosure, with keyboard and reduced-motion support.

## 4. Proposed information architecture for the real product site

1. **Hero** — one sentence describing the outcome, one sentence describing local fine-tuning, primary CTA to Quickstart, secondary CTA to Docs, and the install command above the fold.
2. **First run** — a compact five-step path: install, initialize config, inspect/add data, train, use/serve/export the adapter. Each step should show an actual command and a small output/config preview.
3. **Choose your job** — task-oriented entry points such as teach, align, migrate a config, decide whether to ship, serve/export, and train on Mac. Each tile should route to a specific guide, not just another generic marketing section.
4. **Capabilities** — reusable product tiles showing the actual CLI workflows, data inspection, recipes, model compatibility, serving/export, and other supported features.
5. **Layer streaming** — a deeper technical explainer with a simple layer-by-layer visual, what remains resident, what moves between CPU/NVMe and VRAM, and the cases where it helps. Keep the BETA label visible.
6. **Evidence and measurements** — link each performance or correctness claim to its measurement record. Put version, hardware, model, sequence length, quantization, and caveats beside the number. Do not present measurements from different clocks or software versions as directly comparable.
7. **Hardware and compatibility** — practical requirements and a tested/limited/unsupported distinction. Do not imply a guarantee from a single benchmark.
8. **Docs, community, and FAQ** — task-first links, concise troubleshooting, installation requirements, licensing, and contribution paths.

## 5. Content and trust rules

- Keep claims tied to a published docs page, test, or measurement record.
- Mark experimental capabilities (including layer streaming) as beta wherever they appear, not only in one section.
- Label measured results with the exact tested environment and version; preserve caveats and superseded measurements.
- Prefer concrete commands and generated output over abstract claims such as “powerful” or “revolutionary”.
- Distinguish “works in principle”, “tested”, “verified bit-exact”, and “supported” as different evidence levels.
- Use real CLI captures/config snippets only when they are current and reproducible.

## 6. Responsive behavior

On small screens, keep the install command and first-run steps ahead of long capability grids. Stack capability tiles in one column, preserve command wrapping, collapse the hardware matrix into labelled rows, and make the main Docs/Quickstart actions easy to reach. Avoid hover-only interactions. Respect `prefers-reduced-motion` and keep all information available without animation.

## 7. Delivery sequence

1. Confirm current product capabilities and the canonical docs/measurement URLs with the maintainers.
2. Design the hero, first-run sequence, command block, capability tile, and evidence panel as the core component set.
3. Build the new homepage and Quickstart path first; keep the current docs URLs working.
4. Add task-specific capability pages and the layer-streaming explainer.
5. Add the evidence panel and hardware matrix only after every displayed value is tied to a source record.
6. Run mobile accessibility, performance, and content accuracy reviews before replacing the live site.

## 8. Scope boundary

The current repository implements the data-driven company/project catalogue required by the selection task. This document records a future product-site direction; it does not change the live `trysoup.dev` website or deploy a redesign there.

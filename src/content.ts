/**
 * Page copy that more than one component needs (and the JSON-LD reads).
 * Every number here comes from the product brief. Do not add metrics that are not verified.
 */

export const META = {
  title: 'ZAiFi CAD: legacy paper blueprints rebuilt as real 2D CAD (DXF R2018)',
  description:
    'Turn torn, coffee-stained blueprint scans into clean AutoCAD DXF R2018 and layered SVG with true circular arcs. Deterministic Rust solver, air-gapped Docker option.',
};

export const HERO_NOTES = [
  'Stains and creases cleared in under 3.0 s.',
  '4,000+ scan specks removed. No manual pre-cleanup.',
  'Geometry from a deterministic 11-stage Rust solver.',
  'Opens in AutoCAD as DXF R2018. Strictly 2D.',
];

export const MATRIX = {
  columns: ['Manual redraft', 'Raster auto-tracer', 'Generative AI', 'ZAiFi CAD'],
  rows: [
    {
      label: 'Curves',
      cells: ['Redrawn as arcs, by hand', 'Shattered into 48+ polyline segments', 'Plausible, unverified', 'True circular arcs'],
    },
    {
      label: 'Stains and folds',
      cells: ['Worked around by eye', 'Traced as if they were geometry', 'Can be read as features', 'Cleared in under 3.0 s'],
    },
    {
      label: 'Geometry comes from',
      cells: ["A drafter's reading of the scan", 'Pixel boundaries', "A model's best guess", 'The ink, fitted with math'],
    },
    {
      label: 'Same scan, twice',
      cells: ['Two drafters, two drawings', 'Changes with threshold settings', 'Can differ on every run', 'Same drawing, every time'],
    },
    {
      label: 'Cost per drawing',
      cells: ['$150 and 48 hours', 'Cheap, then manual cleanup', 'Cheap, then a full manual check', 'Free preview to start'],
    },
  ],
};

export const FAQ = [
  {
    q: 'How is this different from a raster auto-tracer?',
    a: 'An auto-tracer follows pixels. It traces coffee stains as if they were part of the part, and shatters every curve into 48 or more broken polyline segments. ZAiFi CAD fits the ink instead: straight edges with total least squares, curves with Pratt’s circular-arc fit. A circle comes back as one CIRCLE entity and an arc as one ARC.',
  },
  {
    q: 'Does AI hallucinate or change my dimensions?',
    a: 'No. The geometry comes from a deterministic mathematical solver written in Rust, not from a generative model. There is no guessing step, and the same scan produces the same drawing every time.',
  },
  {
    q: 'Our drawings are confidential. Do they touch the cloud?',
    a: 'The free browser preview runs on our hosted service. For confidential archives, the air-gapped plant deployment runs ZAiFi CAD as a Docker container inside your factory LAN, with 0 outbound sockets and no cloud upload. Your drawings are never used to train any model.',
  },
  {
    q: 'Does it output 3D STEP or STL?',
    a: 'No. ZAiFi CAD is strictly 2D today. You get AutoCAD DXF R2018, ASME color-coded layered SVG and CAD Sketch JSON.',
  },
  {
    q: 'Which software opens the output?',
    a: 'The DXF R2018 file opens directly in AutoCAD, SolidWorks, Fusion and QCAD, and in 2D laser and CNC CAM software. The layered SVG keeps each line type on its own color-coded layer.',
  },
  {
    q: 'Can I try it before talking to anyone?',
    a: 'Yes. Upload a scanned drawing of up to 16 MB to the free 2D browser preview. There is no signup.',
  },
];

export const PLANS = [
  {
    item: 1,
    name: 'Free 2D Browser Preview',
    for: 'Checking one drawing today',
    includes: 'See your scan rebuilt as 2D geometry in the browser. No signup. Files up to 16 MB.',
    price: '$0',
    cta: 'Upload a drawing',
    href: 'https://cad.zai-fi.com/',
    kind: 'primary' as const,
  },
  {
    item: 2,
    name: 'Shop & CAD Pro',
    for: 'Machine shops and drafting teams',
    includes: 'Batch export to AutoCAD DXF R2018 and ASME layered SVG.',
    price: 'Early access',
    cta: 'Request early access',
    subject: 'Shop & CAD Pro early access',
    kind: 'ghost' as const,
  },
  {
    item: 3,
    name: 'Air-Gapped Plant Docker',
    for: 'OEM plants with confidential archives',
    includes: '100% offline deployment inside your factory LAN, with 0 outbound sockets.',
    price: 'Custom pilot',
    cta: 'Book a pilot',
    subject: 'Air-gapped plant pilot',
    kind: 'ghost' as const,
  },
];

export const NOTES = [
  {
    slug: 'traced-circle',
    title: 'Why a traced circle comes back in 48 pieces',
    summary: 'Auto-tracers follow pixel boundaries, so one bore becomes a pile of short segments.',
    body: [
      'A raster auto-tracer has no idea what a circle is. It walks the boundary of the dark pixels and approximates what it finds with short straight segments. One bore turns into dozens of polyline pieces, broken wherever the ink faded and joined by extra loops wherever a coffee stain sat.',
      'In CAD that means a cleanup job. In CAM it is worse: every segment posts as its own short G01 move, and the toolpath stutters around what should have been one smooth arc.',
      'ZAiFi CAD treats the ink as evidence rather than as the answer. It gathers the pixels that belong to a curve and asks which circle explains them best.',
    ],
  },
  {
    slug: 'total-least-squares',
    title: 'Total least squares, or why vertical edges do not break',
    summary: 'Measure error perpendicular to the line and every orientation fits equally well.',
    body: [
      'Ordinary least squares measures error straight up and down. That works for gentle slopes and fails badly on near-vertical edges, which a drawing is full of.',
      'Total least squares measures the perpendicular distance from each ink pixel to the candidate line, so a vertical wall fits exactly as well as a horizontal base. The answer comes in closed form from the covariance of the points: no iterations to tune, no starting guess, and the same input always gives the same line.',
    ],
  },
  {
    slug: 'pratt-fit',
    title: 'Pratt’s circle fit, and the case against guessing',
    summary: 'A stable algebraic fit for arcs, with no model deciding what the drawing probably meant.',
    body: [
      'For curves, ZAiFi CAD uses Pratt’s algebraic circle fit (1987). It finds the circle whose equation best explains the sampled ink, with a normalisation that stays accurate on short arcs, where simpler algebraic fits drift towards circles that are too small.',
      'Like the line fit, it is deterministic. Nothing weighs what a drawing probably looked like. When the drawing is the contract with your machinist, the geometry should come from the ink on the page, not from whatever a generative model found plausible.',
    ],
  },
  {
    slug: 'lookup-table',
    title: 'Cleaning a sheet in under three seconds',
    summary: 'Why a 1D lookup table is the right first tool for coffee rings and folds.',
    body: [
      'Scan damage is mostly tonal. Stains are warm mid-tones, folds are soft gradients, and specks are scattered noise on top. Ink is the darkest, most consistent thing on the sheet.',
      'A 1D lookup table maps every input intensity to an output intensity in a single pass, so separating ink from damage costs one table read per pixel. Vectorised across the sheet, that is the core of how ZAiFi CAD clears coffee rings, folds and 4,000+ specks in under 3.0 seconds, without anyone pre-cleaning the scan.',
    ],
  },
];

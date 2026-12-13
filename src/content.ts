/**
 * Page copy that more than one component needs (and the JSON-LD reads).
 * Every number here comes from the product brief. Do not add metrics that are not verified.
 */

export const META = {
  title: 'ZAiFi CAD: turn paper drawings into CAD files (DXF)',
  description:
    'Turn old, stained paper drawings into clean 2D CAD files without redrawing by hand. DXF for AutoCAD plus SVG and JSON, with true circles and arcs. Free preview, or offline.',
};

export const MATRIX = {
  columns: ['Redraw by hand', 'Tracing tool', 'AI image tool', 'ZAiFi CAD'],
  rows: [
    {
      label: 'Curves',
      cells: ['Drawn as arcs, by a person', 'Broken into 48+ short lines', 'Look right, but not checked', 'True circles and arcs'],
    },
    {
      label: 'Stains and folds',
      cells: ['A person looks past them', 'Traced as part of the drawing', 'Can be mistaken for features', 'Removed in under 3 seconds'],
    },
    {
      label: 'Where the lines come from',
      cells: ['A person reading the scan', 'The edges of pixels', "The AI's best guess", 'Your ink, measured with math'],
    },
    {
      label: 'Same scan, twice',
      cells: ['Two people draw it differently', 'Changes with the settings', 'Can change every time', 'Same result every time'],
    },
    {
      label: 'Cost per drawing',
      cells: ['$150 and 48 hours', 'Cheap, then cleanup by hand', 'Cheap, then check everything', 'Free preview to start'],
    },
  ],
};

export const FAQ = [
  {
    q: 'How is this different from a tracing tool?',
    a: 'A tracing tool just follows the dark pixels. It traces coffee stains as if they were part of the drawing, and breaks every curve into 48 or more short lines. ZAiFi CAD measures your ink instead and draws true lines, circles and arcs. A circle comes back as one circle.',
  },
  {
    q: 'Does AI guess or change my sizes?',
    a: 'No. The drawing is made by a fixed set of math steps, not by generative AI. Nothing is guessed, and the same scan gives the same drawing every time.',
  },
  {
    q: 'Our drawings are private. Do they go to the cloud?',
    a: 'The free preview runs on our servers. For private drawings, we can install ZAiFi CAD inside your factory network. It has no internet connection, nothing is uploaded, and your drawings are never used to train any model.',
  },
  {
    q: 'Do you make 3D STEP or STL files?',
    a: 'No. ZAiFi CAD is 2D only today. You get AutoCAD DXF R2018, color-coded layered SVG and JSON files.',
  },
  {
    q: 'Which software can open the files?',
    a: 'The DXF file opens in AutoCAD, SolidWorks, Fusion and QCAD, and in 2D laser and CNC software. The SVG file keeps each kind of line on its own colored layer.',
  },
  {
    q: 'Can I try it without talking to anyone?',
    a: 'Yes. Upload a scanned drawing of up to 16 MB to the free preview in your browser. No sign-up.',
  },
];

export const PLANS = [
  {
    item: 1,
    name: 'Free Browser Preview',
    for: 'Trying one drawing today',
    includes: 'See your scan as a clean 2D drawing in your browser. No sign-up. Files up to 16 MB.',
    price: '$0',
    cta: 'Upload a drawing',
    href: 'https://sketch2cad-web.onrender.com/',
    kind: 'primary' as const,
  },
  {
    item: 2,
    name: 'Shop & CAD Pro',
    for: 'Machine shops and drawing teams',
    includes: 'Convert many drawings at once into DXF (AutoCAD 2018) and SVG.',
    price: 'Early access',
    cta: 'Request early access',
    subject: 'Shop & CAD Pro early access',
    kind: 'ghost' as const,
  },
  {
    item: 3,
    name: 'Offline Plant Edition',
    for: 'Plants with private drawings',
    includes: 'Runs fully inside your factory network, with no internet connection.',
    price: 'Custom pilot',
    cta: 'Book a pilot',
    subject: 'Offline plant pilot',
    kind: 'ghost' as const,
  },
];

export const NOTES = [
  {
    slug: 'traced-circle',
    title: 'Why a traced circle comes back in 48 pieces',
    summary: 'Tracing tools follow pixel edges, so one round hole turns into many short lines.',
    body: [
      'A tracing tool does not know what a circle is. It walks around the dark pixels and copies the edge with short straight lines. One round hole becomes dozens of pieces, broken where the ink faded and tangled wherever there was a coffee stain.',
      'In CAD that means cleanup by hand. On a CNC machine it is worse: every piece becomes its own small move, so the tool stutters around what should be one smooth curve.',
      'ZAiFi CAD treats the ink as a clue, not the answer. It collects the pixels that belong to a curve and asks which circle fits them best.',
    ],
  },
  {
    slug: 'total-least-squares',
    title: 'How we fit straight lines, even upright ones',
    summary: 'Measuring straight to the line works the same at every angle.',
    body: [
      'The simplest way to fit a line measures the error straight up and down. That works for flat lines and fails on nearly upright ones, and a drawing is full of those.',
      'ZAiFi CAD measures the shortest distance from each ink pixel to the line instead, so an upright wall fits as well as a flat base. This is called total least squares. It gives the answer directly, with no settings to tune, and the same input always gives the same line.',
    ],
  },
  {
    slug: 'pratt-fit',
    title: 'How we fit circles without guessing',
    summary: 'A known math method finds the circle that matches your ink. No AI decides what you meant.',
    body: [
      'For curves, ZAiFi CAD uses Pratt’s circle fit, a method published in 1987. It finds the circle that best matches the inked pixels, and it stays accurate even on short arcs, where simpler methods tend to give circles that are too small.',
      'Like the line fit, it always gives the same result for the same input. Nothing guesses what the drawing probably looked like. When your machinist works from the drawing, the shapes should come from the ink on the page.',
    ],
  },
  {
    slug: 'lookup-table',
    title: 'Cleaning a sheet in under three seconds',
    summary: 'Why a simple brightness table removes coffee stains and folds so quickly.',
    body: [
      'Most scan damage is about shade. Stains are warm middle tones, folds are soft shadows, and specks are scattered dots. Ink is the darkest and most even thing on the page.',
      'A lookup table turns each shade of the scan into a new shade in a single pass, so separating ink from damage costs one table read per pixel. Run across the whole sheet at once, this is the core of how ZAiFi CAD clears coffee rings, folds and 4,000+ specks in under 3.0 seconds, with no cleanup by you first.',
    ],
  },
];

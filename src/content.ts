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
    href: 'https://cad.zai-fi.com/',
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

export const STEPS = [
  { title: 'Clean the scan', text: 'Stains, folds and specks are lifted off the ink.' },
  { title: 'Redraw the shapes', text: 'Ink is measured and redrawn as lines, arcs and circles.' },
  { title: 'Sort into layers', text: 'Outlines, centre lines and sizes are kept apart.' },
  { title: 'Download the file', text: 'Take the DXF into your CAD program, plus SVG and JSON.' },
];

export const GLOSSARY = [
  { term: 'DXF', def: 'A drawing file format that CAD, laser and CNC programs can read.' },
  { term: 'Layer', def: 'A named group of lines, such as outline, centre lines or dimensions.' },
  { term: 'Total least squares', def: 'Fits a straight line by the shortest distance from each ink pixel to it, so it works at any angle.' },
  { term: 'Pratt fit', def: 'A method published in 1987 that finds the circle best matching the inked pixels, even on short arcs.' },
];

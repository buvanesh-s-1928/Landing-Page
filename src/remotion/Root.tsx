import { useEffect, useState } from 'react';
import { Composition, continueRender, delayRender, staticFile } from 'remotion';
import '@fontsource-variable/archivo/standard.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { FILM, PipelineFilm } from './PipelineFilm';

/**
 * Remotion CLI entry, for rendering the pipeline film to MP4 (Product Hunt, LinkedIn).
 * One-time setup:  npm i -D @remotion/cli@4.0.547
 * Preview:         npm run film:studio
 * Render:          npm run film:render   ->  out/zaifi-pipeline.mp4
 */

const scan = staticFile('bh-001/scan-aligned.webp');
const clean = staticFile('bh-001/scan-cleaned.webp');

function FilmForRender() {
  const [handle] = useState(() => delayRender('Loading BH-001 rasters and fonts'));
  useEffect(() => {
    let pending = 3;
    const done = () => {
      pending -= 1;
      if (pending === 0) continueRender(handle);
    };
    for (const src of [scan, clean]) {
      const img = new Image();
      img.onload = done;
      img.onerror = done;
      img.src = src;
    }
    document.fonts.ready.then(done, done);
  }, [handle]);
  return <PipelineFilm scanSrc={scan} cleanSrc={clean} />;
}

export const RemotionRoot = () => (
  <Composition
    id="PipelineFilm"
    component={FilmForRender}
    durationInFrames={FILM.durationInFrames}
    fps={FILM.fps}
    width={FILM.width}
    height={FILM.height}
  />
);

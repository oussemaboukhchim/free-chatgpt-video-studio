// Main video composition — scenes cut cleanly on script boundaries from src/data/words.json.
import React from 'react';
import { Html5Audio, Sequence, staticFile } from 'remotion';
import { NotebookStage } from './components/NotebookStage';
import { IntroScene } from './scenes/IntroScene';
import { ResultScene } from './scenes/ResultScene';
import { cutBefore, DURATION_FRAMES, FPS, TIMING, toFrame } from './timing';

type Scene = { id: string; from: number; to: number; C: React.FC<{ from: number }> };

const TOTAL_SEC = DURATION_FRAMES / FPS;

const SCENES: Scene[] = [
  { id: 'intro', from: 0, to: cutBefore('Compare one hundred'), C: IntroScene },
  { id: 'result', from: cutBefore('Compare one hundred'), to: TOTAL_SEC, C: ResultScene },
];

export const Video: React.FC = () => (
  <NotebookStage>
    {/* Background music bed (quiet under voiceover, fuller when voiceover is omitted) */}
    <Html5Audio src={staticFile('music.wav')} volume={TIMING.audio ? 0.14 : 0.32} />
    {TIMING.audio ? <Html5Audio src={staticFile(TIMING.audio)} volume={1.0} /> : null}
    {SCENES.map((s) => (
      <Sequence
        key={s.id}
        name={s.id}
        from={toFrame(s.from)}
        durationInFrames={Math.max(1, toFrame(s.to) - toFrame(s.from))}
        premountFor={30}
      >
        <s.C from={s.from} />
      </Sequence>
    ))}
  </NotebookStage>
);

import React from 'react';
import {Composition} from 'remotion';
import {KasihAba} from './KasihAba';
export const RemotionRoot: React.FC = () => (<>
  <Composition id="AbaTes30" component={KasihAba} durationInFrames={240} fps={30} width={1080} height={1920} />
  <Composition id="AbaTes60" component={KasihAba} durationInFrames={480} fps={60} width={1080} height={1920} />
  <Composition id="Aba30" component={KasihAba} durationInFrames={1110} fps={30} width={1080} height={1920} />
  <Composition id="Aba60" component={KasihAba} durationInFrames={2220} fps={60} width={1080} height={1920} />
</>);

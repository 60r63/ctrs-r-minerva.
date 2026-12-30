import React from 'react';
import {Composition} from 'remotion';
import {Intro} from './Intro';
import {Buho} from './Buho';
import {Heridas} from './Heridas';
import {Heridas2} from './Heridas2';
import {Heridas3} from './Heridas3';
import {Heridas4} from './Heridas4';
import {Heridas5} from './Heridas5';
import {Heridas6} from './Heridas6';
import {MapaViejo, MAPA_DUR} from './serie/MapaViejo';
import {LaVentana, VENTANA_DUR, VentanaPortada} from './serie/LaVentana';
import {LaJarra, JARRA_DUR, JarraPortada} from './serie/LaJarra';
import {LaGrieta, GRIETA_DUR, GrietaPortada} from './serie/LaGrieta';
import {CasaFria, CASA_DUR, CasaPortada} from './serie/CasaFria';
import {LaCaja, CAJA_DUR, CajaPortada} from './serie/LaCaja';
import {MetaSeMueve, META_DUR, MetaPortada} from './serie/MetaSeMueve';
export const Root: React.FC = () => (
  <>
    <Composition id="Intro" component={Intro} durationInFrames={150} fps={30} width={1080} height={1920} />
    <Composition id="Buho" component={Buho} durationInFrames={Math.ceil(25.6 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas" component={Heridas} durationInFrames={Math.ceil(26.6 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas2" component={Heridas2} durationInFrames={Math.ceil(26.6 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas3" component={Heridas3} durationInFrames={Math.ceil(30.4 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas4" component={Heridas4} durationInFrames={Math.ceil(28.0 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas5" component={Heridas5} durationInFrames={Math.ceil(24.1 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="Heridas6" component={Heridas6} durationInFrames={Math.ceil(25.2 * 30)} fps={30} width={1080} height={1920} />
    <Composition id="MapaViejo" component={MapaViejo} durationInFrames={Math.ceil(MAPA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="MetaSeMueve" component={MetaSeMueve} durationInFrames={Math.ceil(META_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="MetaPortada" component={MetaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="LaCaja" component={LaCaja} durationInFrames={Math.ceil(CAJA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="CajaPortada" component={CajaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="CasaFria" component={CasaFria} durationInFrames={Math.ceil(CASA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="CasaPortada" component={CasaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="LaVentana" component={LaVentana} durationInFrames={Math.ceil(VENTANA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="VentanaPortada" component={VentanaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="LaJarra" component={LaJarra} durationInFrames={Math.ceil(JARRA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="JarraPortada" component={JarraPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="LaGrieta" component={LaGrieta} durationInFrames={Math.ceil(GRIETA_DUR * 30)} fps={30} width={1080} height={1920} />
    <Composition id="GrietaPortada" component={GrietaPortada} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);

import { Composition } from "remotion";
import { AuraVideo } from "./AuraVideo";
import { CuerpoExtremo, CuerpoProps, calcularMetadatosCuerpo } from "./cuerpo/CuerpoExtremo";
import { calcularTimeline } from "./cuerpo/timeline";
import { Downey, DowneyProps, metadatosDowney, timelineDowney } from "./downey/Downey";
import { Downey3D } from "./downey3d/Downey3D";
import { DowneyShort, ShortProps, metadatosShort } from "./downey/DowneyShort";
import { ModelSheet } from "./godzilla/ModelSheet";
import { GodzillaProps, GodzillaVideo, metadatosGodzilla } from "./godzilla/GodzillaVideo";
import { calcularTiempo } from "./godzilla/tiempo";
import { KaijuModelSheet } from "./kaiju/ModelSheet";
import { KaijuProps, KaijuVideo, metadatosKaiju } from "./kaiju/KaijuVideo";
import { calcularTiempo as tiempoKaiju } from "./kaiju/tiempo";
import { KaijuShort, KaijuShortProps, metadatosKaijuShort } from "./kaijushort/KaijuShort";
import { calcularTiempoS } from "./kaijushort/tiempo";
import { SuenoModelos } from "./sueno/Modelos";
import { SuenoProps, SuenoVideo, metadatosSueno } from "./sueno/SuenoVideo";
import { calcularTiempoZ } from "./sueno/tiempo";
import { Stallone, StalloneProps, metadatosStallone, timelineStallone } from "./stallone/Stallone";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AuraVideo"
        component={AuraVideo}
        durationInFrames={15 * 30}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="CuerpoExtremo"
        component={CuerpoExtremo}
        // la duración real se calcula con el audio de narración (calculateMetadata)
        durationInFrames={calcularTimeline(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, volumenMusica: 0.14 } satisfies CuerpoProps}
        calculateMetadata={calcularMetadatosCuerpo}
      />
      <Composition
        id="Stallone"
        component={Stallone}
        durationInFrames={timelineStallone(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, volumenMusica: 0.2 } satisfies StalloneProps}
        calculateMetadata={metadatosStallone}
      />
      <Composition
        id="Downey"
        component={Downey}
        durationInFrames={timelineDowney(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, pista: "mezcla" } satisfies DowneyProps}
        calculateMetadata={metadatosDowney}
      />
      <Composition
        id="Downey3D"
        component={Downey3D}
        durationInFrames={timelineDowney(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, pista: "mezcla" } satisfies DowneyProps}
        calculateMetadata={metadatosDowney}
      />
      <Composition
        id="DowneyShort"
        component={DowneyShort}
        durationInFrames={1500}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ manifiesto: null } satisfies ShortProps}
        calculateMetadata={metadatosShort}
      />
      <Composition
        id="Godzilla"
        component={GodzillaVideo}
        // la duración real se calcula con el audio de la narración (calculateMetadata)
        durationInFrames={calcularTiempo(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, pista: "mezcla" } satisfies GodzillaProps}
        calculateMetadata={metadatosGodzilla}
      />
      <Composition
        id="Kaiju"
        component={KaijuVideo}
        durationInFrames={tiempoKaiju(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, pista: "mezcla" } satisfies KaijuProps}
        calculateMetadata={metadatosKaiju}
      />
      <Composition
        id="KaijuShort"
        component={KaijuShort}
        durationInFrames={calcularTiempoS(null).totalF}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ manifiesto: null, pista: "mezcla" } satisfies KaijuShortProps}
        calculateMetadata={metadatosKaijuShort}
      />
      <Composition id="KaijuModelSheet" component={KaijuModelSheet} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition id="GodzillaModelSheet" component={ModelSheet} durationInFrames={90} fps={30} width={1920} height={1080} />
      <Composition
        id="Sueno"
        component={SuenoVideo}
        durationInFrames={calcularTiempoZ(null).totalF}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ manifiesto: null, subtitulos: true, pista: "mezcla" } satisfies SuenoProps}
        calculateMetadata={metadatosSueno}
      />
      <Composition id="SuenoModelos" component={SuenoModelos} durationInFrames={120} fps={30} width={1920} height={1080} />
    </>
  );
};

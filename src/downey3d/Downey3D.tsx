import React from "react";
import { Downey, DowneyProps } from "../downey/Downey";
import { E1 } from "./E1";
import { E2 } from "./E2";
import { E3 } from "./E3";
import { E4 } from "./E4";
import { E5 } from "./E5";
import { E6 } from "./E6";
import { E7 } from "./E7";
import { E8 } from "./E8";
import { E9 } from "./E9";
import { E10 } from "./E10";

/** El mismo vídeo (voz, música, subtítulos y tiempos) con todas las escenas en 3D. */
const ESCENAS_3D: Record<string, React.FC> = { s1: E1, s2: E2, s3: E3, s4: E4, s5: E5, s6: E6, s7: E7, s8: E8, s9: E9, s10: E10 };

export const Downey3D: React.FC<DowneyProps> = (props) => <Downey {...props} escenas={ESCENAS_3D} />;

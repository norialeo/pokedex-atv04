import { TOTAL_POKEMON } from "../../config/appConfig";
import "./Emblem.css";

const CENTRO = 100;

/** Os 151 traços do mostrador (um por Pokémon); a cada 10, um traço mais longo. */
const TRACOS = Array.from({ length: TOTAL_POKEMON }, (_, i) => {
  const angulo = (i / TOTAL_POKEMON) * 2 * Math.PI - Math.PI / 2;
  const longo = i % 10 === 0;
  const r1 = longo ? 80 : 85;
  const r2 = 92;
  return {
    x1: CENTRO + r1 * Math.cos(angulo),
    y1: CENTRO + r1 * Math.sin(angulo),
    x2: CENTRO + r2 * Math.cos(angulo),
    y2: CENTRO + r2 * Math.sin(angulo),
    longo,
  };
});

/**
 * Emblema do atlas: um mostrador com 151 traços e uma rosa dos ventos.
 * Decorativo (aria-hidden).
 */
export default function Emblem({ size = 40, className = "" }) {
  return (
    <svg className={`emblema ${className}`} viewBox="0 0 200 200" width={size} height={size} aria-hidden="true" focusable="false">
      <circle cx={CENTRO} cy={CENTRO} r="97" className="emblema__aro" />
      <g className="emblema__tracos">
        {TRACOS.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} className={t.longo ? "is-longo" : undefined} />
        ))}
      </g>
      <circle cx={CENTRO} cy={CENTRO} r="62" className="emblema__aro emblema__aro--fino" />
      <path className="emblema__rosa" d="M100 44 L109 91 L156 100 L109 109 L100 156 L91 109 L44 100 L91 91 Z" />
      <circle cx={CENTRO} cy={CENTRO} r="9" className="emblema__centro" />
    </svg>
  );
}

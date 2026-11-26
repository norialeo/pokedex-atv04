import { STAT_MAX } from "../../config/appConfig";
import { STATS } from "../../model/Pokemon";
import "./StatRadar.css";

const CX = 150;
const CY = 140;
const RAIO = 96;
const ANEIS = [0.25, 0.5, 0.75, 1];

function ponto(indice, fracao) {
  const angulo = (-90 + indice * (360 / STATS.length)) * (Math.PI / 180);
  return [CX + RAIO * fracao * Math.cos(angulo), CY + RAIO * fracao * Math.sin(angulo)];
}

const juntar = (pontos) => pontos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/**
 * Gráfico de radar (hexágono) com os seis atributos, na escala de 0 a 255.
 * A tabela de atributos ao lado traz os mesmos números para leitores de tela,
 * então o gráfico é decorativo.
 */
export default function StatRadar({ pokemon, destaque, cor }) {
  const forma = STATS.map((stat, i) => ponto(i, Math.min(1, pokemon.stats[stat.key] / STAT_MAX)));

  return (
    <svg className="radar" viewBox="0 0 300 280" style={{ "--radar-cor": cor }} aria-hidden="true" focusable="false">
      {ANEIS.map((fracao) => (
        <polygon key={fracao} className="radar__anel" points={juntar(STATS.map((_, i) => ponto(i, fracao)))} />
      ))}
      {STATS.map((stat, i) => {
        const [x, y] = ponto(i, 1);
        return <line key={stat.key} className="radar__eixo" x1={CX} y1={CY} x2={x} y2={y} />;
      })}

      <g key={pokemon.id} className="radar__forma">
        <polygon points={juntar(forma)} />
        {forma.map(([x, y], i) => (
          <circle key={STATS[i].key} cx={x} cy={y} r="3.2" />
        ))}
      </g>

      {STATS.map((stat, i) => {
        const [x, y] = ponto(i, 1.22);
        return (
          <text
            key={stat.key}
            className={`radar__legenda${stat.key === destaque ? " is-destaque" : ""}`}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
          >
            <tspan x={x} dy="-0.45em">
              {stat.curto}
            </tspan>
            <tspan x={x} dy="1.15em" className="radar__valor">
              {pokemon.stats[stat.key]}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

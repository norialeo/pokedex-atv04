import { STAT_MAX } from "../../config/appConfig";
import "./StatBar.css";

/**
 * Linha de um atributo nos detalhes: nome, régua (escala 0-255) e valor.
 * O atributo do "ponto forte" ganha a cor do marcador.
 */
export default function StatBar({ label, valor, destaque = false, atraso = 0 }) {
  const porcentagem = Math.max(0, Math.min(100, (valor / STAT_MAX) * 100));

  return (
    <div className="regua" data-destaque={destaque || undefined} style={{ "--pct": `${porcentagem}%`, "--atraso": `${atraso}ms` }}>
      <span className="regua__nome">{label}</span>
      <span
        className="regua__trilho"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={STAT_MAX}
        aria-valuenow={valor}
      >
        <span className="regua__preenchido" />
      </span>
      <span className="regua__valor">{valor}</span>
    </div>
  );
}

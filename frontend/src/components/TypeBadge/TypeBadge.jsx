import "./TypeBadge.css";

/** Etiqueta de tipo: losango na cor do tipo + nome em pt-BR. */
export default function TypeBadge({ type, size = "md" }) {
  return (
    <span className={`etiqueta etiqueta--${size}`} style={{ "--tipo-cor": type.cor }}>
      <span className="etiqueta__losango" aria-hidden="true" />
      {type.nome}
    </span>
  );
}

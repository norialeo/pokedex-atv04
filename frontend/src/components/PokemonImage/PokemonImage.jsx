import { useState } from "react";
import semImagem from "../../assets/images/sem-imagem.svg";

/**
 * <img> com imagem reserva: se a PokéAPI não responder, mostra sem-imagem.svg.
 * Guardamos qual src falhou, então ao trocar de Pokémon a tentativa recomeça.
 */
export default function PokemonImage({ src, alt, className, lazy = true, width, height }) {
  const [srcQueFalhou, setSrcQueFalhou] = useState(null);
  const falhou = srcQueFalhou === src;

  return (
    <img
      className={className}
      src={falhou ? semImagem : src}
      alt={alt}
      width={width}
      height={height}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      draggable={false}
      data-fallback={falhou || undefined}
      onError={() => {
        if (!falhou) setSrcQueFalhou(src);
      }}
    />
  );
}

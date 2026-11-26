import { useState } from "react";
import "./TrainerAvatar.css";

/**
 * Imagem do treinador (Pokémon Showdown). Tenta cada URL em ordem;
 * se nenhuma carregar, mostra as iniciais.
 * Decorativa: o nome do treinador sempre aparece ao lado.
 */
export default function TrainerAvatar({ trainer, size = 64 }) {
  // Guardamos de qual treinador é a tentativa, para recomeçar se o treinador mudar.
  const [tentativa, setTentativa] = useState({ id: trainer.id, indice: 0 });
  const indice = tentativa.id === trainer.id ? tentativa.indice : 0;
  const src = trainer.sprites[indice];

  return (
    <span className="trainer-avatar" style={{ "--tamanho": `${size}px` }} aria-hidden="true">
      {src ? (
        <img
          key={src}
          src={src}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setTentativa({ id: trainer.id, indice: indice + 1 })}
        />
      ) : (
        <span className="trainer-avatar__iniciais">{trainer.iniciais}</span>
      )}
    </span>
  );
}

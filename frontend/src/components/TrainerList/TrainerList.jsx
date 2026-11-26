import { useEffect } from "react";
import TrainerCard from "./TrainerCard";
import "./TrainerList.css";

/**
 * Registro dos treinadores do JSON.
 * destaque = { id, vez } vem da prancha do Pokémon: rola até o treinador,
 * coloca o foco nele e acende a linha por um instante.
 */
export default function TrainerList({ treinadores, destaque, onOpenPokemon }) {
  useEffect(() => {
    if (!destaque) return;
    const linha = document.getElementById(`treinador-${destaque.id}`);
    if (!linha) return;

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    linha.scrollIntoView({ block: "center", behavior: reduzir ? "auto" : "smooth" });
    linha.focus({ preventScroll: true });

    const cor = getComputedStyle(document.documentElement).getPropertyValue("--acento-fundo").trim();
    linha.animate?.([{ backgroundColor: cor }, { backgroundColor: cor, offset: 0.5 }, { backgroundColor: "transparent" }], {
      duration: reduzir ? 1 : 1600,
      easing: "ease-out",
    });
  }, [destaque]);

  return (
    <ol className="registros">
      {treinadores.map((trainer, i) => (
        <li key={trainer.id}>
          <TrainerCard trainer={trainer} posicao={i + 1} onOpenPokemon={onOpenPokemon} />
        </li>
      ))}
    </ol>
  );
}

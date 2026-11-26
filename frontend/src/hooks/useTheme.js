import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../config/appConfig";
import { gravarStorage, lerStorage } from "../utils/storage";

const CONSULTA_ESCURO = "(prefers-color-scheme: dark)";

/** O script do index.html já aplicou o tema; aqui só lemos o que ele decidiu. */
function temaInicial() {
  const aplicado = document.documentElement.dataset.theme;
  if (aplicado === "light" || aplicado === "dark") return aplicado;
  return window.matchMedia(CONSULTA_ESCURO).matches ? "dark" : "light";
}

/**
 * Modo noturno. Na primeira visita segue o tema do sistema;
 * depois que a pessoa escolhe, a escolha fica salva.
 */
export function useTheme() {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    const raiz = document.documentElement;
    raiz.dataset.theme = tema;
    raiz.style.colorScheme = tema;
  }, [tema]);

  // Sem escolha salva, acompanha a troca de tema do sistema.
  useEffect(() => {
    const consulta = window.matchMedia(CONSULTA_ESCURO);
    const aoMudar = (evento) => {
      if (!lerStorage(STORAGE_KEYS.theme)) setTema(evento.matches ? "dark" : "light");
    };
    consulta.addEventListener("change", aoMudar);
    return () => consulta.removeEventListener("change", aoMudar);
  }, []);

  const alternarTema = useCallback(() => {
    const novo = tema === "dark" ? "light" : "dark";
    gravarStorage(STORAGE_KEYS.theme, novo);
    setTema(novo);
  }, [tema]);

  return { tema, alternarTema };
}

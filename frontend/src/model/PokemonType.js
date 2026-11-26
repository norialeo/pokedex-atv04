/** Tipo "Typeless" da coleção types. É o tipo dado a quem vem da API com types: [] (ex.: Mew). */
export const TYPELESS_ID = 0;
export const TYPELESS_NAME = "Typeless";

/** Nome em pt-BR e cor de cada tipo (pelo nome em inglês do JSON). */
const TIPOS = {
  Typeless: { nome: "Sem tipo", cor: "#68A090" },
  Normal: { nome: "Normal", cor: "#A8A77A" },
  Fire: { nome: "Fogo", cor: "#EE8130" },
  Water: { nome: "Água", cor: "#6390F0" },
  Grass: { nome: "Planta", cor: "#7AC74C" },
  Electric: { nome: "Elétrico", cor: "#F7D02C" },
  Ice: { nome: "Gelo", cor: "#96D9D6" },
  Fighting: { nome: "Lutador", cor: "#C22E28" },
  Poison: { nome: "Venenoso", cor: "#A33EA1" },
  Ground: { nome: "Terrestre", cor: "#E2BF65" },
  Flying: { nome: "Voador", cor: "#A98FF3" },
  Psychic: { nome: "Psíquico", cor: "#F95587" },
  Bug: { nome: "Inseto", cor: "#A6B91A" },
  Rock: { nome: "Pedra", cor: "#B6A136" },
  Ghost: { nome: "Fantasma", cor: "#735797" },
  Dark: { nome: "Sombrio", cor: "#705746" },
  Dragon: { nome: "Dragão", cor: "#6F35FC" },
  Steel: { nome: "Aço", cor: "#B7B7CE" },
};

const TEXTO_CLARO = "#ffffff";
const TEXTO_ESCURO = "#1c1c1e";

function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [claro, escuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (escuro + 0.05);
}

/** Escolhe branco ou quase-preto, o que tiver mais contraste com o fundo. */
function corDoTexto(fundo) {
  return contraste(fundo, TEXTO_CLARO) >= contraste(fundo, TEXTO_ESCURO) ? TEXTO_CLARO : TEXTO_ESCURO;
}

/** Tipo pronto para a tela: { id, name, nome, cor, corTexto }. */
export function createType({ id, name }) {
  const info = TIPOS[name] ?? { nome: name, cor: "#8A8A8A" };
  return Object.freeze({
    id: Number(id),
    name,
    nome: info.nome,
    cor: info.cor,
    corTexto: corDoTexto(info.cor),
  });
}

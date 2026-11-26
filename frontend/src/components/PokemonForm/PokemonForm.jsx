import { useId, useState } from "react";
import { STAT_MAX, STAT_MIN } from "../../config/appConfig";
import { STATS, toPokemonRequest } from "../../model/Pokemon";
import Icon from "../Icon/Icon";
import Modal from "../Modal/Modal";
import "./PokemonForm.css";

function valoresIniciais(pokemon) {
  if (!pokemon) {
    return { id: "", name: "", ...Object.fromEntries(STATS.map((s) => [s.key, ""])), tipo1: "", tipo2: "" };
  }
  const [tipo1, tipo2] = pokemon.types.filter((t) => t.id > 0).map((t) => t.name);
  return {
    id: String(pokemon.id),
    name: pokemon.name,
    ...Object.fromEntries(STATS.map((s) => [s.key, String(pokemon.stats[s.key])])),
    tipo1: tipo1 ?? "",
    tipo2: tipo2 ?? "",
  };
}

/** Mesmas regras da API (PokemonRequest), para avisar antes de enviar. */
function validar(valores, editando) {
  const erros = {};
  if (!editando && valores.id.trim() !== "") {
    const id = Number(valores.id);
    if (!Number.isInteger(id) || id < 1) erros.id = "Use um número inteiro positivo (ou deixe vazio).";
  }
  if (valores.name.trim() === "") erros.name = "Informe o nome.";
  else if (valores.name.trim().length > 30) erros.name = "No máximo 30 caracteres.";

  for (const { key } of STATS) {
    const texto = valores[key].trim();
    const valor = Number(texto);
    if (texto === "") erros[key] = "Obrigatório.";
    else if (!Number.isInteger(valor) || valor < STAT_MIN || valor > STAT_MAX) erros[key] = `De ${STAT_MIN} a ${STAT_MAX}.`;
  }
  if (valores.tipo2 && valores.tipo2 === valores.tipo1) erros.types = "Os dois tipos são iguais.";
  return erros;
}

/**
 * Cadastro (pokemon = null) e edição de um Pokémon.
 * onSalvar(corpo) envia para a API e devolve uma Promise; erros da API aparecem nos campos.
 */
export default function PokemonForm({ pokemon, tipos, proximoId, onSalvar, onFechar }) {
  const editando = pokemon !== null;
  const idBase = useId();
  const [valores, setValores] = useState(() => valoresIniciais(pokemon));
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const total = STATS.reduce((soma, { key }) => soma + (Number(valores[key]) || 0), 0);

  function alterar(campo, valor) {
    setValores((atual) => {
      const novo = { ...atual, [campo]: valor };
      if (campo === "tipo1" && !valor) novo.tipo2 = ""; // sem tipo principal, não há segundo tipo
      return novo;
    });
    setErros((atual) => {
      const chave = campo.startsWith("tipo") ? "types" : campo;
      if (!(chave in atual)) return atual;
      const { [chave]: _, ...resto } = atual;
      return resto;
    });
  }

  async function enviar(evento) {
    evento.preventDefault();
    const encontrados = validar(valores, editando);
    setErros(encontrados);
    setErroGeral(null);
    if (Object.keys(encontrados).length > 0) {
      const primeiro = evento.currentTarget.querySelector("[aria-invalid='true']");
      primeiro?.focus();
      return;
    }

    const corpo = toPokemonRequest({
      id: editando || valores.id.trim() === "" ? null : Number(valores.id),
      name: valores.name,
      stats: Object.fromEntries(STATS.map(({ key }) => [key, Number(valores[key])])),
      types: [valores.tipo1, valores.tipo2],
    });

    setEnviando(true);
    try {
      await onSalvar(corpo);
    } catch (erro) {
      setErros(erro.campos ?? {});
      setErroGeral(erro.message);
      setEnviando(false);
    }
  }

  const campo = (nome) => ({
    id: `${idBase}-${nome}`,
    "aria-invalid": erros[nome] ? "true" : undefined,
    "aria-describedby": erros[nome] ? `${idBase}-${nome}-erro` : undefined,
  });

  const mensagem = (nome) =>
    erros[nome] ? (
      <span id={`${idBase}-${nome}-erro`} className="form__erro">
        {erros[nome]}
      </span>
    ) : null;

  return (
    <Modal
      aberto
      bloqueado={enviando}
      onFechar={onFechar}
      rotulo={editando ? `Espécie ${pokemon.numero}` : "Nova espécie"}
      titulo={editando ? `Editar ${pokemon.name}` : "Cadastrar Pokémon"}
      largura={620}
    >
      <form className="form" onSubmit={enviar} noValidate>
        <div className="form__linha form__linha--identidade">
          <label className="form__campo form__campo--numero">
            <span className="rotulo">Número</span>
            <input
              {...campo("id")}
              className="form__input"
              inputMode="numeric"
              value={valores.id}
              onChange={(e) => alterar("id", e.target.value)}
              placeholder={String(proximoId)}
              disabled={editando}
              title={editando ? "O número não muda na edição" : "Vazio = próximo número livre"}
            />
            {mensagem("id")}
          </label>

          <label className="form__campo">
            <span className="rotulo">Nome</span>
            <input
              {...campo("name")}
              className="form__input form__input--nome"
              value={valores.name}
              onChange={(e) => alterar("name", e.target.value)}
              maxLength={30}
              autoComplete="off"
              autoFocus
            />
            {mensagem("name")}
          </label>
        </div>

        <fieldset className="form__grupo">
          <legend className="rotulo">Tipos</legend>
          <div className="form__linha">
            <label className="form__campo">
              <span className="form__sub">Principal</span>
              <select
                {...campo("types")}
                className="form__input"
                value={valores.tipo1}
                onChange={(e) => alterar("tipo1", e.target.value)}
              >
                <option value="">Sem tipo</option>
                {tipos.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="form__campo">
              <span className="form__sub">Secundário</span>
              <select
                className="form__input"
                value={valores.tipo2}
                onChange={(e) => alterar("tipo2", e.target.value)}
                disabled={!valores.tipo1}
                aria-invalid={erros.types ? "true" : undefined}
              >
                <option value="">Nenhum</option>
                {tipos
                  .filter((t) => t.name !== valores.tipo1)
                  .map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.nome}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          {mensagem("types")}
        </fieldset>

        <fieldset className="form__grupo">
          <legend className="rotulo">
            Atributos base <span className="form__total">· total {total}</span>
          </legend>
          <div className="form__atributos">
            {STATS.map((stat) => (
              <label key={stat.key} className="form__campo">
                <span className="form__sub">{stat.label}</span>
                <input
                  {...campo(stat.key)}
                  className="form__input form__input--numero"
                  type="number"
                  inputMode="numeric"
                  min={STAT_MIN}
                  max={STAT_MAX}
                  value={valores[stat.key]}
                  onChange={(e) => alterar(stat.key, e.target.value)}
                />
                {mensagem(stat.key)}
              </label>
            ))}
          </div>
        </fieldset>

        {erroGeral && (
          <p className="modal__erro" role="alert">
            {erroGeral}
          </p>
        )}

        <div className="modal__acoes">
          <button type="button" className="botao" onClick={onFechar} disabled={enviando}>
            Cancelar
          </button>
          <button type="submit" className="botao botao--cheio" disabled={enviando}>
            <Icon name={editando ? "edit" : "plus"} size={17} />
            {enviando ? "Salvando…" : editando ? "Salvar alterações" : "Cadastrar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

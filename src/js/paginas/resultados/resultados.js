import './resultados.css';
import { esc, normalizar, itemEndereco } from '../../componentes/html.js';
import {
  estadoCarregando, estadoErro, estadoVazio, estadoSemInternet, aoTentarDeNovo
} from '../../componentes/estados.js';
import { buscarPorEndereco } from '../../servicos/api.js';
import { salvarNoCache, lerDoCache, avisoDadosSemInternet } from '../../servicos/cache.js';

const ORDENACOES = {
  cep: { rotulo: 'CEP', chave: (e) => e.cep },
  rua: { rotulo: 'Rua', chave: (e) => e.rua },
  bairro: { rotulo: 'Bairro', chave: (e) => e.bairro }
};

// Filtro e ordenação acontecem no app, sobre a lista que a API já devolveu.
export function filtrarEOrdenar(lista, textoBairro, ordem) {
  const busca = normalizar(textoBairro);
  const filtrada = busca
    ? lista.filter((e) => normalizar(e.bairro).includes(busca))
    : lista;
  const chave = (ORDENACOES[ordem] ?? ORDENACOES.cep).chave;
  return [...filtrada].sort((a, b) => String(chave(a)).localeCompare(String(chave(b)), 'pt-BR'));
}

export async function montarResultados(tela, { uf, cidade, rua }) {
  const chaveCache = `resultados:${uf}:${normalizar(cidade)}:${normalizar(rua)}`;

  tela.innerHTML = `
    <a class="voltar" href="#/">← Nova busca</a>
    <header class="resultados__cabecalho">
      <h1>${esc(rua)}</h1>
      <p class="texto-suave">${esc(cidade)}/${esc(uf)}</p>
    </header>
    <div id="conteudo" class="resultados__conteudo"></div>`;

  const conteudo = tela.querySelector('#conteudo');

  function mostrarEstado(html) {
    conteudo.innerHTML = html;
    aoTentarDeNovo(conteudo, buscar);
  }

  // Desenha controles + lista. O aviso de cache só aparece quando vem do cache.
  function mostrarLista(lista, avisoHtml = '') {
    conteudo.innerHTML = `
      ${avisoHtml}
      <form class="cartao formulario resultados__controles" novalidate>
        <div class="formulario__linha">
          <label class="campo">
            <span>Filtrar por bairro</span>
            <input name="bairro" type="search" placeholder="Ex.: Centro" autocomplete="off">
          </label>
          <label class="campo campo--estreito">
            <span>Ordenar por</span>
            <select name="ordem">
              ${Object.entries(ORDENACOES).map(([valor, { rotulo }]) => `<option value="${valor}">${rotulo}</option>`).join('')}
            </select>
          </label>
        </div>
        <p class="texto-suave" id="contagem" role="status"></p>
      </form>
      <ul class="lista" id="lista"></ul>`;

    const form = conteudo.querySelector('form');
    const contagem = conteudo.querySelector('#contagem');
    const ul = conteudo.querySelector('#lista');

    function desenhar() {
      const itens = filtrarEOrdenar(lista, form.elements.bairro.value, form.elements.ordem.value);
      contagem.textContent = `${itens.length} de ${lista.length} CEP(s)`;
      ul.innerHTML = itens.length
        ? itens.map((e) => `<li>${itemEndereco(e)}</li>`).join('')
        : `<li>${estadoVazio('Nenhum CEP nesse bairro', 'Tente outro nome de bairro.', false)}</li>`;
    }

    form.addEventListener('submit', (evento) => evento.preventDefault());
    form.addEventListener('input', desenhar);
    desenhar();
  }

  async function buscar() {
    mostrarEstado(estadoCarregando('Buscando CEPs...'));
    try {
      const lista = await buscarPorEndereco(uf, cidade, rua);
      if (!tela.isConnected) return; // a pessoa já trocou de tela
      if (lista.length === 0) {
        mostrarEstado(estadoVazio('Nenhum CEP encontrado', 'Confira o nome da rua e da cidade.'));
        return;
      }
      salvarNoCache(chaveCache, lista);
      mostrarLista(lista);
    } catch (erro) {
      if (!tela.isConnected) return;
      if (erro?.tipo === 'sem-internet') {
        const guardado = lerDoCache(chaveCache);
        if (guardado && Array.isArray(guardado.dados) && guardado.dados.length) {
          mostrarLista(guardado.dados, avisoDadosSemInternet(guardado.salvoEm));
        } else {
          mostrarEstado(estadoSemInternet());
        }
        return;
      }
      mostrarEstado(estadoErro(erro?.message));
    }
  }

  buscar();
}

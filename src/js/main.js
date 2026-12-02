import { rotas, rotaNaoEncontrada } from './rotas/rotas.js';
import { montarMenu, marcarAtivo } from './navbar/navbar.js';

const app = document.querySelector('#app');

// "#/detalhe/01001000" vira "/detalhe/01001000"
function lerCaminho() {
  const caminho = location.hash.slice(1) || '/';
  return caminho.split('?')[0];
}

// Compara "/detalhe/:id" com "/detalhe/01001000" e devolve { id: '01001000' }.
// Se não combinar, devolve null.
export function casarRota(padrao, caminho) {
  const partesPadrao = padrao.split('/').filter(Boolean);
  const partesCaminho = caminho.split('/').filter(Boolean);
  if (partesPadrao.length !== partesCaminho.length) return null;

  const params = {};
  for (let i = 0; i < partesPadrao.length; i++) {
    const p = partesPadrao[i];
    const c = partesCaminho[i];
    if (p.startsWith(':')) {
      try {
        params[p.slice(1)] = decodeURIComponent(c);
      } catch {
        return null; // endereço com % quebrado cai na rota inexistente
      }
    } else if (p !== c) {
      return null;
    }
  }
  return params;
}

function navegar() {
  const caminho = lerCaminho();
  let params = {};
  const rota = rotas.find((r) => {
    const achou = casarRota(r.caminho, caminho);
    if (achou) params = achou;
    return achou !== null;
  }) ?? rotaNaoEncontrada;

  // Cada navegação ganha uma <section> nova. Se a pessoa trocar de tela
  // enquanto uma busca ainda está carregando, a tela antiga sai do DOM
  // e a resposta atrasada não desenha nada por cima da tela nova.
  const tela = document.createElement('section');
  tela.className = 'tela';
  app.replaceChildren(tela);

  document.title = `${rota.titulo} · Achei o endereço`;
  marcarAtivo(caminho);
  window.scrollTo(0, 0);
  rota.montar(tela, params);
}

montarMenu(document.querySelector('#menu'), rotas);
window.addEventListener('hashchange', navegar);
navegar();

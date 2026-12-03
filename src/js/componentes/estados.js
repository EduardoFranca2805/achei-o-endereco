// Regra A3: os quatro estados de uma busca. Cada função devolve o HTML do estado
// e usa as classes de style.css (.estado, .estado--erro, .estado--sem-internet, .girando).
// Detalhe e Resultados usam estes mesmos blocos, então as duas telas ficam iguais.
import { esc } from './html.js';

// Botão "Tentar de novo". Quem monta a tela liga o clique com aoTentarDeNovo().
const BOTAO_TENTAR = '<button class="botao" type="button" data-tentar-de-novo>Tentar de novo</button>';

// 1. Carregando
export function estadoCarregando(mensagem = 'Buscando...') {
  return `
    <div class="estado" role="status" aria-live="polite">
      <span class="girando" aria-hidden="true"></span>
      <p class="texto-suave">${esc(mensagem)}</p>
    </div>`;
}

// 2. Erro (API fora do ar, resposta inválida, demora de mais de 8 s)
export function estadoErro(mensagem = 'Não foi possível buscar agora.') {
  return `
    <div class="estado estado--erro" role="alert">
      <span class="estado__icone" aria-hidden="true">⚠️</span>
      <h2>Algo deu errado</h2>
      <p>${esc(mensagem)}</p>
      <div class="estado__acoes">${BOTAO_TENTAR}</div>
    </div>`;
}

// 3. Vazio (CEP não existe, rua sem resultados, filtro sem itens)
export function estadoVazio(titulo = 'Nada encontrado', mensagem = '', linkVoltar = true) {
  return `
    <div class="estado">
      <span class="estado__icone" aria-hidden="true">🔍</span>
      <h2>${esc(titulo)}</h2>
      ${mensagem ? `<p class="texto-suave">${esc(mensagem)}</p>` : ''}
      ${linkVoltar ? '<div class="estado__acoes"><a class="botao botao--secundario" href="#/">Nova busca</a></div>' : ''}
    </div>`;
}

// 4. Sem internet e sem nada guardado no cache.
// (Com cache, a tela mostra os dados antigos + avisoDadosSemInternet() de cache.js.)
export function estadoSemInternet() {
  return `
    <div class="estado estado--sem-internet" role="alert">
      <span class="estado__icone" aria-hidden="true">📡</span>
      <h2>Você está sem internet</h2>
      <p>Ainda não há dados guardados desta busca. Conecte-se e tente de novo.</p>
      <div class="estado__acoes">${BOTAO_TENTAR}</div>
    </div>`;
}

// Liga o botão "Tentar de novo" de qualquer estado acima.
export function aoTentarDeNovo(tela, buscarDeNovo) {
  const botao = tela.querySelector('[data-tentar-de-novo]');
  if (botao) botao.addEventListener('click', buscarDeNovo, { once: true });
}

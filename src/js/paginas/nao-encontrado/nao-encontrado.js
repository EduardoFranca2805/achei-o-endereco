import './nao-encontrado.css';
import { esc } from '../../componentes/html.js';

export async function montarNaoEncontrado(tela) {
  tela.innerHTML = `
    <div class="estado nao-encontrado">
      <span class="estado__icone" aria-hidden="true">🧭</span>
      <h1>Esse endereço não existe no app</h1>
      <p class="texto-suave">${esc(location.hash || '#/')} não leva a nenhuma tela.</p>
      <a class="botao" href="#/">Ir para o início</a>
    </div>`;
}

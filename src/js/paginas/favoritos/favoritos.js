import './favoritos.css';
import { esc, itemEndereco } from '../../componentes/html.js';
import { listarFavoritos, removerFavorito } from '../../servicos/favoritos.js';

// Os favoritos ficam no aparelho (Preferences). Esta tela não chama a API,
// então funciona igual com e sem internet.
export async function montarFavoritos(tela) {
  tela.innerHTML = `
    <header class="favoritos__cabecalho">
      <h1>Favoritos</h1>
      <p class="texto-suave">Os CEPs que você salvou ficam guardados neste aparelho.</p>
    </header>
    <ul class="lista" id="lista"></ul>`;

  const lista = tela.querySelector('#lista');

  async function desenhar() {
    const favoritos = await listarFavoritos();
    if (!tela.isConnected) return;

    if (favoritos.length === 0) {
      lista.innerHTML = `
        <li class="estado">
          <span class="estado__icone" aria-hidden="true">☆</span>
          <h2>Nenhum favorito ainda</h2>
          <p class="texto-suave">Abra um CEP e toque em “Salvar nos favoritos”.</p>
          <a class="botao botao--secundario" href="#/">Buscar um CEP</a>
        </li>`;
      return;
    }

    lista.innerHTML = favoritos.map((endereco) => `
      <li class="lista__linha">
        ${itemEndereco(endereco)}
        <button class="botao botao--texto" type="button" data-remover="${esc(endereco.id)}"
          aria-label="Remover ${esc(endereco.cep)} dos favoritos">Remover</button>
      </li>`).join('');
  }

  lista.addEventListener('click', async (evento) => {
    const botao = evento.target.closest('[data-remover]');
    if (!botao) return;
    await removerFavorito(botao.dataset.remover);
    desenhar();
  });

  desenhar();
}

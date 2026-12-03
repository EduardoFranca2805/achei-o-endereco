import './sobre.css';
import { esc } from '../../componentes/html.js';
import { URL_API } from '../../servicos/api.js';
import { ultimaAtualizacao, formatarDataHora } from '../../servicos/cache.js';

// Esta tela não chama a API: a hora vem do cache, então funciona igual sem internet.
export async function montarSobre(tela) {
  const ultima = ultimaAtualizacao();
  const quando = ultima ? formatarDataHora(ultima) : '';

  tela.innerHTML = `
    <header class="sobre__cabecalho">
      <h1>Sobre</h1>
      <p class="texto-suave">Achei o endereço responde: qual o endereço desse CEP e quais eu já consultei?</p>
    </header>

    <section class="cartao">
      <h2>Fonte dos dados</h2>
      <p>Os endereços vêm do <strong>ViaCEP</strong>, uma API pública e gratuita, sem chave de acesso.</p>
      <a class="botao botao--secundario" href="${esc(URL_API)}/" target="_blank" rel="noopener noreferrer">Abrir viacep.com.br</a>
    </section>

    <section class="cartao">
      <h2>Última atualização</h2>
      ${quando
        ? `<p>Última resposta guardada: <strong>${esc(quando)}</strong></p>`
        : '<p class="texto-suave">Nenhuma consulta feita ainda. Busque um CEP para ver a hora aqui.</p>'}
      <p class="texto-suave">Favoritos e “Já consultei” ficam guardados neste aparelho.</p>
    </section>`;
}

import './detalhe.css';
import { esc } from '../../componentes/html.js';
import {
  estadoCarregando, estadoErro, estadoVazio, estadoSemInternet, aoTentarDeNovo
} from '../../componentes/estados.js';
import { buscarCep } from '../../servicos/api.js';
import { salvarNoCache, lerDoCache, avisoDadosSemInternet } from '../../servicos/cache.js';
import { registrarConsulta } from '../../servicos/historico.js';
import { ehFavorito, alternarFavorito } from '../../servicos/favoritos.js';

function linhaDado(rotulo, valor) {
  if (!valor) return '';
  return `<div class="detalhe__dado"><dt>${esc(rotulo)}</dt><dd>${esc(valor)}</dd></div>`;
}

// O CEP vem na rota (#/detalhe/01001000), então F5 busca de novo o mesmo endereço.
export async function montarDetalhe(tela, { id }) {
  tela.innerHTML = `
    <a class="voltar" href="#/">← Voltar</a>
    <div id="conteudo" class="detalhe__conteudo"></div>`;

  const conteudo = tela.querySelector('#conteudo');

  function mostrarEstado(html) {
    conteudo.innerHTML = html;
    aoTentarDeNovo(conteudo, buscar);
  }

  async function mostrarEndereco(endereco, avisoHtml = '') {
    const favorito = await ehFavorito(endereco.id);
    if (!tela.isConnected) return;

    conteudo.innerHTML = `
      ${avisoHtml}
      <section class="cartao">
        <div class="linha-titulo">
          <h1>${esc(endereco.cep)}</h1>
          <span class="detalhe__estrela" id="estrela" aria-hidden="true"></span>
        </div>
        <dl class="detalhe__dados">
          ${linhaDado('Rua', endereco.rua || 'CEP geral da cidade')}
          ${linhaDado('Complemento', endereco.complemento)}
          ${linhaDado('Bairro', endereco.bairro)}
          ${linhaDado('Cidade', `${endereco.cidade}/${endereco.uf}`)}
          ${linhaDado('Estado', endereco.estado)}
          ${linhaDado('Região', endereco.regiao)}
          ${linhaDado('DDD', endereco.ddd)}
          ${linhaDado('Código IBGE', endereco.ibge)}
        </dl>
        <p class="formulario__erro" id="erro-favorito" role="alert"></p>
        <button class="botao" type="button" id="favoritar" aria-pressed="${favorito}"></button>
      </section>`;

    const botao = conteudo.querySelector('#favoritar');
    const estrela = conteudo.querySelector('#estrela');
    const erro = conteudo.querySelector('#erro-favorito');

    function pintar(ativo) {
      botao.setAttribute('aria-pressed', String(ativo));
      botao.textContent = ativo ? 'Remover dos favoritos' : 'Salvar nos favoritos';
      botao.classList.toggle('botao--secundario', ativo);
      estrela.textContent = ativo ? '★' : '☆';
      estrela.classList.toggle('detalhe__estrela--ativa', ativo);
    }

    pintar(favorito);

    botao.addEventListener('click', async () => {
      botao.disabled = true;
      erro.textContent = '';
      try {
        pintar(await alternarFavorito(endereco));
      } catch {
        erro.textContent = 'Não foi possível salvar agora. Tente de novo.';
      }
      botao.disabled = false;
    });
  }

  async function buscar() {
    mostrarEstado(estadoCarregando('Buscando o CEP...'));
    try {
      const endereco = await buscarCep(id);
      if (!tela.isConnected) return; // a pessoa já trocou de tela
      if (!endereco) {
        mostrarEstado(estadoVazio('CEP não encontrado', 'Confira os números e tente de novo.'));
        return;
      }
      salvarNoCache(`cep:${endereco.id}`, endereco);
      await registrarConsulta(endereco); // alimenta "Já consultei"
      await mostrarEndereco(endereco);
    } catch (erro) {
      if (!tela.isConnected) return;
      if (erro?.tipo === 'sem-internet') {
        const guardado = lerDoCache(`cep:${String(id).replace(/\D/g, '')}`);
        if (guardado?.dados) {
          await mostrarEndereco(guardado.dados, avisoDadosSemInternet(guardado.salvoEm));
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

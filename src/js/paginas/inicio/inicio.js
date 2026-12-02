import './inicio.css';
import { formatarCep, itemEndereco } from '../../componentes/html.js';
import { listarHistorico, limparHistorico } from '../../servicos/historico.js';

const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB',
  'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

export async function montarInicio(tela) {
  tela.innerHTML = `
    <section class="cartao inicio__chamada">
      <h1>Qual o endereço desse CEP?</h1>
      <p class="texto-suave">Digite o CEP para ver rua, bairro e cidade. Tudo o que você consultar fica guardado no aparelho.</p>
      <form class="formulario" id="form-cep" novalidate>
        <label class="campo">
          <span>CEP</span>
          <input name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="00000-000" maxlength="9">
        </label>
        <p class="formulario__erro" id="erro-cep" role="alert"></p>
        <button class="botao" type="submit">Buscar CEP</button>
      </form>
    </section>

    <section class="cartao">
      <h2>Não sabe o CEP?</h2>
      <p class="texto-suave">Procure pela rua. O ViaCEP devolve até 50 CEPs.</p>
      <form class="formulario" id="form-endereco" novalidate>
        <div class="formulario__linha">
          <label class="campo campo--estreito">
            <span>UF</span>
            <select name="uf">
              <option value="">--</option>
              ${UFS.map((uf) => `<option${uf === 'SP' ? ' selected' : ''}>${uf}</option>`).join('')}
            </select>
          </label>
          <label class="campo">
            <span>Cidade</span>
            <input name="cidade" placeholder="Mogi das Cruzes" autocomplete="address-level2">
          </label>
        </div>
        <label class="campo">
          <span>Rua</span>
          <input name="rua" placeholder="Avenida Paulista" autocomplete="address-line1">
        </label>
        <p class="formulario__erro" id="erro-endereco" role="alert"></p>
        <button class="botao botao--secundario" type="submit">Procurar pela rua</button>
      </form>
    </section>

    <section class="cartao">
      <div class="linha-titulo">
        <h2>Já consultei</h2>
        <button class="botao botao--texto" type="button" id="limpar-historico" hidden>Limpar</button>
      </div>
      <ul class="lista" id="historico"></ul>
    </section>`;

  // --- busca por CEP: vai direto para o detalhe ---
  const formCep = tela.querySelector('#form-cep');
  const campoCep = formCep.elements.cep;
  const erroCep = tela.querySelector('#erro-cep');

  campoCep.addEventListener('input', () => {
    campoCep.value = formatarCep(campoCep.value); // máscara 00000-000
    erroCep.textContent = '';
  });

  formCep.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const cep = campoCep.value.replace(/\D/g, '');
    if (cep.length !== 8) {
      erroCep.textContent = 'O CEP precisa ter 8 números.';
      campoCep.focus();
      return;
    }
    location.hash = `#/detalhe/${cep}`;
  });

  // --- busca por endereço: vai para a lista de resultados ---
  const formEndereco = tela.querySelector('#form-endereco');
  const erroEndereco = tela.querySelector('#erro-endereco');

  formEndereco.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const uf = formEndereco.elements.uf.value;
    const cidade = formEndereco.elements.cidade.value.trim();
    const rua = formEndereco.elements.rua.value.trim();

    if (!uf) erroEndereco.textContent = 'Escolha o estado.';
    else if (cidade.length < 3) erroEndereco.textContent = 'A cidade precisa ter pelo menos 3 letras.';
    else if (rua.length < 3) erroEndereco.textContent = 'A rua precisa ter pelo menos 3 letras.';
    else {
      location.hash = `#/resultados/${uf}/${encodeURIComponent(cidade)}/${encodeURIComponent(rua)}`;
    }
  });

  // --- "Já consultei", lido do Preferences ---
  const listaHistorico = tela.querySelector('#historico');
  const botaoLimpar = tela.querySelector('#limpar-historico');

  async function desenharHistorico() {
    const historico = await listarHistorico();
    if (!tela.isConnected) return;
    botaoLimpar.hidden = historico.length === 0;
    listaHistorico.innerHTML = historico.length
      ? historico.map((endereco) => `<li>${itemEndereco(endereco)}</li>`).join('')
      : '<li class="texto-suave">Nenhum CEP consultado ainda.</li>';
  }

  botaoLimpar.addEventListener('click', async () => {
    await limparHistorico();
    desenharHistorico();
  });

  desenharHistorico();
}

// Regra A1: todo fetch do app mora aqui. Nenhuma tela chama fetch diretamente.
// Regra A2: async/await com try/catch e conversão da resposta antes de chegar à tela.
// Regra A5: ViaCEP é uma API aberta e não usa chave.

export const URL_API = 'https://viacep.com.br';
const URL_BASE = `${URL_API}/ws`;
const TEMPO_LIMITE_MS = 8000;

export class ErroApi extends Error {
  constructor(tipo, mensagem, causa) {
    super(mensagem);
    this.name = 'ErroApi';
    this.tipo = tipo; // 'sem-internet' | 'erro'
    this.causa = causa;
  }
}

// Converte o formato cru do ViaCEP para o formato interno do app.
// As telas só conhecem estes campos (nunca "logradouro", "localidade" ou "erro").
export function converterEndereco(bruto) {
  const digitos = String(bruto?.cep ?? '').replace(/\D/g, '');
  return {
    id: digitos,
    cep: bruto?.cep || '',
    rua: bruto?.logradouro || '',
    complemento: bruto?.complemento || '',
    bairro: bruto?.bairro || '',
    cidade: bruto?.localidade || '',
    uf: bruto?.uf || '',
    estado: bruto?.estado || '',
    regiao: bruto?.regiao || '',
    ddd: bruto?.ddd || '',
    ibge: bruto?.ibge || ''
  };
}

function estaOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

async function requisitarJson(caminho) {
  if (estaOffline()) {
    throw new ErroApi('sem-internet', 'Você está sem internet.');
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);

  try {
    const resposta = await fetch(`${URL_BASE}${caminho}`, {
      signal: controlador.signal
    });

    if (!resposta.ok) {
      throw new ErroApi('erro', `O ViaCEP respondeu com erro (${resposta.status}).`);
    }

    return await resposta.json();
  } catch (erro) {
    if (erro instanceof ErroApi) throw erro;
    if (erro?.name === 'AbortError') {
      throw new ErroApi('erro', 'A consulta demorou demais para responder.', erro);
    }
    if (estaOffline()) {
      throw new ErroApi('sem-internet', 'Você está sem internet.', erro);
    }
    throw new ErroApi('erro', 'Não foi possível consultar o ViaCEP agora.', erro);
  } finally {
    clearTimeout(temporizador);
  }
}

// Busca um único endereço pelo CEP. Devolve null quando o CEP não existe (estado vazio).
export async function buscarCep(cep) {
  const digitos = String(cep ?? '').replace(/\D/g, '');
  if (digitos.length !== 8) return null;

  const dados = await requisitarJson(`/${digitos}/json/`);
  if (!dados || dados.erro === true || dados.erro === 'true') {
    return null;
  }

  return converterEndereco(dados);
}

// Busca até 50 CEPs por UF, cidade e rua. Devolve [] quando nada é encontrado (estado vazio).
export async function buscarPorEndereco(uf, cidade, rua) {
  const ufLimpa = String(uf ?? '').trim().toUpperCase();
  const cidadeLimpa = String(cidade ?? '').trim();
  const ruaLimpa = String(rua ?? '').trim();

  if (ufLimpa.length !== 2 || cidadeLimpa.length < 3 || ruaLimpa.length < 3) {
    return [];
  }

  const caminho = `/${encodeURIComponent(ufLimpa)}/${encodeURIComponent(cidadeLimpa)}/${encodeURIComponent(ruaLimpa)}/json/`;
  const dados = await requisitarJson(caminho);

  if (!Array.isArray(dados)) return [];
  return dados.map(converterEndereco);
}

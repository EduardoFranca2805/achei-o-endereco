// "Quais eu já consultei?" — a segunda metade da pergunta do app.
import { lerLista, salvarLista } from './armazenamento.js';

const CHAVE = 'historico';
const MAXIMO = 10;

export function listarHistorico() {
  return lerLista(CHAVE);
}

// O mais recente fica em cima; consultar de novo só move o CEP para o topo.
export async function registrarConsulta(endereco) {
  const lista = await lerLista(CHAVE);
  const nova = [
    { ...endereco, consultadoEm: new Date().toISOString() },
    ...lista.filter((item) => item.id !== endereco.id)
  ].slice(0, MAXIMO);
  await salvarLista(CHAVE, nova);
}

export async function limparHistorico() {
  await salvarLista(CHAVE, []);
}

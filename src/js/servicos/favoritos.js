import { lerLista, salvarLista } from './armazenamento.js';

const CHAVE = 'favoritos';

export function listarFavoritos() {
  return lerLista(CHAVE);
}

export async function ehFavorito(id) {
  const lista = await lerLista(CHAVE);
  return lista.some((item) => item.id === id);
}

// Salva se não estava, remove se estava. Devolve o novo estado.
export async function alternarFavorito(endereco) {
  const lista = await lerLista(CHAVE);
  const jaEra = lista.some((item) => item.id === endereco.id);
  const nova = jaEra
    ? lista.filter((item) => item.id !== endereco.id)
    : [{ ...endereco, salvoEm: new Date().toISOString() }, ...lista];
  await salvarLista(CHAVE, nova);
  return !jaEra;
}

export async function removerFavorito(id) {
  const lista = await lerLista(CHAVE);
  await salvarLista(CHAVE, lista.filter((item) => item.id !== id));
}

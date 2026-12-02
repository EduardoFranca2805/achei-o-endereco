import { montarInicio } from '../paginas/inicio/inicio.js';
import { montarNaoEncontrado } from '../paginas/nao-encontrado/nao-encontrado.js';

// A lista única de telas. O menu e o roteador leem daqui.
// menu: true → aparece no menu.
export const rotas = [
  { caminho: '/', titulo: 'Início', menu: true, montar: montarInicio }
];

export const rotaNaoEncontrada = {
  caminho: '*',
  titulo: 'Página não encontrada',
  montar: montarNaoEncontrado
};

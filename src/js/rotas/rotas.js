import { montarInicio } from '../paginas/inicio/inicio.js';
import { montarFavoritos } from '../paginas/favoritos/favoritos.js';
import { montarResultados } from '../paginas/resultados/resultados.js';
import { montarDetalhe } from '../paginas/detalhe/detalhe.js';
import { montarSobre } from '../paginas/sobre/sobre.js';
import { montarNaoEncontrado } from '../paginas/nao-encontrado/nao-encontrado.js';

// A lista única de telas. O menu e o roteador leem daqui.
// menu: true → aparece no menu.
export const rotas = [
  { caminho: '/', titulo: 'Início', menu: true, montar: montarInicio },
  { caminho: '/resultados/:uf/:cidade/:rua', titulo: 'Resultados', menu: false, montar: montarResultados },
  { caminho: '/detalhe/:id', titulo: 'Detalhe', menu: false, montar: montarDetalhe },
  { caminho: '/favoritos', titulo: 'Favoritos', menu: true, montar: montarFavoritos },
  { caminho: '/sobre', titulo: 'Sobre', menu: true, montar: montarSobre }
];

export const rotaNaoEncontrada = {
  caminho: '*',
  titulo: 'Página não encontrada',
  montar: montarNaoEncontrado
};

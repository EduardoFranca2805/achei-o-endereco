// O menu é gerado a partir da lista de rotas: nenhum link é escrito à mão no HTML.
export function montarMenu(nav, rotas) {
  nav.innerHTML = rotas
    .filter((rota) => rota.menu)
    .map((rota) => `<a class="menu__link" href="#${rota.caminho}" data-caminho="${rota.caminho}">${rota.titulo}</a>`)
    .join('');
}

export function marcarAtivo(caminho) {
  document.querySelectorAll('.menu__link').forEach((link) => {
    const ativo = link.dataset.caminho === caminho;
    link.classList.toggle('menu__link--ativo', ativo);
    if (ativo) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

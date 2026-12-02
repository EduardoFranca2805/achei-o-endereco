// Tudo que vem da API passa por esc() antes de entrar no innerHTML.
export function esc(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// "São Paulo" → "sao paulo", para filtrar sem se importar com acento e maiúscula.
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

// "01001000" → "01001-000"
export function formatarCep(cep) {
  const digitos = String(cep ?? '').replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

// Um endereço na lista (Início, Resultados, Favoritos).
export function itemEndereco(endereco) {
  const rua = endereco.rua || 'CEP geral da cidade';
  const complemento = endereco.complemento ? ` <small>(${esc(endereco.complemento)})</small>` : '';
  const local = [endereco.bairro, `${endereco.cidade}/${endereco.uf}`].filter(Boolean).join(' · ');
  return `
    <a class="item" href="#/detalhe/${esc(endereco.id)}">
      <span class="item__cep">${esc(endereco.cep)}</span>
      <span>${esc(rua)}${complemento}</span>
      <span class="item__local">${esc(local)}</span>
    </a>`;
}

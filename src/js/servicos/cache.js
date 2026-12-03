// Regra A4: guarda a última resposta de cada busca para mostrar sem internet.
// O cache fica no localStorage; se ele falhar (cheio, bloqueado), o app segue sem cache.
import { esc } from '../componentes/html.js';

const PREFIXO = 'cache:';
const CHAVE_ULTIMA = 'cache:ultima-atualizacao';

// Guarda os dados de uma busca junto com o momento em que chegaram.
export function salvarNoCache(chave, dados) {
  const salvoEm = new Date().toISOString();
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify({ dados, salvoEm }));
    localStorage.setItem(CHAVE_ULTIMA, salvoEm);
    return true;
  } catch {
    return false;
  }
}

// Devolve { dados, salvoEm } ou null se não houver cache dessa busca.
export function lerDoCache(chave) {
  try {
    const texto = localStorage.getItem(PREFIXO + chave);
    if (!texto) return null;
    const entrada = JSON.parse(texto);
    if (!entrada || !('dados' in entrada) || !entrada.salvoEm) return null;
    return entrada;
  } catch {
    return null;
  }
}

// Momento da última resposta guardada (ISO) ou null. Usado na tela Sobre.
export function ultimaAtualizacao() {
  try {
    return localStorage.getItem(CHAVE_ULTIMA);
  } catch {
    return null;
  }
}

// "2026-12-03T17:32:00Z" → "14h32" (horário do aparelho)
export function formatarHora(iso) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  const hora = String(data.getHours()).padStart(2, '0');
  const minuto = String(data.getMinutes()).padStart(2, '0');
  return `${hora}h${minuto}`;
}

// "03/12/2026 às 14h32", para a tela Sobre.
export function formatarDataHora(iso) {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return '';
  return `${data.toLocaleDateString('pt-BR')} às ${formatarHora(iso)}`;
}

// Faixa "Sem internet: mostrando dados de 14h32" para o topo de Detalhe e Resultados.
export function avisoDadosSemInternet(salvoEm) {
  const hora = formatarHora(salvoEm);
  const texto = hora
    ? `Sem internet: mostrando dados de ${esc(hora)}`
    : 'Sem internet: mostrando os últimos dados salvos';
  return `<p class="aviso-cache" role="status"><span aria-hidden="true">📡</span> ${texto}</p>`;
}

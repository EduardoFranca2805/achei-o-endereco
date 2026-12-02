// Recurso nativo: Preferences, do Capacitor.
// No celular grava no armazenamento do Android (SharedPreferences);
// no navegador, durante o npm run dev, o próprio plugin usa o localStorage.
import { Preferences } from '@capacitor/preferences';

export async function lerLista(chave) {
  try {
    const { value } = await Preferences.get({ key: chave });
    const lista = value ? JSON.parse(value) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return []; // se o armazenamento falhar, o app mostra a lista vazia e continua
  }
}

export async function salvarLista(chave, lista) {
  try {
    await Preferences.set({ key: chave, value: JSON.stringify(lista) });
    return true;
  } catch {
    return false;
  }
}

# Achei o endereço · Tema 4

**Pergunta do app:** qual o endereço desse CEP e quais eu já consultei?
**API:** ViaCEP (https://viacep.com.br/), aberta e sem chave · **Recurso nativo:** Preferences (Capacitor), que guarda os favoritos e a lista “Já consultei”.

## Rodar

```bash
npm install
npm run dev        # abre em http://localhost:5173
```

No DevTools, use o modo dispositivo com **360 px** de largura.

## Android (Capacitor)

Precisa do Android Studio instalado.

```bash
npm run build
npx cap add android    # só na primeira vez
npx cap sync android
npx cap open android   # dá Run no emulador ou no celular
```

## Telas

| Rota | Tela | Mostra | Dados vêm de |
|---|---|---|---|
| `#/` | Início | a pergunta, a busca por CEP, a busca por rua e a lista “Já consultei” | Preferences (histórico) |
| `#/resultados/:uf/:cidade/:rua` | Resultados | até 50 CEPs da rua, com filtro por bairro e ordenação | ViaCEP `/ws/UF/Cidade/Rua/json/` |
| `#/detalhe/:id` | Detalhe | o endereço completo do CEP e o botão de favoritar | ViaCEP `/ws/CEP/json/` |
| `#/favoritos` | Favoritos | os CEPs salvos | Preferences |
| `#/sobre` | Sobre | a fonte dos dados, o link e a hora da última atualização | cache (localStorage) |
| qualquer outra | Rota inexistente | aviso e link para o início | — |

## Como provocar os quatro estados (para os prints do Docs)

| Estado | Como provocar |
|---|---|
| Carregando | DevTools → Network → throttling **Slow 3G**, depois buscar um CEP |
| Erro | DevTools → Network → botão direito na requisição do viacep → **Block request domain**, depois buscar. Também aparece se a API demorar mais de 8 s |
| Vazio | CEP `99999-999`, ou uma rua que não existe (ex.: SP / Mogi das Cruzes / Xyzwq) |
| Sem internet | Network → **Offline** (ou modo avião no celular). Um CEP já consultado aparece com “Sem internet: mostrando dados de 14h32”. Um CEP nunca consultado mostra o estado “Você está sem internet” |

## Checklist da prova (seção 8)

- `fetch` só aparece em `src/js/servicos/api.js` (confira com `grep -rn "fetch(" src`)
- Nenhum `display: grid`, nenhum framework, cores só de `tokens.css`
- F5 no detalhe funciona porque o CEP está na rota
- O Preferences não pede permissão ao usuário. Se a gravação falhar, as listas aparecem vazias e o app segue funcionando (`servicos/armazenamento.js`)

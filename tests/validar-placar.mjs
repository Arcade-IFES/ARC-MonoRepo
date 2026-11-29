// Validação da ARC-7 (RE-21): placar do Snake no fliperama com apelido, sem nada guardado na máquina.
// Serve o jogo em 127.0.0.1 e, em outra porta (outra origem), uma página que faz o papel do fliperama:
// iframe com sandbox="allow-scripts", ARCADE_INIT no load e escuta do PLACAR, como o fliperama-local faz.
// O PLACAR recebido passa pela função extrairDadosPlacar do próprio fliperama-local (só leitura).
//
// Uso, de uma pasta fora do repositório que tenha o playwright-core (npm i playwright-core@1):
//   node <caminho>/jogos/Snake/tests/validar-placar.mjs [caminho do chrome]
// Salva as capturas em tests/evidencias-arc7/. Termina com código 1 se alguma verificação falhar.
// Para chegar ao fim rápido, o roteiro chama abrirPergunta() dentro do jogo em vez de comer 5 frutas;
// as respostas, o apelido e as teclas são digitados como o jogador faria.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const { chromium } = createRequire(path.join(process.cwd(), "x.js"))("playwright-core");

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const JOGO = path.resolve(AQUI, "..");
const SAIDA = path.join(AQUI, "evidencias-arc7");
const EXTRAIR = path.resolve(JOGO, "../../fliperama-local/src/pages/Jogo/extrairPontuacao.ts");
const { extrairDadosPlacar } = await import(pathToFileURL(EXTRAIR).href);
const CHROME = process.argv[2] || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".png": "image/png" };

function servir(responder) {
  const s = http.createServer(responder);
  return new Promise(r => s.listen(0, "127.0.0.1", () => r(s)));
}
const jogo = await servir((req, res) => {
  const arq = path.join(JOGO, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!arq.startsWith(JOGO) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TIPOS[path.extname(arq)] || "application/octet-stream" });
  fs.createReadStream(arq).pipe(res);
});
const BASE_JOGO = "http://127.0.0.1:" + jogo.address().port;
const PAGINA_FLIPERAMA = `<!doctype html><meta charset="utf-8"><body style="margin:0">
<iframe id="jogo" sandbox="allow-scripts" src="${BASE_JOGO}/index.html" style="width:1024px;height:768px;border:0"></iframe>
<script>
  window.__mensagens = [];
  const f = document.getElementById("jogo");
  f.addEventListener("load", () => f.contentWindow.postMessage({ type: "ARCADE_INIT", mudo: false, recordes: [] }, "*"));
  addEventListener("message", e => { if (e.source === f.contentWindow) __mensagens.push({ data: e.data, origin: e.origin }); });
</script>`;
const fliperama = await servir((req, res) => { res.writeHead(200, { "content-type": "text/html" }); res.end(PAGINA_FLIPERAMA); });
const BASE_FLIPERAMA = "http://127.0.0.1:" + fliperama.address().port;

const falhas = [];
function conferir(cond, msg) { console.log((cond ? "ok      " : "FALHOU  ") + msg); if (!cond) falhas.push(msg); }
fs.mkdirSync(SAIDA, { recursive: true });

const navegador = await chromium.launch({ executablePath: CHROME });
const contexto = await navegador.newContext({ viewport: { width: 1024, height: 768 } });
contexto.setDefaultTimeout(15000);   // um passo travado vira falha, em vez de prender o script
const errosJs = [];

async function abrir(url) {
  const page = await contexto.newPage();
  page.on("pageerror", e => errosJs.push(e.message));
  await page.goto(url);
  return page;
}
const quadroDoJogo = page => page.frames().find(f => f.url().startsWith(BASE_JOGO)) || page.mainFrame();

// Joga uma partida: uma resposta certa, uma errada (se pedido) e bate na parede.
async function jogarAteOApelido(page, f, { errar }) {
  await f.locator("#btn-jogar:not([disabled])").click();
  for (const certa of errar ? [true, false] : [true]) {
    await f.waitForFunction(() => estado === "JOGANDO");
    await f.evaluate(() => abrirPergunta());
    const c = await f.evaluate(() => perguntaAtual.correta);
    await page.keyboard.press(String((certa ? c : (c + 1) % 4) + 1));
    await f.locator("#btn-resultado:not([disabled])").waitFor();
    await page.keyboard.press("Enter");
  }
  await f.waitForFunction(() => estado === "APELIDO", null, { timeout: 30000 });
}

// ----- Cenários 1 e 2: dentro do fliperama -----
{
  const page = await abrir(BASE_FLIPERAMA + "/");
  await page.waitForFunction(() => document.getElementById("jogo").contentWindow);
  const f = await (async () => { for (;;) { const q = quadroDoJogo(page); if (q !== page.mainFrame()) return q; await page.waitForTimeout(50); } })();
  await jogarAteOApelido(page, f, { errar: true });
  const mensagens = () => page.evaluate(() => window.__mensagens);
  const erroVisivel = () => f.evaluate(() => { const e = document.getElementById("apelido-erro"); return e.hidden ? "" : e.textContent; });

  // Cenário 2: vazio e mais de 9 caracteres
  await page.keyboard.press("Enter");
  const erroVazio = await erroVisivel();
  conferir(erroVazio.includes("1 a 9") && (await mensagens()).length === 0, `apelido vazio: não envia e mostra "${erroVazio}"`);
  await page.keyboard.type("abcdefghij");
  conferir(await f.inputValue("#apelido") === "ABCDEFGHIJ", "minúsculas viram maiúsculas no campo");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const erroLongo = await erroVisivel();
  conferir(/10 caracteres.*máximo 9/.test(erroLongo) && (await mensagens()).length === 0, `apelido com 10: não envia e mostra "${erroLongo}"`);
  conferir(await f.evaluate(() => estado) === "APELIDO", "continua na tela do apelido para corrigir");
  await page.screenshot({ path: path.join(SAIDA, "1-apelido-com-10-caracteres.png") });

  // Cenário 1: apelido válido envia o PLACAR
  const esperado = await f.evaluate(() => ({
    pontos: partida.pontos,
    duracao_s: Math.round(partida.duracao),
    acertos: partida.registros.filter(r => r.resultado === "CERTA").length,
    erros: partida.registros.filter(r => r.resultado !== "CERTA").length,
    tema: "Bancos de Dados"
  }));
  await f.fill("#apelido", "");
  await page.keyboard.type("murilo1");
  await page.keyboard.press("Enter");
  await f.waitForFunction(() => estado === "RANKING");
  await page.waitForTimeout(500);
  const recebidas = await mensagens();
  conferir(recebidas.length === 1, `fliperama recebeu ${recebidas.length} mensagem(ns) (esperado 1)`);
  const m = recebidas[0] || { data: null };
  console.log("        PLACAR recebido: " + JSON.stringify(m.data));
  const dados = extrairDadosPlacar(m.data, "snake-banco-de-dados");
  conferir(dados !== null, "extrairDadosPlacar do fliperama-local aceita a mensagem");
  conferir(JSON.stringify(dados) === JSON.stringify(esperado), "pontos, duração, acertos, erros e tema iguais aos da partida: " + JSON.stringify(esperado));
  conferir(esperado.acertos === 1 && esperado.erros === 1 && esperado.pontos > 0 && esperado.duracao_s > 0, "a partida teve 1 acerto, 1 erro, pontos e duração");
  // a página só guarda mensagens com e.source === iframe; no sandbox sem allow-same-origin a origem é opaca
  conferir(m.origin === "null", "a mensagem veio do iframe em sandbox do jogo (origem opaca \"null\")");
  const linhas = await f.locator("#ranking-lista li").allTextContents();
  conferir(linhas.some(l => l.includes("MURILO1")), "ranking da sessão mostra MURILO1: " + JSON.stringify(linhas));
  await page.close();
}

// ----- Cenário 3: nada fica guardado (jogo aberto direto, onde o navegador permitiria guardar) -----
{
  let page = await abrir(BASE_JOGO + "/index.html");
  const f = page.mainFrame();
  await f.locator("#btn-jogar:not([disabled])").waitFor();
  await page.keyboard.press("m");
  conferir(await f.textContent("#btn-som") === "Som: desligado", "M desliga o som na sessão");
  await jogarAteOApelido(page, f, { errar: false });
  await page.keyboard.type("ANA");
  await page.keyboard.press("Enter");
  await f.waitForFunction(() => estado === "RANKING");
  const antes = await f.locator("#ranking-lista li").allTextContents();
  conferir(antes.some(l => l.includes("ANA")), "antes de fechar, o ranking da sessão mostra ANA");
  await page.screenshot({ path: path.join(SAIDA, "2-ranking-da-sessao.png") });
  const guardado = await f.evaluate(async () => ({
    local: localStorage.length, sessao: sessionStorage.length, cookie: document.cookie,
    bancos: indexedDB.databases ? (await indexedDB.databases()).length : 0
  }));
  conferir(guardado.local === 0 && guardado.sessao === 0 && guardado.cookie === "" && guardado.bancos === 0,
    "nada no localStorage, sessionStorage, cookie ou IndexedDB: " + JSON.stringify(guardado));
  await page.close();

  page = await abrir(BASE_JOGO + "/index.html");
  await page.locator("#btn-jogar:not([disabled])").waitFor();
  conferir(await page.textContent("#btn-som") === "Som: ligado", "reaberto, o jogo abre com o som ligado");
  await page.click("#btn-ranking");
  const depois = await page.locator("#ranking-lista li").count();
  conferir(depois === 0 && await page.isVisible("#ranking-vazio"), "reaberto, o ranking aparece vazio (nenhum placar nem apelido)");
  await page.screenshot({ path: path.join(SAIDA, "3-reaberto-ranking-vazio.png") });
  const estadoNavegador = await contexto.storageState();
  conferir(estadoNavegador.cookies.length === 0 && estadoNavegador.origins.every(o => o.localStorage.length === 0),
    "o perfil do navegador não tem nada guardado pelo jogo");
  await page.close();
}

// ----- Testes de lógica do próprio jogo (#teste) -----
{
  const page = await abrir(BASE_JOGO + "/index.html#teste");
  const texto = await page.textContent("pre");
  const ultima = texto.trim().split("\n").pop();
  conferir(/^Todos os \d+ testes passaram\.$/.test(ultima), "#teste: " + ultima);
  await page.close();
}

const fonte = fs.readFileSync(path.join(JOGO, "index.html"), "utf8");
conferir(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(fonte), "index.html não usa localStorage, sessionStorage, IndexedDB nem cookie");
conferir(errosJs.length === 0, "nenhum erro de JavaScript" + (errosJs.length ? ": " + errosJs.join(" | ") : ""));

await navegador.close();
jogo.close();
fliperama.close();
console.log(falhas.length ? `\n${falhas.length} verificação(ões) falharam.` : "\nTodas as verificações passaram.");
process.exit(falhas.length ? 1 : 0);

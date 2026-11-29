// Validação de T006, T007 e T011 (Epic 02, US-03 e US-04): o Órbita do Saber sem rede, a 1024×768.
// Serve a pasta do jogo em 127.0.0.1, abre num Chrome headless e bloqueia (e registra)
// todo pedido que não seja do servidor local, como na máquina do fliperama sem internet.
//
// Uso, de dentro de uma pasta fora do repositório:
//   npm i playwright-core@1
//   node <caminho>/validar-sem-rede.mjs [teste|cenarios|dados] [caminho do chrome]
// "teste" roda index.html#teste; "cenarios" roda os dois cenários da US-03 e "dados" os três
// da US-04, salvando as capturas nesta pasta. Termina com código 1 se alguma verificação falhar.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

/* playwright-core vem da pasta de onde o script é chamado, para não instalar nada no pacote */
const { chromium } = createRequire(path.join(process.cwd(), "x.js"))("playwright-core");

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const JOGO = path.resolve(AQUI, "../../..");
const MODO = process.argv[2] || "cenarios";
const CHROME = process.argv[3] || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const TIPOS = { ".html":"text/html", ".json":"application/json", ".woff2":"font/woff2", ".png":"image/png" };

const servidor = http.createServer((req, res) => {
  const arq = path.join(JOGO, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if(!arq.startsWith(JOGO) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()){ res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TIPOS[path.extname(arq)] || "application/octet-stream" });
  fs.createReadStream(arq).pipe(res);
});
await new Promise(r => servidor.listen(0, "127.0.0.1", r));
const BASE = "http://127.0.0.1:" + servidor.address().port + "/";

const navegador = await chromium.launch({ executablePath: CHROME });
const contexto = await navegador.newContext({ viewport: { width: 1024, height: 768 } });
const externos = [], falhas = [], erros = [];
await contexto.route("**/*", rota => {
  const url = rota.request().url();
  if(url.startsWith(BASE)) return rota.continue();
  externos.push(url);
  return rota.abort("internetdisconnected");
});
/* Cada página nova no mesmo contexto é o jogo fechado e aberto de novo na mesma máquina:
   localStorage, sessionStorage, IndexedDB e cookies continuam lá se o jogo os tivesse usado. */
const novaPagina = async () => {
  const p = await contexto.newPage();
  p.on("requestfailed", r => { if(r.url().startsWith(BASE)) falhas.push(r.url()); });
  p.on("console", m => { if(m.type() === "error") erros.push(m.text()); });
  p.on("pageerror", e => erros.push(String(e)));
  return p;
};
let pagina = await novaPagina();

let ok = true;
const conferir = (nome, passou, detalhe = "") => {
  if(!passou) ok = false;
  console.log((passou ? "ok      " : "falhou  ") + nome + (detalhe ? " — " + detalhe : ""));
};
const espera = (fn, ms) => pagina.waitForFunction(fn, null, { timeout: ms, polling: 100 });

/* Fontes que o documento carregou, e texto que sai da própria caixa ou da tela */
const fontesCarregadas = () => pagina.evaluate(() =>
  [...document.fonts].filter(f => f.status === "loaded").map(f => f.family.replace(/"/g, "") + " " + f.weight).sort());
const cortados = () => pagina.evaluate(() => {
  const ruins = [];
  document.querySelectorAll(".cabinet *").forEach(e => {
    if(!e.getClientRects().length || getComputedStyle(e).display === "inline") return;
    if(![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const r = e.getBoundingClientRect();
    if(e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 || r.left < 0 || r.right > innerWidth)
      ruins.push((e.id || e.tagName) + ": " + e.textContent.trim().slice(0, 40));
  });
  if(document.documentElement.scrollWidth > innerWidth) ruins.push("página mais larga que a tela");
  return ruins;
});
const captura = nome => pagina.screenshot({ path: path.join(AQUI, nome) });

const t0 = Date.now();
if(MODO === "teste"){
  await pagina.goto(BASE + "index.html#teste");
  await pagina.waitForSelector("pre", { timeout: 10000 });
  const texto = await pagina.textContent("pre");
  console.log(texto);
  ok = !/falhou/.test(texto);
} else if(MODO === "dados"){
  const abrir = async () => {
    await pagina.goto(BASE + "index.html", { waitUntil: "load" });
    await espera(() => BANCO_OK, 5000);
  };
  const reabrir = async () => { await pagina.close(); pagina = await novaPagina(); await abrir(); };
  /* Partida até o fim: entra pelo botão, termina pela tela de fim do próprio jogo com os pontos dados */
  const partida = async (botao, iniciais, pontos) => {
    await pagina.click(botao);
    await espera(() => estado === "jogo", 5000);
    await pagina.evaluate(p => { g.pontos = p; fim(); }, pontos);
    await espera(() => document.activeElement === document.getElementById("initials"), 5000);
    await pagina.keyboard.type(iniciais);
    await pagina.keyboard.press("Enter");
    await pagina.waitForSelector("#lyRank.on", { timeout: 5000 });
  };
  const verRanking = async () => {
    if(!await pagina.isVisible("#lyRank.on")) await pagina.click("#btnSeeRank");
    await pagina.waitForSelector("#lyRank.on", { timeout: 5000 });
    return pagina.evaluate(() => ({
      linhas: [...document.querySelectorAll("#rankBody tr")].map(tr => tr.innerText.replace(/\s+/g, " ").trim()),
      recorde: document.getElementById("hBest").textContent
    }));
  };
  const guardado = () => pagina.evaluate(async () => ({
    localStorage: Object.keys(localStorage), sessionStorage: Object.keys(sessionStorage),
    indexedDB: indexedDB.databases ? (await indexedDB.databases()).map(d => d.name) : [], cookies: document.cookie
  }));
  const nada = d => !d.localStorage.length && !d.sessionStorage.length && !d.indexedDB.length && !d.cookies;

  /* Cenário: Ranking da sessão continua funcionando */
  await abrir();
  await partida("#btnStart", "AAA", 1200);
  await partida("#btnRestart", "BBB", 3400);   // "JOGAR" na tela do ranking: segundo jogador
  await pagina.click("#btnBackMenu");
  let r = await verRanking();
  console.log("ranking da sessão: " + r.linhas.join(" | ") + " — recorde " + r.recorde);
  conferir("o segundo jogador vê os dois placares, do maior para o menor",
    r.linhas.length === 2 && /^1 BBB 3\.400/.test(r.linhas[0]) && /^2 AAA 1\.200/.test(r.linhas[1]), r.linhas.join(" | "));
  conferir("recorde da sessão é o maior placar", r.recorde === "3.400", r.recorde);
  await captura("5-ranking-sessao-1024x768.png");
  let d = await guardado();
  conferir("nada guardado no navegador depois de gravar as iniciais", nada(d), JSON.stringify(d));

  /* Cenário: Ranking vale só para a sessão aberta */
  await reabrir();
  const recordeAoAbrir = await pagina.textContent("#hBest");
  r = await verRanking();
  console.log("ranking ao reabrir: " + r.linhas.join(" | ") + " — recorde " + recordeAoAbrir);
  conferir("ao reabrir, o ranking aparece vazio",
    r.linhas.length === 1 && /Nenhum placar gravado ainda/.test(r.linhas[0]), r.linhas.join(" | "));
  conferir("ao reabrir, o recorde aparece zerado (sem placar)", recordeAoAbrir === "—" && r.recorde === "—",
    recordeAoAbrir + " / " + r.recorde);
  await captura("6-ranking-reaberto-1024x768.png");

  /* Cenário: Escolha de mudo não fica salva */
  await pagina.click("#btnBackMenu");
  await pagina.keyboard.press("m");
  const desligado = await pagina.evaluate(() => [mudo, el("btnMute").textContent]);
  conferir("tecla M desliga o som", desligado[0] === true && /OFF/.test(desligado[1]), desligado.join(" "));
  d = await guardado();
  conferir("nada guardado no navegador depois de desligar o som", nada(d), JSON.stringify(d));
  await reabrir();
  const aoAbrir = await pagina.evaluate(() => [mudo, el("btnMute").textContent]);
  conferir("ao reabrir, o jogo abre com o som ligado", aoAbrir[0] === false && /ON/.test(aoAbrir[1]), aoAbrir.join(" "));
  conferir("nenhum erro no console", !erros.length, erros.join("; "));
} else {
  /* Cenário: Máquina sem internet mostra o visual completo */
  await pagina.goto(BASE + "index.html", { waitUntil: "load" });
  await pagina.evaluate(() => document.fonts.ready);
  const pronto = Date.now() - t0;
  const fontes = await fontesCarregadas();
  console.log("fontes carregadas: " + (fontes.join(", ") || "nenhuma"));
  conferir("título e menu na fonte do jogo (Press Start 2P e Nunito do pacote)",
    fontes.includes("Press Start 2P 400") && fontes.includes("Nunito 400"));
  let c = await cortados();
  conferir("menu sem texto cortado a 1024×768", !c.length, c.join("; "));
  await captura("1-menu-1024x768.png");

  await espera(() => BANCO_OK, 5000);
  await pagina.focus("#btnStart");
  await pagina.keyboard.press("Enter");
  await espera(() => estado === "jogo" && g.fase !== "intro", 5000);
  await pagina.waitForTimeout(500);
  c = await cortados();
  conferir("placar (HUD) sem texto cortado a 1024×768", !c.length, c.join("; "));
  await captura("2-placar-1024x768.png");

  /* Limpa a onda para abrir a pergunta pelo fluxo normal do jogo */
  await pagina.evaluate(() => g.frota.forEach(a => { a.vivo = false; }));
  await espera(() => estado === "bonus", 10000);
  await pagina.waitForTimeout(700);
  const fontesPergunta = await fontesCarregadas();
  conferir("pergunta e alternativas na fonte do jogo (Nunito 700 nos asteroides)",
    fontesPergunta.includes("Nunito 700"), fontesPergunta.join(", "));
  c = await cortados();
  conferir("pergunta sem texto cortado a 1024×768", !c.length, c.join("; "));
  await captura("3-pergunta-1024x768.png");

  /* Cenário: O jogo não tenta acessar a internet — partida completa até o ranking */
  await espera(() => estado === "jogo", 25000);          // a pergunta fecha sozinha em 20 s
  await espera(() => estado === "fim", 240000);          // a nave parada perde as três vidas
  await espera(() => document.activeElement === document.getElementById("initials"), 5000);
  await pagina.keyboard.type("SEM");
  await pagina.keyboard.press("Enter");
  await pagina.waitForSelector("#lyRank.on", { timeout: 5000 });
  c = await cortados();
  conferir("ranking sem texto cortado a 1024×768", !c.length, c.join("; "));
  await captura("4-ranking-1024x768.png");

  const avisos = await pagina.evaluate(() => [...document.querySelectorAll(".cabinet *")]
    .filter(e => e.getClientRects().length && /rede|internet|conex|carregar|falh/i.test(e.textContent)
      && !e.children.length).map(e => e.textContent.trim()));
  conferir("jogo pronto sem esperar nada carregar", pronto < 3000, pronto + " ms até load + fontes");
  conferir("nenhum aviso de erro de rede na tela", !avisos.length, avisos.join("; "));
  conferir("nenhum erro no console", !erros.length, erros.join("; "));
  conferir("nenhum arquivo do pacote falhou", !falhas.length, falhas.join("; "));
}
conferir("0 pedidos para fora do servidor local", !externos.length, externos.join(", "));

await navegador.close();
servidor.close();
process.exit(ok ? 0 : 1);

/**
 * app.js
 * Controle da interface: liga os botões às operações do Arquivo e desenha
 * o vetor de bytes, colorindo cabeçalho, lápide, tamanho, ID e cada campo.
 */
const arquivo = new Arquivo();
let destaque = null; // posição do registro a destacar (após busca/inclusão/alteração)

const $ = (id) => document.getElementById(id);
const NOMES_CAMPOS = {
  id: "ID",
  nome: "Nome",
  preco: "Preço",
  gtin: "GTIN",
};

// ───────────── Mensagens ─────────────

function mensagem(texto, tipo = "info") {
  const el = $("mensagem-status");
  el.textContent = texto;
  el.className = "status status-" + tipo;
}

// ───────────── Leitura e validação do formulário ─────────────

function lerId() {
  const id = parseInt($("input-id").value, 10);
  if (!Number.isInteger(id) || id < 1) {
    mensagem("Informe um ID válido (inteiro maior que zero) no campo de busca.", "erro");
    $("input-id").focus();
    return null;
  }
  return id;
}

function lerProduto() {
  const nome = $("input-nome").value.trim();
  const preco = parseFloat($("input-preco").value);
  const gtin = $("input-gtin").value.trim();
  if (!nome) return erroCampo("Informe o nome do produto.", "input-nome");
  if (!Number.isFinite(preco) || preco < 0)
    return erroCampo("Informe um preço válido (maior ou igual a zero).", "input-preco");
  if (!/^\d{13}$/.test(gtin))
    return erroCampo("O GTIN-13 deve ter exatamente 13 dígitos numéricos.", "input-gtin");
  return new Produto(-1, nome, preco, gtin);
}

function erroCampo(texto, campo) {
  mensagem(texto, "erro");
  $(campo).focus();
  return null;
}

function preencher(p) {
  $("input-id").value = p.id;
  $("input-nome").value = p.nome;
  $("input-preco").value = p.preco.toFixed(2);
  $("input-gtin").value = p.gtin;
}

function limparFormulario() {
  $("form-produto").reset();
}

const moeda = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// ───────────── Operações ─────────────

function incluir(ev) {
  ev.preventDefault();
  const p = lerProduto();
  if (!p) return;
  const id = arquivo.create(p);
  destaque = arquivo.localizar(id).pos;
  $("input-id").value = id;
  mensagem(`Produto "${p.nome}" incluído com ID ${id}. Registro gravado no fim do arquivo (byte ${destaque}).`, "sucesso");
  renderizar();
}

function buscar() {
  const id = lerId();
  if (id === null) return;
  const r = arquivo.localizar(id);
  if (!r) {
    destaque = null;
    renderizar();
    return mensagem(`Nenhum produto ativo com ID ${id} foi encontrado no arquivo.`, "erro");
  }
  const p = Produto.fromByteArray(r.dados);
  preencher(p);
  destaque = r.pos;
  mensagem(`Encontrado no byte ${r.pos}: ${p.nome} — ${moeda(p.preco)} — GTIN ${p.gtin}.`, "sucesso");
  renderizar();
}

function alterar() {
  const id = lerId();
  if (id === null) return;
  const p = lerProduto();
  if (!p) return;
  p.id = id;
  const antigo = arquivo.localizar(id);
  const resultado = arquivo.update(p);
  if (!resultado) {
    return mensagem(`Nenhum produto ativo com ID ${id} para alterar.`, "erro");
  }
  destaque = arquivo.localizar(id).pos;
  if (resultado === "local") {
    mensagem(`Produto ${id} alterado no mesmo lugar (byte ${destaque}): o novo registro coube no espaço do antigo.`, "sucesso");
  } else {
    mensagem(`O novo registro ficou maior: o antigo (byte ${antigo.pos}) recebeu lápide '*' e o produto ${id} foi regravado no fim do arquivo (byte ${destaque}).`, "aviso");
  }
  renderizar();
}

function excluir() {
  const id = lerId();
  if (id === null) return;
  const r = arquivo.localizar(id);
  if (!r) return mensagem(`Nenhum produto ativo com ID ${id} para excluir.`, "erro");
  arquivo.delete(id);
  destaque = r.pos;
  limparFormulario();
  mensagem(`Produto ${id} excluído: a lápide do registro (byte ${r.pos}) foi marcada com '*'. Os bytes continuam no arquivo.`, "aviso");
  renderizar();
}

function resetar() {
  arquivo.limpar();
  destaque = null;
  limparFormulario();
  $("input-id").value = "";
  mensagem("Arquivo reiniciado: restou apenas o cabeçalho (último ID = 0).", "info");
  renderizar();
}

// ───────────── Visualização ─────────────

function celula(valor, classe, titulo, rotulo) {
  const c = document.createElement("div");
  c.className = "byte-celula " + classe;
  c.title = titulo;
  const hex = (valor & 0xff).toString(16).toUpperCase().padStart(2, "0");
  c.innerHTML = `<span class="hex">${hex}</span>${rotulo ? `<span class="rotulo">${rotulo}</span>` : ""}`;
  return c;
}

function caractere(b) {
  const u = b & 0xff;
  return u >= 32 && u < 127 ? String.fromCharCode(u) : "";
}

function renderizar() {
  const grade = $("visualizacao-bytes");
  const bytes = arquivo.bytes;
  grade.innerHTML = "";
  $("info-tamanho").textContent = `${bytes.length} bytes`;

  // Cabeçalho
  const blocoCab = document.createElement("div");
  blocoCab.className = "registro";
  blocoCab.innerHTML = `<div class="registro-titulo">Cabeçalho — último ID usado: <b>${arquivo.ultimoId()}</b></div>`;
  const linhaCab = document.createElement("div");
  linhaCab.className = "registro-bytes";
  for (let i = 0; i < Arquivo.TAM_CABECALHO; i++) {
    linhaCab.appendChild(celula(bytes[i], "byte-cabecalho", `Byte ${i} — cabeçalho (int último ID)`, i === 0 ? "ID" : ""));
  }
  blocoCab.appendChild(linhaCab);
  grade.appendChild(blocoCab);

  const regs = arquivo.registros();
  if (regs.length === 0) {
    const p = document.createElement("p");
    p.className = "vazio";
    p.textContent = "Nenhum registro gravado ainda. Inclua um produto para visualizar o arquivo.";
    grade.appendChild(p);
  }

  for (const r of regs) {
    const prod = Produto.fromByteArray(r.dados);
    const bloco = document.createElement("div");
    bloco.className = "registro" + (r.excluido ? " registro-excluido" : "") + (r.pos === destaque ? " registro-destaque" : "");
    bloco.innerHTML = `<div class="registro-titulo">Byte ${r.pos} — ${r.excluido ? "<b>EXCLUÍDO</b> (lápide '*')" : "ativo"} — ID ${prod.id}: ${escapar(prod.nome)} · ${moeda(prod.preco)} · GTIN ${prod.gtin} · ${3 + r.tamanho} bytes</div>`;
    const linha = document.createElement("div");
    linha.className = "registro-bytes";

    const extra = r.excluido ? " byte-excluido" : "";
    linha.appendChild(celula(bytes[r.pos], "byte-lapide" + extra, `Byte ${r.pos} — lápide ('${String.fromCharCode(r.lapide)}')`, r.excluido ? "*" : "␣"));
    linha.appendChild(celula(bytes[r.pos + 1], "byte-tamanho" + extra, `Byte ${r.pos + 1} — tamanho (short) = ${r.tamanho}`, "T"));
    linha.appendChild(celula(bytes[r.pos + 2], "byte-tamanho" + extra, `Byte ${r.pos + 2} — tamanho (short) = ${r.tamanho}`, ""));

    const mapa = Produto.mapaCampos(r.dados);
    const ocupado = mapa.reduce((s, m) => s + m.tamanho, 0);
    for (const m of mapa) {
      for (let k = 0; k < m.tamanho; k++) {
        const abs = r.inicioDados + m.inicio + k;
        const ehPrefixo = (m.campo === "nome" || m.campo === "gtin") && k < 2;
        const rotulo = k === 0 ? NOMES_CAMPOS[m.campo] : ehPrefixo ? "" : m.campo === "nome" || m.campo === "gtin" ? caractere(bytes[abs]) : "";
        const classe = (m.campo === "id" ? "byte-id" : "byte-" + m.campo) + extra;
        const desc = ehPrefixo ? `${NOMES_CAMPOS[m.campo]} (2 bytes de tamanho da string)` : NOMES_CAMPOS[m.campo];
        linha.appendChild(celula(bytes[abs], classe, `Byte ${abs} — ${desc}`, rotulo));
      }
    }
    for (let k = ocupado; k < r.tamanho; k++) {
      const abs = r.inicioDados + k;
      linha.appendChild(celula(bytes[abs], "byte-sobra" + extra, `Byte ${abs} — espaço livre (sobra após alteração)`, ""));
    }
    bloco.appendChild(linha);
    grade.appendChild(bloco);
  }

  if (destaque !== null) {
    const el = grade.querySelector(".registro-destaque");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function escapar(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// ───────────── Eventos ─────────────

$("form-produto").addEventListener("submit", incluir);
$("btn-buscar").addEventListener("click", buscar);
$("btn-alterar").addEventListener("click", alterar);
$("btn-excluir").addEventListener("click", excluir);
$("btn-reset").addEventListener("click", resetar);
$("input-id").addEventListener("keydown", (e) => {
  if (e.key === "Enter") buscar();
});

renderizar();

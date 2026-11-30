/**
 * arquivo.js
 * Simula um arquivo sequencial de registros. O ÚNICO armazenamento é um
 * vetor de bytes (Int8Array), persistido no LocalStorage como lista de inteiros.
 *
 * Estrutura do arquivo:
 *   [cabeçalho: int último ID (4 bytes)]
 *   [registro][registro]...
 *
 * Estrutura de cada registro:
 *   lápide  : byte (1 byte)  -> ' ' (32) = ativo, '*' (42) = excluído
 *   tamanho : short (2 bytes) -> quantidade de bytes dos dados do produto
 *   dados   : bytes do Produto (id, nome, preço, gtin)
 */
class Arquivo {
  static CHAVE = "tp4_aeds3_arquivo_produtos";
  static TAM_CABECALHO = 4;
  static ATIVO = 32; // ' '
  static EXCLUIDO = 42; // '*'

  constructor() {
    this.bytes = this.carregar();
  }

  // ───────────── Persistência ─────────────

  carregar() {
    const salvo = localStorage.getItem(Arquivo.CHAVE);
    if (salvo) return Int8Array.from(JSON.parse(salvo));
    return ByteStream.writeInt(0); // arquivo novo: só o cabeçalho (último ID = 0)
  }

  salvar() {
    localStorage.setItem(Arquivo.CHAVE, JSON.stringify(Array.from(this.bytes)));
  }

  limpar() {
    this.bytes = ByteStream.writeInt(0);
    this.salvar();
  }

  /** Acrescenta bytes ao fim do "arquivo" (equivale a seek(length) + write). */
  anexar(novos) {
    const maior = new Int8Array(this.bytes.length + novos.length);
    maior.set(this.bytes, 0);
    maior.set(novos, this.bytes.length);
    this.bytes = maior;
  }

  // ───────────── Leitura sequencial ─────────────

  /**
   * Percorre todos os registros (ativos e excluídos) e devolve a posição
   * e o conteúdo de cada um. Usado pelas operações e pela visualização.
   */
  registros() {
    const lista = [];
    let pos = Arquivo.TAM_CABECALHO;
    while (pos < this.bytes.length) {
      const lapide = ByteStream.readByte(this.bytes, pos);
      const tamanho = ByteStream.readShort(this.bytes, pos + 1);
      const inicioDados = pos + 3;
      const dados = this.bytes.slice(inicioDados, inicioDados + tamanho);
      lista.push({
        pos,
        lapide,
        tamanho,
        inicioDados,
        excluido: lapide === Arquivo.EXCLUIDO,
        dados,
      });
      pos = inicioDados + tamanho;
    }
    return lista;
  }

  ultimoId() {
    return ByteStream.readInt(this.bytes, 0);
  }

  // ───────────── CRUD ─────────────

  /** CREATE: gera novo ID no cabeçalho e grava o registro no fim do arquivo. */
  create(produto) {
    const novoId = this.ultimoId() + 1;
    this.bytes.set(ByteStream.writeInt(novoId), 0); // atualiza cabeçalho
    produto.id = novoId;
    const dados = produto.toByteArray();
    this.anexar(
      Produto.concatenar([
        ByteStream.writeByte(Arquivo.ATIVO),
        ByteStream.writeShort(dados.length),
        dados,
      ]),
    );
    this.salvar();
    return novoId;
  }

  /** Busca sequencial do registro ativo com o ID informado. */
  localizar(id) {
    for (const r of this.registros()) {
      if (r.excluido) continue;
      if (ByteStream.readInt(r.dados, 0) === id) return r;
    }
    return null;
  }

  /** READ */
  read(id) {
    const r = this.localizar(id);
    return r ? Produto.fromByteArray(r.dados) : null;
  }

  /**
   * UPDATE: se o novo registro couber no espaço do antigo, sobrescreve no
   * mesmo lugar (mantendo o tamanho original). Caso contrário, marca o
   * antigo com lápide e grava o novo no fim do arquivo.
   * Retorna "local" | "fim" | null.
   */
  update(produto) {
    const r = this.localizar(produto.id);
    if (!r) return null;
    const dados = produto.toByteArray();
    if (dados.length <= r.tamanho) {
      const area = new Int8Array(r.tamanho); // sobra preenchida com zeros
      area.set(dados, 0);
      this.bytes.set(area, r.inicioDados);
      this.salvar();
      return "local";
    }
    this.bytes[r.pos] = Arquivo.EXCLUIDO;
    this.anexar(
      Produto.concatenar([
        ByteStream.writeByte(Arquivo.ATIVO),
        ByteStream.writeShort(dados.length),
        dados,
      ]),
    );
    this.salvar();
    return "fim";
  }

  /** DELETE: exclusão lógica, marcando a lápide com '*'. */
  delete(id) {
    const r = this.localizar(id);
    if (!r) return false;
    this.bytes[r.pos] = Arquivo.EXCLUIDO;
    this.salvar();
    return true;
  }
}

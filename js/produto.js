/**
 * produto.js
 * Entidade Produto (TP1) e sua serialização para vetor de bytes
 * usando a biblioteca ByteStream (js/lib/ByteStream.js).
 *
 * Layout dos dados de um produto (big-endian, compatível com Java):
 *   id    : int    (4 bytes)
 *   nome  : string (2 bytes de tamanho + bytes UTF-8)
 *   preco : double (8 bytes)
 *   gtin  : string (2 bytes de tamanho + 13 bytes)
 */
class Produto {
  constructor(id = -1, nome = "", preco = 0, gtin = "") {
    this.id = id;
    this.nome = nome;
    this.preco = preco;
    this.gtin = gtin;
  }

  /** Concatena vários Int8Array em um só. */
  static concatenar(partes) {
    const total = partes.reduce((s, p) => s + p.length, 0);
    const saida = new Int8Array(total);
    let pos = 0;
    for (const p of partes) {
      saida.set(p, pos);
      pos += p.length;
    }
    return saida;
  }

  /**
   * Converte o produto em bytes e devolve também o mapa dos campos
   * (nome do campo, deslocamento e tamanho), usado na visualização.
   */
  toByteArray() {
    const partes = [
      ["id", ByteStream.writeInt(this.id)],
      ["nome", ByteStream.writeString(this.nome)],
      ["preco", ByteStream.writeDouble(this.preco)],
      ["gtin", ByteStream.writeString(this.gtin)],
    ];
    return Produto.concatenar(partes.map((p) => p[1]));
  }

  /** Reconstrói um produto a partir dos bytes de dados de um registro. */
  static fromByteArray(bytes) {
    let pos = 0;
    const id = ByteStream.readInt(bytes, pos);
    pos += 4;
    const nome = ByteStream.readString(bytes, pos);
    pos += 2 + ByteStream.readShort(bytes, pos);
    const preco = ByteStream.readDouble(bytes, pos);
    pos += 8;
    const gtin = ByteStream.readString(bytes, pos);
    return new Produto(id, nome, preco, gtin);
  }

  /**
   * Descreve os campos presentes nos bytes de dados (para colorir a grade).
   * Retorna [{campo, inicio, tamanho}] com deslocamentos relativos aos dados.
   */
  static mapaCampos(bytes) {
    const mapa = [];
    let pos = 0;
    mapa.push({ campo: "id", inicio: pos, tamanho: 4 });
    pos += 4;
    let t = 2 + ByteStream.readShort(bytes, pos);
    mapa.push({ campo: "nome", inicio: pos, tamanho: t });
    pos += t;
    mapa.push({ campo: "preco", inicio: pos, tamanho: 8 });
    pos += 8;
    t = 2 + ByteStream.readShort(bytes, pos);
    mapa.push({ campo: "gtin", inicio: pos, tamanho: t });
    return mapa;
  }
}

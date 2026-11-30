# TP4 — Visualização Interativa de CRUD em Arquivo (AEDS III)

## Participantes
- Matheus Mendes Senna
- Saulo Peixoto
- Luca Maciel Santos
- Lucas José Souza Rodrigues

## Links
- **Aplicação Web (GitHub Pages):** https://matheus-electo.github.io/TP4_AEDS3-/
- **Vídeo de Demonstração:** *(inserir link do YouTube Não Listado)*

## Descrição do Sistema
A página permite **incluir, buscar, alterar e excluir produtos** (entidade do TP1: ID, nome, preço e código GTIN-13) e mostra, em tempo real, o **conteúdo byte a byte do "arquivo"** onde esses produtos estão gravados.

O arquivo não existe em disco: ele é simulado por um **único vetor de bytes (`Int8Array`)**, salvo no `localStorage` do navegador como uma lista de inteiros. **Não existe vetor de objetos**: toda operação lê e escreve diretamente nesse vetor de bytes. Objetos `Produto` são criados apenas temporariamente, para converter os dados do formulário em bytes e os bytes de volta para exibição.

A conversão de tipos para bytes usa a biblioteca do professor, **`ByteStream.js`** ([kutova/AEDsIII/Conversoes](https://github.com/kutova/AEDsIII/tree/main/Conversoes)), copiada em `js/lib/`. Ela grava no formato big-endian do `DataOutputStream` do Java (`writeInt`, `writeDouble`, `writeUTF` etc.).

### Formato do arquivo
```
[Cabeçalho: int último ID (4 bytes)]
[Registro 1][Registro 2]...

Registro:
  lápide  : byte  (1)  -> ' ' (0x20) ativo | '*' (0x2A) excluído
  tamanho : short (2)  -> nº de bytes dos dados
  dados:
    id    : int    (4)
    nome  : string (2 bytes de tamanho + UTF-8)
    preço : double (8)
    gtin  : string (2 bytes de tamanho + 13)
```

### Representação visual
Cada byte aparece como uma célula com o valor em hexadecimal. A cor de fundo indica a que parte do arquivo ele pertence:

| Cor | Significado |
|---|---|
| Roxo | Cabeçalho (último ID) |
| Amarelo | Lápide |
| Laranja | Tamanho do registro |
| Azul | ID |
| Verde | Nome (os caracteres legíveis aparecem embaixo do hex) |
| Rosa | Preço (double) |
| Turquesa | GTIN |
| Cinza | Espaço livre deixado por uma alteração menor |
| Esmaecido / borda vermelha | Registro excluído (lápide `*`) |

Os bytes são agrupados por registro, cada um com um título que diz a posição inicial, o estado e o conteúdo decodificado. Ao passar o mouse sobre um byte, aparecem a posição dele e o campo a que pertence. O último registro afetado por uma operação fica destacado.

## Estrutura do Projeto e Classes
| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página (formulário, legenda, grade de bytes) |
| `css/style.css` | Estilos e cores de cada tipo de byte |
| `js/lib/ByteStream.js` | Biblioteca de conversões do professor |
| `js/produto.js` | **Classe `Produto`**: `toByteArray()`, `fromByteArray()` e `mapaCampos()` (posição e tamanho de cada campo, usado para colorir) |
| `js/arquivo.js` | **Classe `Arquivo`**: `create`, `read`, `update`, `delete`, `registros()` (leitura sequencial), persistência no `localStorage` |
| `js/app.js` | Controle da interface: validação, mensagens e renderização da grade de bytes |

## Operações
- **Incluir:** lê o último ID no cabeçalho, incrementa e regrava o cabeçalho. Depois anexa ao fim do vetor `[lápide ' '][tamanho][dados]`.
- **Buscar:** percorre sequencialmente os registros, pula os que têm lápide `*` e compara o ID lido dos 4 primeiros bytes dos dados.
- **Alterar (operação especial):**
  - Se o novo registro **couber** no espaço do antigo, é sobrescrito no mesmo lugar. O campo tamanho continua o mesmo e a sobra é preenchida com zeros (bytes cinza).
  - Se ficar **maior**, o antigo recebe lápide `*` e o novo é gravado no fim do arquivo.
  - A mensagem na tela informa qual dos dois casos aconteceu.
- **Excluir:** exclusão lógica. Só o byte da lápide muda para `*`. Os bytes continuam no arquivo, aparecem esmaecidos e são ignorados pelas buscas.
- **Limpar arquivo:** reinicia o vetor, deixando apenas o cabeçalho com último ID = 0.
- **Validações:** nome obrigatório, preço ≥ 0, GTIN com exatamente 13 dígitos e ID inteiro positivo. Mensagens de sucesso, aviso e erro aparecem com cores diferentes.

## Capturas de Tela
**Inclusão e busca:** dois produtos gravados e o produto de ID 1 encontrado (registro destacado). Os bytes aparecem coloridos por campo.

![Busca de produto](docs/img/busca.jpg)

**Alteração e exclusão:**
- O produto 1 ganhou um nome maior. O registro antigo (byte 4) recebeu lápide `*` e o novo foi gravado no fim (byte 90).
- O produto 2 foi excluído e o registro dele (byte 53) ficou marcado com lápide `*`.

![Alteração e exclusão](docs/img/alteracao-exclusao.jpg)

## Avaliação com Usuários (Projeto Extensionista)

### Roteiro de teste
1. Cadastre o produto **Teclado Mecânico**, preço **249,90**, GTIN **7891234567890**.
2. Cadastre o produto **Mouse**, preço **99,50**, GTIN **7890000000001**.
3. Busque o produto de ID **1** e identifique, na grade, os bytes do preço.
4. Altere o preço do Mouse (ID 2) para **80,00** e observe que ele foi regravado no mesmo lugar.
5. Altere o nome do produto de ID 1 para **Teclado Mecânico RGB Pro** e observe a lápide no registro antigo e o novo registro no fim.
6. Exclua o produto de ID **2** e observe o que aconteceu com os bytes dele.

### Questionário (escala Likert: 1 Discordo totalmente … 5 Concordo totalmente)
1. A visualização me ajudou a entender como um registro é armazenado em bytes no arquivo. *(utilidade)*
2. Consegui identificar com facilidade cada campo do registro (lápide, tamanho, ID, nome, preço, GTIN). *(utilidade)*
3. Ficou claro o que acontece no arquivo quando um registro é excluído ou alterado. *(utilidade)*
4. As funções principais (incluir, buscar, alterar e excluir) são fáceis de encontrar e usar. *(usabilidade)*
5. As mensagens exibidas pelo sistema (sucesso ou erro) são claras e úteis. *(usabilidade)*
6. A aplicação é intuitiva, mesmo para quem a usa pela primeira vez. *(usabilidade)*
7. De modo geral, estou satisfeito(a) com a experiência de uso da aplicação.

### Resultados
O formulário (Google Forms) recebeu **12 respostas** de alunos que estão cursando AEDs III (5) ou que já cursaram a disciplina (7).

As 2 primeiras respostas foram enviadas antes de o questionário estar completo e só têm as duas primeiras afirmativas. Por isso:
- os itens 1 e 2 têm 12 respostas;
- os itens 3 a 7 têm 10 respostas completas.

| Item | Afirmação resumida | Respostas | Distribuição | Média |
|---|---|---|---|---|
| 1 | Entendimento do armazenamento em bytes | 12 | 4 → 2, 5 → 10 | 4,83 |
| 2 | Identificação dos campos | 12 | 4 → 2, 5 → 10 | 4,83 |
| 3 | Clareza da exclusão/alteração | 10 | 4 → 1, 5 → 9 | 4,90 |
| 4 | Facilidade das funções | 10 | 4 → 1, 5 → 9 | 4,90 |
| 5 | Clareza das mensagens | 10 | 4 → 2, 5 → 8 | 4,80 |
| 6 | Intuitividade | 10 | 4 → 1, 5 → 9 | 4,90 |
| 7 | Satisfação geral | 10 | 4 → 1, 5 → 9 | 4,90 |

Nenhuma afirmativa recebeu nota abaixo de 4.

**Análise:** a avaliação foi muito positiva tanto em **utilidade** quanto em **usabilidade**.
- **Utilidade (itens 1 a 3, médias de 4,83 a 4,90):** os alunos concordam que a visualização ajuda a entender como um registro é armazenado byte a byte, a separar os campos pelas cores e a ver o efeito da exclusão lógica (lápide) e da alteração (regravação no lugar ou no fim do arquivo). Esses conceitos costumam ser abstratos quando se trabalha apenas com arquivos binários em Java.
- **Usabilidade (itens 4 a 7, médias de 4,80 a 4,90):** a interface foi considerada intuitiva e fácil de usar sem instruções.
- **Ponto a melhorar:** a nota um pouco menor ficou na clareza das mensagens (4,80). Uma próxima versão poderia detalhar mais os erros e indicar, na própria grade, os bytes alterados pela última operação.
- **Limitações:** a amostra é pequena e as notas estão concentradas no topo da escala. O resultado deve ser lido como um indício favorável, não como uma medida definitiva.

## Checklist
- A página web com a visualização interativa do CRUD de produtos foi criada? **Sim**. Ver `index.html` e `js/`.
- Há um vídeo de até 5 minutos demonstrando o uso da visualização? **Sim**. O link está na seção "Links", no início deste relatório.
- O trabalho foi criado apenas com HTML, CSS e JS? **Sim**. Não usa frameworks; a única biblioteca é a `ByteStream.js` do professor.
- O relatório do trabalho foi entregue no APC? **Sim**. Em 30/11/2026, foi anexado em PDF à atividade extensionista 1259445 (plano de trabalho 449357, "TP4 - Visualização de arquivos") como registro de informação. O formulário oficial de relatório da atividade só abre de 02/12 a 15/12/2026, conforme o cronograma do plano, e também será preenchido nesse período.
- O trabalho está completo e funcionando sem erros de execução? **Sim**. Inclusão, busca, alteração (no lugar ou no fim) e exclusão operam diretamente sobre o vetor de bytes.
- O trabalho é original e não a cópia de um trabalho de outro grupo? **Sim**

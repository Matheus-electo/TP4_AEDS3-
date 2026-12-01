# Relatório do TP4 no APC — texto pronto para colar

Atividade extensionista 1259445 · Plano de trabalho 449357 ("TP4 - Visualização de arquivos").
No APC: Disciplina → AEDS III → Relatórios Agendados → "Relatório do projeto" (abre em 01/12/2026).

## Alunos do grupo
- Matheus Mendes Senna
- Saulo Peixoto
- Luca Maciel Santos
- Lucas José Souza Rodrigues

## Plano de atividades
| Atividade | Período | Descrição | Situação |
|---|---|---|---|
| 1 | 16/10/2026 a 17/11/2026 | Construção da visualização | Concluída |
| 2 | 18/11/2026 a 01/12/2026 | Avaliação de usabilidade | Concluída (12 respostas) |
| 3 | 02/12/2026 a 15/12/2026 | Elaboração do relatório da atividade | Este relatório |

## Objetivos
- Criar uma página web que ofereça uma visualização interativa do CRUD de produtos, armazenando os dados localmente no navegador.
- Produzir um vídeo de até três minutos, por meio da captura de telas com narração em áudio, demonstrando as operações de inserção, alteração, exclusão e consulta de produtos.
- Avaliar a utilidade e a usabilidade da visualização com pelo menos 10 outros alunos de cursos de computação.
- Entregar o relatório do trabalho no APC, incluindo o resultado da avaliação com alunos.

## Público-alvo
Alunos de cursos de informática que precisem de mais clareza para entender o funcionamento das estruturas de dados da disciplina Algoritmos e Estruturas de Dados III, em especial o armazenamento de registros em arquivos binários.

## Número de beneficiários diretos
35 (alunos do curso de Ciência da Computação).

## Resultado da avaliação de usabilidade
Questionário (Google Forms, escala Likert de 1 a 5) respondido por **12 alunos** que estão cursando (5) ou já cursaram (7) AEDs III. As 2 primeiras respostas só têm os itens 1 e 2, porque foram enviadas antes de o questionário ficar completo; os itens 3 a 7 têm 10 respostas.

| Item | Afirmação | Média |
|---|---|---|
| 1 | Entendimento do armazenamento em bytes | 4,83 |
| 2 | Identificação dos campos do registro | 4,83 |
| 3 | Clareza da exclusão e da alteração | 4,90 |
| 4 | Facilidade das funções (incluir, buscar, alterar, excluir) | 4,90 |
| 5 | Clareza das mensagens | 4,80 |
| 6 | Intuitividade | 4,90 |
| 7 | Satisfação geral | 4,90 |

Nenhuma resposta ficou abaixo de 4. Utilidade (itens 1 a 3) e usabilidade (itens 4 a 7) foram bem avaliadas. O ponto a melhorar é a clareza das mensagens (4,80). A amostra é pequena e as notas estão concentradas no topo da escala, então o resultado é um indício favorável, não uma medida definitiva.

## Observações importantes
- Aplicação: https://matheus-electo.github.io/TP4_AEDS3-/
- Vídeo de demonstração: https://youtu.be/kHpAJrVWt-A
- Repositório e relatório completo: https://github.com/matheus-electo/TP4_AEDS3-
- Feito apenas com HTML, CSS e JavaScript. O "arquivo" é um vetor de bytes salvo no `localStorage`, e as conversões usam a biblioteca `ByteStream.js` do professor.

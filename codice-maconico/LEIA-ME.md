---
title: "Códice Maçônico — app de estudo diário (LEIA-ME)"
autor: "ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X"
data: 2026-11-29
alca: NX-CAT-20261129-01
versao: "v1.3 · MP01–MP13"
---

# ⚒️ Códice Maçônico — app de estudo diário

**Autor:** ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X
**Projeto:** MAÇONARIA APLICADA — TURBO MICROPARTICULADO
**Versão:** v1.3 (29/11/2026) · MP01 a MP13 embutidas; as MPs geradas vêm pré-marcadas como estudadas no Controle

## 🧭 O que é

Um arquivo HTML único (artefato privado no claude.ai) que mostra **uma micropartícula (MP) por dia**, com a sessão completa: abertura, leitura em passos, regra do dia, ferramentas, ação concreta (≤ 15 min), casos, 10 questões com gabarito comentado e letra, explicação com as próprias palavras, fim do dia, painel SCALTS e cápsula de retomada.

| Aba | Para quê |
|---|---|
| 🏠 Hoje | MP do dia, revisões vencidas (no máximo 3/dia), pendências sem pressa |
| ✅ Controle | **marcar as MPs já estudadas**, filtros (todas, pendentes, estudadas), contador e barra, "compreendi" ou "em consolidação", nota de até 300 caracteres, botão para estudar/rever, lista 🔒 do que vem (sugestões do tutor) e resumo copiável |
| 🃏 Revisão | cartões D1 · D7 · D14 · D30, com "Lembrei / com ajuda / rever" |
| 🧰 Ferramentas | LOR, PROVA, CHAMA, 4 checks do dinheiro, filtro de decisão (7 perguntas) |
| 📊 Painel | SCALTS, cápsula, leitura (OpenDyslexic, tamanho, menos movimento, Dia Difícil), exportar/importar |

## 🖍️ Leitura: destaque, OpenDyslexic, códice e pergaminho

Em toda sessão de leitura há uma barra no topo:

- **🖍️ Destacar:** liga o modo destaque. Escolha uma cor (ouro, ciano ou rosa) e toque num parágrafo, item de lista ou célula de tabela. Tocar de novo na mesma cor remove; outra cor troca. Não funciona nas questões nem na explicação com palavras próprias.
- **Aa OpenDyslexic:** alterna a fonte OpenDyslexic (embutida, licença SIL OFL 1.1).
- **📜 Códice e pergaminho:** tema claro de pergaminho, tinta escura, fonte com serifa, moldura dupla e capitular em letra gótica. Combina com OpenDyslexic. Também há um botão no Painel.
- **Meus destaques** (Painel): lista por MP, remover um a um, copiar o resumo ou apagar todos.

Os destaques ficam presos ao bloco (passo + posição) neste aparelho; se o texto de uma MP for revisado e republicado, a posição pode mudar. Entram no Exportar/Importar.

## ✅ Como usar o Controle

1. Abra a aba **Controle** e toque na caixa de cada MP que você já estudou (marcar é seu relato; o app não avalia).
2. Marcar uma MP ainda não iniciada também começa as revisões D1, D7, D14 e D30 dela.
3. Use "Copiar controle" para guardar o resumo (`CONTROLE | data | estudadas X/Y`). O progresso fica só neste aparelho; para trocar de aparelho, use Exportar/Importar no Painel.

## ✅ Como "lançar a MP do dia"

O app **não busca nada na internet**. Cada MP nova precisa ser **carregada pelo tutor** (Claude):

1. Peça "PRÓXIMA MP" no chat (ou "ESTUDO DO DIA").
2. O tutor escreve o estudo estendido (.md), acrescenta ao `data.json` e **republica** o app.
3. O app mostra a nova MP quando a data de lançamento (`libera`) chega.

Nada roda sozinho. Uma tarefa agendada só existe se você pedir.

## 🔒 Limites (leia antes de confiar)

- **Progresso** fica no navegador do aparelho (localStorage). Se o navegador bloquear, use **Exportar/Importar** (texto copiável).
- O app **registra o que você relata**; não avalia texto livre, não verifica ações e não calcula percentual de domínio.
- **Acertar alternativa ≠ compreensão.** A compreensão demonstrada é autoavaliação; confirme com o tutor.
- MP01 foi **reconstruída** a partir dos registros do projeto (sinalizado no app). MP02–MP13 vêm dos estudos em PDF/MD já catalogados.
- Revisões com vencimento antes de 11/11/2026 foram apresentadas pelo tutor em sessões anteriores e **não voltam**.
- Ferramentas PROVA, CHAMA, LOR e o filtro de decisão são **propostas didáticas do tutor**, não código maçônico universal.
- Educativo: **sem iniciação, ritual, conteúdo reservado ou concessão de graus.**
- Pendências antigas: frase da cláusula IV (MP02); fatos da MP11 não verificados (datas templárias 1312/1314, autoria de "The Old Charges Revisited", datação de Regius/Cooke); MP12: divergência 17/06 × 20/08/1822 e números de lojas/membros sem fonte primária; MP13: texto das Charges lido por transcrição e resumos, data de aprovação 17/01/1723 × 29/09/1723 divergente, tese de 1721 debatida, método TPF é didático.

## 🧱 Arquivos-fonte (para regenerar)

| Arquivo | Função |
|---|---|
| `template.html` | interface e lógica (JS puro, sem dependências) |
| `data.json` | as 13 MPs + pauta MP14–MP18 |
| `extract.py` | lê os .md de MP02–MP13 e confere os gabaritos |
| `build_data.py` | monta `data.json` |
| `build_app.py` | injeta dados e OpenDyslexic (base64) → `codice-maconico.html` |

Gabaritos conferidos no build: MP02 BBCCD · MP03 CBDAC · MP04 CDBAD · MP05 BCADB · MP06 DACBABDCBC · MP07 CADBCABDCB · MP08 BDACBADCAD · MP09 CADBCDABCA · MP10 DBACBDCADB · MP11 BDACACBDCA · MP12 CADBDABCAD · MP13 BDACBDACDB.

## 🔤 Créditos

Fonte **OpenDyslexic** © Abbie Gonzalez, licença SIL OFL 1.1 (embutida). Atkinson Hyperlegible e UnifrakturMaguntia via Google Fonts.

© 2026 ALDENIR ROCHA DE OLIVEIRA FILHO · PROJETO 360X

'use strict';

const registro = document.getElementById('registro');
const escolha = document.getElementById('missao');
const lembrete = document.getElementById('lembrete');
const orientacaoInicial = lembrete.textContent;
const totais = [...document.querySelectorAll('.totais input')];
const avaliacao = document.getElementById('avaliacao');
const exemplo = avaliacao.textContent;
const caso = new URLSearchParams(location.search).get('caso');
const origem = document.getElementById('origem-rede');
const linkOrigem = origem.querySelector('a');
const missaoDeEntrada = location.hash.slice(1);

document.getElementById('read-toggle').hidden = false;
escolha.parentElement.hidden = false;
registro.querySelector('.actions').hidden = false;

function atualizarMissao() {
  const rota = document.getElementById(escolha.value);
  lembrete.textContent = rota ? rota.querySelector('.medida').textContent : orientacaoInicial;
  origem.hidden = !linkOrigem.href || escolha.value !== missaoDeEntrada;
}

for (const rota of document.querySelectorAll('.rota')) {
  const numero = rota.querySelector('.volume').textContent;
  const pergunta = rota.querySelector('strong').textContent;
  escolha.add(new Option(numero + ' · ' + pergunta, rota.id));
  rota.querySelector('.usar').addEventListener('click', () => {
    escolha.value = rota.id;
    atualizarMissao();
  });
}
escolha.addEventListener('change', atualizarMissao);
if (/^[1-9]\d?$/.test(caso) && Number(caso) <= 84 && document.getElementById(missaoDeEntrada)?.matches('.rota')) {
  linkOrigem.href = 'https://aldenirfilho.github.io/realmetaverso/paradoxos/equilibrio/#p' + caso;
  linkOrigem.textContent = 'Voltar à ficha ' + caso + ' da Rede de Restauração';
  escolha.value = missaoDeEntrada;
  atualizarMissao();
}

function abrirMissao() {
  const destino = document.getElementById(location.hash.slice(1));
  if (destino?.matches('details.rota')) destino.open = true;
}
window.addEventListener('hashchange', abrirMissao);
window.addEventListener('pageshow', () => {
  abrirMissao();
  atualizarMissao();
  avaliar();
});
abrirMissao();

function parecer() {
  if (totais.some(campo => !campo.validity.valid)) {
    return 'Use números inteiros a partir de zero.';
  }
  if (totais.every(campo => campo.value === '')) return exemplo;
  if (totais.some(campo => campo.value === '')) return 'Preencha os três totais para conferir o critério.';
  const [duplas, completas, recuperadas] = totais.map(campo => campo.valueAsNumber);
  if (completas > duplas || recuperadas > duplas) {
    return 'Cada total deve ser menor ou igual ao número de duplas.';
  }
  if (duplas < 3) return 'Ensaio com menos de três duplas. Ajuste o formato antes de avaliar.';
  const meta = Math.ceil(2 * duplas / 3);
  if (completas < meta || recuperadas === 0) {
    return 'Rever o exercício. A meta para este grupo é de pelo menos ' + meta + ' fichas completas e uma recuperação.';
  }
  return 'Critério atingido. Verifiquem as falhas e decidam em grupo se vale repetir.';
}

function avaliar() {
  avaliacao.textContent = parecer();
}
for (const campo of totais) campo.addEventListener('input', avaliar);

function valor(campo) {
  if (campo === escolha) return campo.selectedOptions[0].textContent;
  return campo.value.trim();
}

document.getElementById('baixar').addEventListener('click', () => {
  const rota = document.getElementById(escolha.value);
  const destino = new URL('https://aldenirfilho.github.io/projeto-360x-mundo/portal-do-acarau.html');
  destino.hash = rota?.id || 'oficina';
  if (!origem.hidden) destino.searchParams.set('caso', caso);
  const linhas = [
    'Portal do Acaraú · Sobral, Ceará · Projeto 360X', valor(escolha), destino.href,
    rota?.querySelector('.tarefa p').textContent || 'Guarde o item e a ficha em dois locais.',
    lembrete.textContent, ''
  ];
  if (!origem.hidden) linhas.push('Rede de Restauração · Ficha ' + caso, linkOrigem.href, '');
  for (const campo of registro.querySelectorAll('textarea')) {
    linhas.push(campo.labels[0].firstChild.textContent, valor(campo) || '________________________', '');
  }
  if (totais.some(campo => campo.value)) {
    linhas.push('Oficina · totais informados');
    for (const campo of totais) linhas.push(campo.labels[0].firstChild.textContent + ' · ' + (valor(campo) || 'pendente'));
    linhas.push(parecer());
  }
  if (escolha.value === 'piloto') {
    linhas.push('', 'Projeto Piloto 1 · 360 X Sobral–Ceará · Plano D',
      'Plano de ação · https://aldenirfilho.github.io/projeto-360x-mundo/realmetaverso.html#primeiros-passos',
      'Avaliação do piloto · https://plano-d-comunidade.aldenirmed.chatgpt.site/sobral/#ficha',
      'Leve somente os totais para a avaliação. Preserve a ficha da dupla em local seguro.');
  }
  const arquivo = new Blob([linhas.join('\n')], {type: 'text/plain;charset=utf-8'});
  const link = document.createElement('a');
  link.href = URL.createObjectURL(arquivo);
  link.download = 'Portal_do_Acarau_' + escolha.value + '.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

// Texto corrido na impressão evita cortar campos maiores que a caixa de edição.
const campos = [...registro.querySelectorAll('select, textarea'), ...totais];
const fechadas = new Set();
function limparImpressao() {
  document.querySelectorAll('.impressao').forEach(copia => copia.remove());
  for (const campo of campos) campo.classList.remove('com-impressao');
  for (const rota of fechadas) rota.open = false;
  fechadas.clear();
}
window.addEventListener('beforeprint', () => {
  limparImpressao();
  for (const rota of document.querySelectorAll('.rota:not([open])')) {
    fechadas.add(rota);
    rota.open = true;
  }
  for (const campo of campos) {
    const copia = document.createElement('span');
    copia.className = 'impressao';
    copia.textContent = valor(campo);
    campo.after(copia);
    campo.classList.add('com-impressao');
  }
});
window.addEventListener('afterprint', limparImpressao);
document.getElementById('imprimir').addEventListener('click', () => window.print());


// O campo representa um dia civil. UTC evita deslocar a data no fuso local.
const inicioPiloto = document.getElementById('inicio-piloto');
const prazos = document.getElementById('prazos');
function calcularPrazos() {
  if (!inicioPiloto.validity.valid || !inicioPiloto.valueAsDate) {
    prazos.textContent = 'Escolha uma data válida entre 20/12/2026 e 31/12/2099.';
    return;
  }
  const formato = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
  const marcos = [30, 90, 365].map(dias => {
    const data = new Date(inicioPiloto.valueAsDate);
    data.setUTCDate(data.getUTCDate() + dias);
    return dias + ' dias · ' + formato.format(data);
  });
  prazos.textContent = marcos.join('   /   ');
}
if (inicioPiloto && prazos) {
  document.getElementById('simulacao').hidden = false;
  inicioPiloto.addEventListener('input', calcularPrazos);
  window.addEventListener('pageshow', calcularPrazos);
  calcularPrazos();
}

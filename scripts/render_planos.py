"""Validate public P1 action plans and render their blocks in mapa.html."""
import argparse
from collections import defaultdict
from datetime import date
from html import escape
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "dados" / "planos-prioritarios.json"
HTML = ROOT / "mapa.html"
SITUACOES = {
    "comprovado": "Marco comprovado",
    "vigencia-confirmada": "Vigência confirmada",
    "alterado": "Calendário alterado",
    "evidencia-pendente": "Evidência pendente",
}


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def valid_date(value):
    return date.fromisoformat(value).isoformat() == value


def url_is_public(url):
    split = urlsplit(url)
    return split.scheme in {"https", "http"} and bool(split.hostname) and split.username is None


def sources(items):
    if not items:
        raise ValueError("Uma revisão ou plano precisa de fonte pública.")
    entries = []
    for item in items:
        if not item["nome"].strip() or not url_is_public(item["url"]):
            raise ValueError(f"Fonte inválida: {item!r}")
        entries.append(f'<li><a href="{escape(item["url"])}">{escape(item["nome"])}</a></li>')
    return "<ul>" + "\n".join(entries) + "</ul>"


def validate(data, priority):
    plans = data["planos"]
    if len(plans) != len(priority) or {p["id"] for p in plans} != priority:
        raise ValueError("Os planos devem corresponder exatamente às sete prioridades publicadas.")
    if not valid_date(data["publicacao"]):
        raise ValueError("Data de publicação inválida.")
    for plan in plans:
        days = [step["dia"] for step in plan["etapas"]]
        if (not days or not all(isinstance(d, int) and d > 0 for d in days)
                or days != sorted(set(days)) or days[-1] != plan["prazo_dias"]):
            raise ValueError(f"Etapas ou prazo incompatíveis: {plan['id']}.")
        if not plan["metas"] or not all(m["valor"].strip() and m["medida"].strip() for m in plan["metas"]):
            raise ValueError(f"Metas incompletas: {plan['id']}.")
        for field in ("responsavel", "apoio", "protecao"):
            if not plan[field].strip():
                raise ValueError(f"Campo ausente: {plan['id']}/{field}.")
        for step in plan["etapas"]:
            if not step["acao"].strip() or not step["evidencia"].strip():
                raise ValueError(f"Etapa incompleta: {plan['id']}.")
        sources(plan["fontes"])
    seen = set()
    for review in data["rodadas"]:
        if not valid_date(review["data"]) or review["data"] < data["publicacao"]:
            raise ValueError(f"Data inválida na revisão: {review['data']}.")
        if not review["alteracoes"]:
            raise ValueError("Registre somente rodadas com atualização demonstrável.")
        for item in review["alteracoes"]:
            key = (review["data"], item["id"])
            if item["id"] not in priority or key in seen:
                raise ValueError(f"Revisão repetida ou fora do escopo: {key}.")
            if not item["resultado"].strip() or not item["pendencia"].strip():
                raise ValueError(f"Revisão incompleta: {key}.")
            if "proximo_passo" in item and not item["proximo_passo"].strip():
                raise ValueError(f"Próximo passo vazio: {key}.")
            sources(item["fontes"])
            seen.add(key)
    validate_calendar(data, priority)


def validate_calendar(data, priority):
    seen = set()
    for item in data.get("marcos", []):
        ident = item["id"]
        if (not re.fullmatch(r"[a-z0-9-]+", ident) or ident in seen or item["plano"] not in priority
                or not valid_date(item["checagem"])
                or not re.fullmatch(r"(?:[01][0-9]|2[0-3]):[0-5][0-9]", item["hora"])):
            raise ValueError(f"Marco inválido ou duplicado: {ident}.")
        seen.add(ident)
        sources(item["fontes"])
        proof = item.get("verificacao")
        if proof is not None:
            if (not valid_date(proof["data"]) or proof["situacao"] not in SITUACOES
                    or not proof["resultado"].strip() or not proof["proximo_passo"].strip()):
                raise ValueError(f"Verificação incompleta: {ident}.")
            sources(proof["fontes"])
    for agreement in data.get("aceites", []):
        if (agreement["plano"] not in priority or not valid_date(agreement["data"])
                or not agreement["escopo"].strip()):
            raise ValueError("O aceite precisa de plano, D0, escopo e fonte.")
        sources(agreement["fontes"])


def data_pt(iso):
    return date.fromisoformat(iso).strftime("%d/%m/%Y")


def block(text, name, content, before):
    start = f"<!-- {name}:inicio -->"
    end = f"<!-- {name}:fim -->"
    formatted = f"{start}\n{content.rstrip()}\n{end}\n"
    if start in text:
        pattern = re.escape(start) + r".*?" + re.escape(end) + "\n"
        text, count = re.subn(pattern, lambda _: formatted, text, flags=re.S)
        if count != 1:
            raise ValueError(f"Bloco duplicado: {name}.")
        return text
    if text.count(before) != 1:
        raise ValueError(f"Ponto de inserção ausente ou ambíguo: {before}.")
    return text.replace(before, formatted + before)


def calendar(data, proposals):
    marks = []
    for item in sorted(data.get("marcos", []), key=lambda m: (m["checagem"], m["hora"])):
        proof = item.get("verificacao")
        status = SITUACOES[proof["situacao"]] if proof else "Checagem programada"
        evidence = ""
        if proof:
            day = proof["data"]
            evidence = f'''<p><strong>Verificação em <time datetime="{day}">{data_pt(day)}</time>.</strong> {escape(proof["resultado"])}</p>
        <p><strong>Próximo passo.</strong> {escape(proof["proximo_passo"])}</p>
        {sources(proof["fontes"])}'''
        ident, plan = item["id"], item["plano"]
        marks.append(f'''<li><details class="marco-item" id="marco-{ident}">
      <summary><time datetime="{item['checagem']}T{item['hora']}-03:00">{data_pt(item['checagem'])} · {item['hora']}</time>
        <span>{escape(item['titulo'])}</span><small>{status}</small></summary>
      <div class="marco-detalhes">
        <p><strong>Prazo de referência.</strong> {escape(item['prazo'])}</p>
        <p><strong>O que conferir.</strong> {escape(item['evidencia'])}</p>
        {sources(item['fontes'])}
{evidence}
        <p><a href="#plano-{plan}">Abrir o plano prioritário</a></p>
      </div>
    </details></li>''')
    conditional = []
    for plan in data["planos"]:
        ident = plan["id"]
        dates = " · ".join(f"D+{step['dia']}" for step in plan["etapas"])
        agreements = [a for a in data.get("aceites", []) if a["plano"] == ident]
        adoption = "".join(
            f"<p>Aceite de {data_pt(a['data'])} · {escape(a['escopo'])}</p>{sources(a['fontes'])}"
            for a in agreements
        ) if agreements else "<p>Aceite formal por confirmar.</p>"
        conditional.append(f'<li><a href="#plano-{ident}">{escape(proposals[ident]["titulo_acao"])}</a><p>{dates}</p>{adoption}</li>')
    if not marks:
        return ""
    return f'''  <div class="painel-calendario" id="calendario-marcos" aria-labelledby="titulo-calendario-marcos">
    <h3 id="titulo-calendario-marcos">Calendário dos marcos</h3>
    <p class="rotulo">Os horários são de Fortaleza. Cada alerta abre uma checagem com fonte. A ficha indica o prazo oficial correspondente.</p>
    <ol class="calendario-marcos">
      {"".join(marks)}
    </ol>
    <details class="marcos-condicionais">
      <summary>Marcos dos sete pilotos após aceite formal</summary>
      <p>D0 é a data comprovada de aceite para o escopo da proposta. Enquanto ela estiver em aberto, as etapas conservam os prazos relativos. A revisão semanal procura a evidência que permite datá-las.</p>
      <ul>{"".join(conditional)}</ul>
    </details>
  </div>'''


def timeline(reviews):
    if not reviews:
        return '<p class="rotulo">Ponto de partida: confira a ação pública relacionada acima. O aceite formal deste plano segue por verificar.</p>'
    entries = []
    for when, item in sorted(reviews, key=lambda pair: pair[0], reverse=True):
        next_step = item.get("proximo_passo")
        next_row = f"<dt>Próximo passo</dt><dd>{escape(next_step)}</dd>" if next_step else ""
        entries.append(f'''<li>
        <p><strong>Conferência de <time datetime="{when}">{data_pt(when)}</time></strong></p>
        <dl>
          <dt>O que avançou</dt><dd>{escape(item['resultado'])}</dd>
          <dt>O que falta confirmar</dt><dd>{escape(item['pendencia'])}</dd>
          {next_row}
        </dl>
        <p><strong>Fontes da rodada</strong></p>
        {sources(item['fontes'])}
      </li>''')
    return '<ol class="plano-historico">' + "\n".join(entries) + '</ol>'


def plan_body(p, reviews):
    steps = "\n".join(f'''<li>
      <span class="plano-dia">D+{step['dia']}</span>
      <p>{escape(step['acao'])}</p>
      <p class="rotulo"><strong>Evidência esperada.</strong> {escape(step['evidencia'])}</p>
    </li>''' for step in p["etapas"])
    goals = "\n".join(f"<li><strong>{escape(goal['valor'])}</strong> · {escape(goal['medida'])}</li>" for goal in p["metas"])
    return f'''  <details class="plano-acao" id="plano-{p['id']}">
    <summary>Plano de ação · {p['prazo_dias']} dias</summary>
    <div class="plano-detalhes">
      <p class="rotulo">D0 é a data de aceite formal pelo órgão. Os dias indicam o prazo proposto para o piloto.</p>
      <div class="plano-rodadas" id="rodadas-{p['id']}">
        <h4>Histórico de acompanhamento</h4>
        {timeline(reviews)}
      </div>
      <dl>
        <dt>Coordenação proposta</dt><dd>{escape(p['responsavel'])}</dd>
        <dt>Apoio proposto</dt><dd>{escape(p['apoio'])}</dd>
      </dl>
      <h4>Etapas e evidências</h4>
      <ol class="plano-etapas">{steps}</ol>
      <h4>Metas do piloto</h4>
      <ul>{goals}</ul>
      <h4>Proteções durante o teste</h4>
      <p>{escape(p['protecao'])}</p>
      <h4>Fontes do plano</h4>
      {sources(p['fontes'])}
      <p class="proposta-links"><a href="#plano-{p['id']}">Link direto para este plano</a></p>
    </div>
  </details>'''


def render(data):
    panel = load(ROOT / "dados" / "painel-propostas.json")
    priority = {p["id"]: p for p in panel["propostas"] if p["prioridade"] == 1}
    validate(data, set(priority))
    html = HTML.read_text(encoding="utf-8")
    reviews = defaultdict(list)
    for review in data["rodadas"]:
        for item in review["alteracoes"]:
            reviews[item["id"]].append((review["data"], item))
    newest = max((r["data"] for r in data["rodadas"]), default=data["publicacao"])
    latest = {item["id"] for r in data["rodadas"] if r["data"] == newest for item in r["alteracoes"]}
    round_count = "1 plano" if len(latest) == 1 else f"{len(latest)} planos"
    links = "\n".join(
        f'<li><a href="#rodadas-{p["id"]}">{escape(p["titulo_acao"])}</a></li>'
        for p in panel["propostas"] if p["id"] in latest
    )
    round_index = (
        f'<details class="painel-rodada"><summary>Última rodada · {data_pt(newest)} · {round_count}</summary>'
        f'<ul>{links}</ul></details>'
        if links else ""
    )
    summary = f'''  <aside class="painel-metodo painel-planos" aria-labelledby="titulo-planos-p1">
    <h3 id="titulo-planos-p1">Sete planos de ação prioritários</h3>
    <p>Cada plano apresenta etapas, metas do piloto e a evidência que permite conferir o resultado. As instituições são responsáveis propostas. Os prazos contam do aceite formal de cada órgão.</p>
    <p>Os Agentes da Diarreia conferem as fontes semanalmente. As mudanças documentadas aparecem no histórico do plano correspondente.</p>
    <p class="rotulo">Versão dos planos e evidências · <time datetime="{newest}">{data_pt(newest)}</time></p>
    {round_index}
    <div class="proposta-links">
      <a href="?prioridade=1#painel-propostas">Ver só os planos P1</a>
      {'<a href="#calendario-marcos">Calendário dos marcos</a>' if data.get("marcos") else ''}
      <a href="dados/planos-prioritarios.json" download>Baixar os sete planos e o histórico</a>
    </div>
  </aside>
{calendar(data, priority)}'''
    html = block(html, "planos-p1", summary, '  <form class="painel-controles"')
    for p in data["planos"]:
        ident = p["id"]
        start = html.index(f'<article class="proposta-mapa" id="painel-{ident}"')
        end = html.index("</article>", start) + len("</article>")
        body = block(html[start:end], "plano-" + ident, plan_body(p, reviews[ident]),
                     '  <div class="proposta-links">')
        html = html[:start] + body + html[end:]
    return html


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Confere a geração sem escrever arquivos.")
    options = parser.parse_args()
    try:
        html = render(load(SOURCE))
    except (ValueError, KeyError, TypeError, OSError) as exc:
        parser.exit(1, f"Planos prioritários: {exc}\n")
    original = HTML.read_text(encoding="utf-8")
    if options.check:
        if original != html:
            parser.exit(1, "O HTML ainda precisa ser atualizado a partir dos dados dos planos.\n")
    elif original != html:
        HTML.write_text(html, encoding="utf-8")
    print("Sete planos conferidos com o painel de propostas.")


if __name__ == "__main__":
    main()

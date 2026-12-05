import { useMemo, useState } from "react";
import { calculateImportCost, validateInput, type ImportInput } from "./lib/importCost.ts";
import { parseDecimal } from "./lib/parse.ts";
import { Field } from "./components/Field.tsx";
import { Breakdown } from "./components/Breakdown.tsx";
import { breakdownSummary } from "./lib/summary.ts";
import { formFromOperacao, toField, type CostFormState } from "./lib/handoffForm.ts";
import { formatRate } from "./lib/ncm.ts";
import { NcmLookup } from "./components/NcmLookup.tsx";
import {
  AppBar,
  HandoffBanner,
  PtaxPanel,
  ShortcutsDialog,
  copyWithToast,
  useHandoff,
  usePtax,
  useToast,
  useShortcuts,
  useTheme,
  validateOperacaoParaCusto,
} from "kit-ui-portfolio";

type FormState = CostFormState;

/** Cenário FICTÍCIO só para a tela não abrir vazia. As alíquotas são ilustrativas, não oficiais. */
const EXAMPLE: FormState = {
  merchandiseValue: "1000",
  freight: "100",
  insurance: "10",
  exchangeRate: "5",
  otherExpensesBRL: "200",
  quantity: "100",
  ii: "10",
  ipi: "5",
  pis: "2",
  cofins: "9",
  icms: "18",
};

const EMPTY: FormState = {
  merchandiseValue: "",
  freight: "",
  insurance: "",
  exchangeRate: "1",
  otherExpensesBRL: "",
  quantity: "",
  ii: "",
  ipi: "",
  pis: "",
  cofins: "",
  icms: "",
};

function toInput(form: FormState): ImportInput {
  return {
    merchandiseValue: parseDecimal(form.merchandiseValue, 0),
    freight: parseDecimal(form.freight, 0),
    insurance: parseDecimal(form.insurance, 0),
    exchangeRate: parseDecimal(form.exchangeRate),
    otherExpensesBRL: parseDecimal(form.otherExpensesBRL, 0),
    quantity: form.quantity.trim() ? parseDecimal(form.quantity) : undefined,
    rates: {
      ii: parseDecimal(form.ii),
      ipi: parseDecimal(form.ipi),
      pis: parseDecimal(form.pis),
      cofins: parseDecimal(form.cofins),
      icms: parseDecimal(form.icms),
    },
  };
}

export function App() {
  const [form, setForm] = useState<FormState>(EXAMPLE);
  const set = (key: keyof FormState) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const input = useMemo(() => toInput(form), [form]);
  const errors = useMemo(() => validateInput(input), [input]);
  const result = Object.keys(errors).length === 0 ? calculateImportCost(input) : null;
  const { theme, toggle: toggleTheme } = useTheme();
  const [help, setHelp] = useState(false);
  const notify = useToast();
  const ptax = usePtax("USD");
  const incoming = useHandoff({ para: "custo-importacao", tipo: "operacao" }, validateOperacaoParaCusto);
  const copy = () => (result ? void copyWithToast(breakdownSummary(result), notify, "Resumo copiado com o aviso didático.") : notify("Corrija os campos para copiar o resumo.", "erro"));
  const shortcuts = [
    { key: "t", label: "Alternar tema claro / escuro", run: toggleTheme },
    { key: "?", label: "Abrir esta ajuda", run: () => setHelp(true) },
    { key: "e", label: "Carregar o exemplo fictício", run: () => { setForm(EXAMPLE); notify("Exemplo carregado.", "info"); } },
    { key: "l", label: "Limpar o formulário", run: () => { setForm(EMPTY); document.getElementById("merchandiseValue")?.focus(); } },
    { key: "c", label: "Copiar o resumo do cálculo", run: copy },
  ];
  useShortcuts(shortcuts);

  return (
    <>
    <AppBar name="Custo de Importação" mark="CI" theme={theme} onTheme={toggleTheme} onHelp={() => setHelp(true)} />
    <div className="page" id="conteudo" tabIndex={-1}>
      <header className="hero">
        <div>
          <p className="eyebrow">Comércio Exterior · estimativa didática</p>
          <h1>Quanto custa, de verdade, importar?</h1>
          <p className="lead">
            Informe o valor da mercadoria, o frete, o seguro e as alíquotas. A calculadora monta o valor aduaneiro e
            a cascata de tributos (II, IPI, PIS, COFINS e ICMS) até o custo total.
          </p>
        </div>
      </header>

      <div className="disclaimer" role="note">
        <strong>Atenção:</strong> isto é uma <b>estimativa simplificada para fins de estudo</b>, não um cálculo
        oficial. Alíquotas variam por NCM, regime tributário, estado e benefícios fiscais, e há outras despesas
        (taxas, armazenagem, despachante) não modeladas aqui. Confirme sempre com um despachante aduaneiro ou contador.
      </div>

      <HandoffBanner
        result={incoming.result}
        summary={(op) => (
          <>
            {op.descricao || "Operação"}: mercadoria {toField(op.mercadoria)}, frete {toField(op.frete)}, cotação R$ {toField(op.cotacao)}, II{" "}
            {formatRate(op.aliquotas.ii)}
            {op.quantidade ? `, ${op.quantidade} un.` : "."}
          </>
        )}
        onAccept={(op) => {
          setForm(formFromOperacao(op));
          incoming.done();
          notify("Dados do simulador aplicados. Confira os campos.");
        }}
        onDismiss={incoming.done}
      />

      <main className="grid">
        <section className="card">
          <div className="card-head">
            <h2>Dados da operação</h2>
            <div className="actions">
              <button type="button" onClick={() => setForm(EXAMPLE)}>Exemplo</button>
              <button type="button" onClick={() => setForm(EMPTY)}>Limpar</button>
            </div>
          </div>

          <h3>Valores na moeda da negociação</h3>
          <div className="fields">
            <Field id="merchandiseValue" label="Mercadoria (FOB)" value={form.merchandiseValue} onChange={set("merchandiseValue")} error={errors.merchandiseValue} />
            <Field id="freight" label="Frete internacional" value={form.freight} onChange={set("freight")} error={errors.freight} />
            <Field id="insurance" label="Seguro internacional" value={form.insurance} onChange={set("insurance")} error={errors.insurance} />
            <Field id="exchangeRate" label="Cotação (R$ por unidade)" value={form.exchangeRate} onChange={set("exchangeRate")} hint="Use 1 se digitou em reais" error={errors.exchangeRate} />
          </div>
          <PtaxPanel
            state={ptax.state}
            current={input.exchangeRate}
            onUse={(rate) => {
              set("exchangeRate")(toField(rate));
              notify("PTAX do dólar aplicada. Você pode editar a cotação.", "info");
            }}
            onRefresh={ptax.refresh}
          />

          <h3>Em reais</h3>
          <div className="fields">
            <Field id="otherExpensesBRL" label="Outras despesas aduaneiras" value={form.otherExpensesBRL} onChange={set("otherExpensesBRL")} suffix="R$" hint="Entram na base do ICMS" error={errors.otherExpensesBRL} />
            <Field id="quantity" label="Quantidade (opcional)" value={form.quantity} onChange={set("quantity")} suffix="un." error={errors.quantity} />
          </div>

          <h3>Alíquotas informadas por você</h3>
          <NcmLookup onPick={(item) => set("ii")(toField(item.ii))} />
          <div className="fields rates">
            <Field id="ii" label="II" value={form.ii} onChange={set("ii")} suffix="%" error={errors.ii} />
            <Field id="ipi" label="IPI" value={form.ipi} onChange={set("ipi")} suffix="%" error={errors.ipi} />
            <Field id="pis" label="PIS-Imp." value={form.pis} onChange={set("pis")} suffix="%" error={errors.pis} />
            <Field id="cofins" label="COFINS-Imp." value={form.cofins} onChange={set("cofins")} suffix="%" error={errors.cofins} />
            <Field id="icms" label="ICMS" value={form.icms} onChange={set("icms")} suffix="%" error={errors.icms} />
          </div>
          <p className="note">Os valores do botão “Exemplo” são fictícios e servem só para demonstrar a conta.</p>
        </section>

        <section className="card result" aria-live="polite">
          <div className="card-head">
            <h2>Composição estimada</h2>
            <div className="actions">
              <button type="button" onClick={copy} disabled={!result} title="Copiar resumo (C)">Copiar resumo</button>
            </div>
          </div>
          {result ? (
            <Breakdown result={result} />
          ) : (
            <div className="ui-empty"><b>Corrija os campos destacados para ver o cálculo.</b><span>Cada campo com problema mostra o motivo logo abaixo.</span></div>
          )}
        </section>
      </main>

      <footer className="foot">
        Fórmula usada: VA = (mercadoria + frete + seguro) × cotação · II = VA × II% · IPI = (VA + II) × IPI% · PIS e
        COFINS = VA × alíquota · ICMS “por dentro” = (VA + tributos + despesas) ÷ (1 − ICMS%) × ICMS%.
      </footer>
    </div>
    <ShortcutsDialog open={help} onClose={() => setHelp(false)} items={shortcuts} />
    </>
  );
}

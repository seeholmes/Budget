class OinkCollegePlanner extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
<style>
    :host {
      --cream: var(--bg, #f6f1e7);
      --paper: var(--card, #fffdf8);
      --forest: #1f5b43;
      --deep: var(--text, #173d2d);
      --muted: var(--text2, #6f786f);
      --line: var(--sep, #ded9cc);
      --panel: var(--surface2, #faf6ec);
      --alert: var(--red, #b45540);
      container-type: inline-size;
    }

    * { box-sizing: border-box; }
    :host { background: var(--cream); color: var(--deep); }
    button, input { font: inherit; }
    button { cursor: pointer; }

    .planner-toolbar {
      align-items: center;
      border-bottom: 1px solid var(--line);
      display: flex;
      justify-content: space-between;
      padding: 12px 16px;
    }

    .topbar-actions { align-items: center; display: flex; flex-wrap: wrap; gap: 8px; }
    .file-status { color: var(--muted); flex-basis: 100%; font-size: 12px; overflow-wrap: anywhere; }
    .file-status.error { color: var(--alert); }
    .file-input { height: 1px; margin: -1px; overflow: hidden; padding: 0; position: absolute; width: 1px; clip: rect(0 0 0 0); }
    .action-button { background: transparent; border: 1px solid var(--line); border-radius: 7px; color: var(--deep); font-size: 13px; font-weight: 700; min-height: 44px; padding: 0 12px; }
    .action-button.primary { background: var(--forest); border-color: var(--forest); color: white; }
    .action-button:hover { background: var(--paper); border-color: var(--forest); color: var(--deep); }
    .action-button:focus-visible { outline: 2px solid var(--blue, var(--forest)); outline-offset: 2px; }

    .planner-content { padding: 16px; }
    .eyebrow { align-items: center; display: flex; font-size: 12px; font-weight: 700; gap: 10px; margin: 0 0 12px; text-transform: uppercase; }
    .eyebrow::before { background: currentColor; content: ""; height: 2px; width: 30px; }
    h2, .monthly strong { font-family: var(--display-font, Georgia, serif); font-weight: 500; }

    .grid { align-items: start; display: grid; gap: 22px; grid-template-columns: minmax(0, .95fr) minmax(0, 1.05fr); }
    .card { background: var(--paper); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
    .inputs { padding: 28px; }
    .heading { align-items: start; display: flex; justify-content: space-between; gap: 16px; }
    .heading h2 { color: var(--deep); font-size: 28px; margin: 0 0 4px; }
    .heading p { color: var(--muted); font-size: 13px; margin: 0; }

    .setup { display: grid; gap: 12px; grid-template-columns: minmax(0, 1.65fr) repeat(3, minmax(0, 1fr)); margin: 24px 0; }
    label.field { align-content: space-between; display: grid; gap: 7px; min-width: 0; }
    .field > span { color: var(--muted); font-size: 11px; font-weight: 700; }
    .field input { background: var(--paper); border: 1px solid var(--line); border-radius: 7px; color: var(--deep); font-size: 16px; height: 48px; min-width: 0; padding: 0 10px; width: 100%; }
    .field input:focus, .cost-input:focus-within { border-color: var(--blue, var(--forest)); outline: 1px solid var(--blue, var(--forest)); }

    .cost-heading { align-items: end; border-top: 1px solid var(--line); display: flex; justify-content: space-between; padding: 22px 0 12px; }
    .cost-heading h3 { color: var(--deep); font-size: 15px; margin: 0 0 3px; }
    .cost-heading p, .cost-heading span { color: var(--muted); font-size: 11px; margin: 0; }
    .cost-list { border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
    .cost-row { align-items: center; background: var(--paper); border-bottom: 1px solid var(--line); display: grid; grid-template-columns: 82px minmax(0, 1fr); min-height: 48px; }
    .cost-row:last-child { border-bottom: 0; }
    .cost-row.has-cost { background: var(--panel); }
    .year { align-items: center; align-self: stretch; border-right: 1px solid var(--line); color: var(--deep); display: flex; font-size: 12px; font-weight: 700; padding: 0 13px; }
    .has-cost .year { color: var(--alert); }
    .cost-input { align-items: center; border: 1px solid transparent; display: flex; height: 100%; padding: 0 12px; }
    .cost-input span { color: var(--muted); }
    .cost-input input { background: transparent; border: 0; color: var(--deep); font-size: 16px; height: 46px; min-width: 0; outline: none; padding: 0 6px; width: 100%; }
    .cost-total { align-items: center; color: var(--muted); display: flex; font-size: 11px; justify-content: space-between; padding-top: 13px; }
    .cost-total strong { color: var(--deep); }
    .cost-total b { color: var(--alert); font-size: 14px; margin-left: 5px; }

    .results { border-color: var(--forest); }
    .hero { background: var(--forest); color: white; padding: 30px 32px; position: relative; }
    .hero .eyebrow { color: #f4d4ca; margin-bottom: 7px; }
    .monthly { align-items: baseline; display: flex; flex-wrap: wrap; gap: 8px 12px; }
    .monthly strong { font-size: 44px; line-height: 1; max-width: 100%; overflow-wrap: anywhere; }
    .monthly span { color: #eee8de; font-size: 13px; font-weight: 800; }
    .result-message { color: #edf3ef; font-size: 13px; line-height: 1.5; margin: 8px 0 0; max-width: 670px; }

    .summary { display: grid; grid-template-columns: minmax(190px, .75fr) minmax(0, 1.25fr); min-height: 385px; }
    .numbers, .chart-panel { min-width: 0; padding: 26px; }
    .numbers { border-right: 1px solid var(--line); }
    .summary h3 { color: var(--deep); font-family: Georgia, "Times New Roman", serif; font-size: 22px; font-weight: 500; margin: 0 0 13px; }
    dl { border-top: 1px solid var(--line); margin: 0; }
    dl div { align-items: center; border-bottom: 1px solid var(--line); display: flex; gap: 8px; justify-content: space-between; min-height: 47px; }
    dt { color: var(--muted); font-size: 11px; }
    dd { color: var(--deep); font-size: 12px; font-weight: 700; margin: 0; overflow-wrap: anywhere; text-align: right; }
    dd.negative { color: var(--alert); }
    .note { background: var(--panel); border-radius: 7px; color: var(--muted); font-size: 11px; line-height: 1.45; margin: 16px 0 0; padding: 11px; }

    .chart-scroll { overflow-x: auto; padding-top: 28px; }
    .chart { align-items: end; background: repeating-linear-gradient(to bottom, transparent 0, transparent calc(33.333% - 1px), var(--line) calc(33.333% - 1px), var(--line) 33.333%); display: grid; gap: 5px; grid-template-columns: repeat(var(--years), minmax(20px, 1fr)); height: 240px; min-width: calc(var(--years) * 25px + 9px); padding: 0 7px; }
    .chart-year { align-items: center; align-self: stretch; display: flex; flex-direction: column; justify-content: end; min-width: 0; }
    .bar { background: linear-gradient(to top, #3d745c, #719c85); border-radius: 7px 7px 2px 2px; height: var(--height); max-width: 46px; min-height: 3px; position: relative; transition: height .3s ease; width: 100%; }
    .bar.withdrawal { background: linear-gradient(to top, #d87c62, #edb19d); }
    .chart-year > span { color: var(--muted); font-size: 10px; margin-top: 7px; }

    footer { color: var(--muted); display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11px; padding-top: 14px; }

    @container (max-width: 1050px) {
      .grid { grid-template-columns: 1fr; }
    }
    @container (max-width: 700px) {
      .inputs { padding: 21px 17px; }
      .setup { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .setup .field:first-child, .setup .field:last-child { grid-column: 1 / -1; }
      .summary { grid-template-columns: 1fr; }
      .numbers { border-bottom: 1px solid var(--line); border-right: 0; }
      .numbers, .chart-panel { padding: 22px 19px; }
      .hero { padding: 25px 21px; }
      footer { flex-direction: column; gap: 4px; }
    }
    @container (max-width: 430px) {
      .action-button { font-size: 11px; padding: 0 9px; }
      .heading { display: block; }
    }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: .01ms !important; } }
</style>
<div class="planner-toolbar">
  <div class="topbar-actions">
    <span class="file-status" id="fileStatus" aria-live="polite">Loading saved plan&hellip;</span>
    <input class="file-input" id="importFile" type="file" accept="application/json,.json">
    <button class="action-button" id="importPlan" type="button">Import plan</button>
    <button class="action-button primary" id="exportPlan" type="button">Export plan</button>
    <button class="action-button" id="reset" type="button">Reset example</button>
  </div>
</div>

<div class="planner-content">
  <section class="grid">
    <div class="card inputs">
      <div class="heading">
        <h2>Build your plan</h2>
      </div>

      <div class="setup">
        <label class="field"><span>Current savings balance</span><input id="savings" type="number" min="0" value="25000"></label>
        <label class="field"><span>Start year</span><input id="startYear" type="number" min="2020" max="2059" value="2026"></label>
        <label class="field"><span>End year</span><input id="endYear" type="number" min="2026" max="2045" value="2033"></label>
        <label class="field"><span>Annual growth %</span><input id="growth" type="number" min="-20" max="20" step="0.1" value="4"></label>
      </div>

      <div class="cost-heading">
        <div><h3>Money outgoing by year</h3><p>Enter tuition, housing, and other planned college costs.</p></div>
        <span id="yearCount">8-year view</span>
      </div>
      <div class="cost-list" id="costList"></div>
      <div class="cost-total"><strong>Total planned costs <b id="totalCosts">$0</b></strong></div>
    </div>

    <aside class="card results" aria-live="polite">
      <div class="hero">
        <p class="eyebrow">Your monthly target</p>
        <div class="monthly"><strong id="monthly">$0</strong><span>per month</span></div>
        <p class="result-message" id="message"></p>
      </div>
      <div class="summary">
        <div class="numbers">
          <h3>At a glance</h3>
          <dl>
            <div><dt>Current savings</dt><dd id="savedSummary">$0</dd></div>
            <div><dt>Your contributions</dt><dd id="contributions">$0</dd></div>
            <div><dt>Estimated growth</dt><dd id="growthSummary">$0</dd></div>
            <div><dt>Planned withdrawals</dt><dd class="negative" id="withdrawals">−$0</dd></div>
            <div><dt>Ending balance</dt><dd id="ending">$0</dd></div>
          </dl>
          <p class="note">Contributions and growth are applied monthly. Yearly costs are deducted at year-end.</p>
        </div>
        <div class="chart-panel">
          <h3>Balance projection</h3>
          <div class="chart-scroll" tabindex="0" role="region" aria-label="Balance projection"><div class="chart" id="chart" role="img"></div></div>
        </div>
      </div>
    </aside>
  </section>

  <footer><span>Illustrative estimate · Values are rounded to whole dollars.</span><span>This planner does not provide financial or investment advice.</span></footer>
</div>
`;
    this.initialize(root);
  }

  initialize(root) {
    const PLAN_SCHEMA = "northstar-college-savings-plan";
    const PLAN_VERSION = 1;
    const PLAN_STORAGE_KEY = `${PLAN_SCHEMA}-v${PLAN_VERSION}`;
    const defaults = { 2026: 0, 2027: 0, 2028: 0, 2029: 0, 2030: 22000, 2031: 24000, 2032: 26000, 2033: 28000 };
    let outgoing = { ...defaults };
    let storageReady = false;
    let saveTimer;
    const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

    const savings = root.getElementById("savings");
    const startYear = root.getElementById("startYear");
    const endYear = root.getElementById("endYear");
    const growth = root.getElementById("growth");
    const costList = root.getElementById("costList");
    const fileStatus = root.getElementById("fileStatus");
    const importFile = root.getElementById("importFile");

    function number(value) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }

    function years() {
      const start = number(startYear.value);
      const end = number(endYear.value);
      return Array.from({ length: end - start + 1 }, (_, index) => start + index);
    }

    function simulate(monthly) {
      const rate = Math.min(20, Math.max(-20, number(growth.value))) / 100 / 12;
      let balance = Math.max(0, number(savings.value));
      let contributions = 0;
      let investmentGrowth = 0;
      const projection = [];

      for (const year of years()) {
        for (let month = 0; month < 12; month += 1) {
          const monthlyGrowth = balance * rate;
          balance += monthlyGrowth;
          investmentGrowth += monthlyGrowth;
          balance += monthly;
          contributions += monthly;
        }
        const withdrawal = Math.max(0, number(outgoing[year] || 0));
        balance -= withdrawal;
        projection.push({ year, balance, withdrawal });
      }
      return { projection, contributions, investmentGrowth, endingBalance: balance };
    }

    function solve() {
      const base = simulate(0);
      const oneDollar = simulate(1);
      let required = 0;
      base.projection.forEach((point, index) => {
        if (point.balance >= 0) return;
        const effect = oneDollar.projection[index].balance - point.balance;
        if (effect > 0) required = Math.max(required, -point.balance / effect);
      });
      return Math.ceil(Math.max(0, required));
    }

    function setFileStatus(message, isError = false) {
      fileStatus.textContent = message;
      fileStatus.classList.toggle("error", isError);
    }

    function exportedPlan() {
      return {
        schema: PLAN_SCHEMA,
        version: PLAN_VERSION,
        exportedAt: new Date().toISOString(),
        plan: {
          currentSavings: Math.max(0, number(savings.value)),
          startYear: number(startYear.value),
          endYear: number(endYear.value),
          annualGrowth: Math.min(20, Math.max(-20, number(growth.value))),
          outgoing: Object.fromEntries(years().map((year) => [year, Math.max(0, number(outgoing[year] || 0))])),
        },
      };
    }

    function savePlanSoon() {
      if (!storageReady) return;
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        try {
          window.localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(exportedPlan()));
        } catch {
          setFileStatus("Automatic saving is unavailable; use Export plan instead", true);
        }
      }, 150);
    }

    function normalizeImportedPlan(value) {
      if (!value || typeof value !== "object") throw new Error("This is not a plan file.");
      if (value.schema !== PLAN_SCHEMA || value.version !== PLAN_VERSION) throw new Error("This plan file uses an unsupported format.");
      if (!value.plan || typeof value.plan !== "object") throw new Error("The plan details are missing.");

      const plan = value.plan;
      const saved = Number(plan.currentSavings);
      const start = Number(plan.startYear);
      const end = Number(plan.endYear);
      const annualGrowth = Number(plan.annualGrowth);

      if (!Number.isFinite(saved) || saved < 0) throw new Error("Current savings must be zero or more.");
      if (!Number.isInteger(start) || start < 2020 || start > 2059) throw new Error("The start year is outside the supported range.");
      if (!Number.isInteger(end) || end < start || end > Math.min(2060, start + 19)) throw new Error("The end year is outside the supported range.");
      if (!Number.isFinite(annualGrowth) || annualGrowth < -20 || annualGrowth > 20) throw new Error("Annual growth must be between -20% and 20%.");
      if (!plan.outgoing || typeof plan.outgoing !== "object") throw new Error("Yearly costs are missing.");

      const importedOutgoing = {};
      for (let year = start; year <= end; year += 1) {
        const amount = Number(plan.outgoing[String(year)] ?? 0);
        if (!Number.isFinite(amount) || amount < 0) throw new Error(`The cost for ${year} is invalid.`);
        importedOutgoing[year] = amount;
      }

      return { saved, start, end, annualGrowth, outgoing: importedOutgoing };
    }

    function exportPlan() {
      const blob = new Blob([JSON.stringify(exportedPlan(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `college-savings-plan-${startYear.value}-${endYear.value}.json`;
      link.click();
      URL.revokeObjectURL(url);
      setFileStatus("Plan exported successfully");
    }

    function applyImportedPlan(imported) {
      savings.value = imported.saved;
      startYear.value = imported.start;
      endYear.value = imported.end;
      growth.value = imported.annualGrowth;
      outgoing = imported.outgoing;
    }

    async function importPlanFile(file) {
      const imported = normalizeImportedPlan(JSON.parse(await file.text()));
      applyImportedPlan(imported);
      updateYears();
      setFileStatus(`Imported ${file.name}`);
    }

    function restoreSavedPlan() {
      try {
        const savedPlan = window.localStorage.getItem(PLAN_STORAGE_KEY);
        if (!savedPlan) {
          setFileStatus("Changes save automatically on this device");
          return;
        }
        applyImportedPlan(normalizeImportedPlan(JSON.parse(savedPlan)));
        setFileStatus("Saved plan restored from this device");
      } catch {
        setFileStatus("Automatic restore failed; import a backup or reset the plan", true);
      }
    }

    function renderRows() {
      costList.innerHTML = "";
      for (const year of years()) {
        const row = document.createElement("label");
        row.className = "cost-row" + (number(outgoing[year]) > 0 ? " has-cost" : "");
        row.innerHTML = `<span class="year">${year}</span><span class="cost-input"><span aria-hidden="true">$</span><input type="number" min="0" step="500" aria-label="Money outgoing in ${year}" value="${outgoing[year] ?? 0}"></span>`;
        const input = row.querySelector("input");
        input.addEventListener("input", () => {
          outgoing[year] = input.value;
          row.classList.toggle("has-cost", number(input.value) > 0);
          calculate();
        });
        costList.appendChild(row);
      }
      root.getElementById("yearCount").textContent = `${years().length}-year view`;
    }

    function calculate() {
      const monthly = solve();
      const result = simulate(monthly);
      const total = years().reduce((sum, year) => sum + Math.max(0, number(outgoing[year] || 0)), 0);
      const saved = Math.max(0, number(savings.value));

      root.getElementById("monthly").textContent = currency.format(monthly);
      root.getElementById("totalCosts").textContent = currency.format(total);
      root.getElementById("savedSummary").textContent = currency.format(saved);
      root.getElementById("contributions").textContent = currency.format(result.contributions);
      root.getElementById("growthSummary").textContent = currency.format(result.investmentGrowth);
      root.getElementById("withdrawals").textContent = "−" + currency.format(total);
      root.getElementById("ending").textContent = currency.format(Math.max(0, result.endingBalance));
      root.getElementById("message").textContent = monthly === 0
        ? "Your current savings and assumed growth already cover every planned withdrawal."
        : `Contribute this amount from January ${startYear.value} through December ${endYear.value} to keep each planned withdrawal funded.`;

      const max = Math.max(1, ...result.projection.map((point) => Math.max(0, point.balance)));
      const chart = root.getElementById("chart");
      chart.innerHTML = "";
      chart.style.setProperty("--years", result.projection.length);
      chart.setAttribute("aria-label", result.projection.map(({ year, balance }) => `${year}: ${currency.format(Math.max(0, balance))}`).join("; "));
      for (const point of result.projection) {
        const column = document.createElement("div");
        column.className = "chart-year";
        const height = Math.max(2, Math.max(0, point.balance) / max * 100);
        column.title = `${point.year}: ${currency.format(Math.max(0, point.balance))}`;
        column.innerHTML = `<div class="bar${point.withdrawal > 0 ? " withdrawal" : ""}" style="--height:${height}%"></div><span>${String(point.year).slice(2)}</span>`;
        chart.appendChild(column);
      }
      savePlanSoon();
    }

    function updateYears() {
      const start = Math.min(2059, Math.max(2020, Math.trunc(number(startYear.value)) || 2020));
      startYear.value = start;
      const end = Math.min(2060, Math.max(start, Math.min(start + 19, Math.trunc(number(endYear.value)) || start)));
      endYear.value = end;
      endYear.min = start;
      endYear.max = Math.min(2060, start + 19);
      renderRows();
      calculate();
    }

    [savings, growth].forEach((input) => input.addEventListener("input", calculate));
    startYear.addEventListener("change", updateYears);
    endYear.addEventListener("change", updateYears);
    root.getElementById("exportPlan").addEventListener("click", exportPlan);
    root.getElementById("importPlan").addEventListener("click", () => importFile.click());
    importFile.addEventListener("change", async () => {
      const file = importFile.files && importFile.files[0];
      if (!file) return;
      try {
        await importPlanFile(file);
      } catch (error) {
        setFileStatus(error instanceof Error ? error.message : "The plan could not be imported.", true);
      } finally {
        importFile.value = "";
      }
    });
    root.getElementById("reset").addEventListener("click", () => {
      savings.value = 25000;
      startYear.value = 2026;
      endYear.value = 2033;
      growth.value = 4;
      outgoing = { ...defaults };
      updateYears();
      setFileStatus("Example plan restored");
    });

    restoreSavedPlan();
    storageReady = true;
    updateYears();
  }
}

customElements.define("oink-college-planner", OinkCollegePlanner);

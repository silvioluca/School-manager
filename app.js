// ── Stato ───────────────────────────────────────────────────────────
const state = {
  view: 'dashboard',       // 'dashboard' | 'alunni' | 'classi' | 'voti' | 'report' | 'alunno-detail'
  previousView: 'alunni',  // vista da cui si è aperta la scheda alunno (per il "← Torna")
  // Filtro anno scolastico: parte sempre sull'A.S. corrente (settembre–agosto,
  // stessa regola di DB.currentAnno) invece che su "Tutti gli anni" — resta
  // comunque una select libera, l'utente può sempre cambiarlo manualmente.
  year: DB.currentAnno(),
  istituto: 'all',         // filtro istituto
  klass: 'all',            // filtro classe
  search: '',
  students: [],            // cache documenti
  openId: null,            // alunno mostrato nella Scheda alunno
  openYear: null,          // anno selezionato nella scheda
  noteCtx: null,           // { kind: 'colloquio'|'appuntamento', anno, id } mostrato nella pagina Nota
  alunniSelected: new Set(), // id alunno selezionati per le azioni di gruppo
  classiSelected: new Set(), // chiavi "anno|classe" selezionate per le azioni di gruppo
  votiSelected: new Set(),  // chiavi "sid|anno|materia|gid" selezionate per le azioni di gruppo
  lezioniSelected: new Set(), // chiavi "anno|id" selezionate nell'elenco lezioni
  compitiSelected: new Set(), // chiavi "anno|id" selezionate nella sezione compiti
  besSelected: new Set(),  // id alunno selezionati nell'elenco BES
  eventiSelected: new Set(), // chiavi "tipo|anno|id" selezionate nell'Elenco del Calendario
  vacanzeSelected: new Set(), // id dei periodi di vacanza selezionati
  rubricheSelected: new Set(), // id rubrica selezionati nell'elenco rubriche
  todoSelected: new Set(), // id to-do selezionati nell'elenco
  bmSelected: new Set(),   // id alunno selezionati in Bonus/Malus
  materialeSelected: new Set(), // id materiale selezionati nell'elenco
  adGradesSelected: new Set(), // id voto selezionati nella Scheda alunno (anno aperto)
  reportMateria: 'all',    // filtro materia nella sezione Report
  reportAlunno: 'all',     // filtro alunno nella sezione Report
  filtroDa: '',            // filtro periodo-da (YYYY-MM-DD, '' = nessun limite): Voti, Lezioni, Compiti, Report
  filtroA: '',             // filtro periodo-a
  vfSelectedKey: null,     // chiave (anno, classe, materia, descrizione) della verifica scelta in "Verifiche"; null = modalità nuova verifica
  registroMateria: 'all',  // filtro materia nel Registro voti (Scheda classe)
  registroTipo: 'all',     // filtro tipologia nel Registro voti (Scheda classe)
  votiView: 'prove',       // 'prove' (una sezione per prova) | 'elenco'
  materialeCat: null,      // categoria scelta nell'indice di Materiale (null = tutte)
  registroFocus: null,     // colonna in primo piano nel Registro voti (chiave della prova)
  lezDay: null,            // giorno mostrato nella settimana sul telefono (YYYY-MM-DD)
  progView: 'colonne',     // 'colonne' | 'elenco' (Progettazione)
  lezView: 'settimana',       // 'elenco' | 'settimana' | 'calendario'
  besView: 'schede',       // 'schede' | 'elenco'
  rubricheView: 'schede',  // 'schede' | 'elenco'
  todoView: 'kanban',      // 'kanban' | 'elenco'
  calView: 'settimana',    // 'settimana' | 'mese' | 'agenda' | 'elenco' — vista attiva nella sezione Calendario
  calRefDate: null,        // data di riferimento (YYYY-MM-DD) per Calendario, indipendente da lezRefDate
  calFilters: { colloqui: true, appuntamenti: true, uscite: true }, // tipi visibili in Calendario (mai le lezioni: hanno la propria vista)
  lezRefDate: null,        // data di riferimento (YYYY-MM-DD) per le viste settimana/calendario
  orarioConfigId: null,    // id dell'orario mostrato/modificato nella vista Orario (più orario per anno)
  raggruppa: {             // "Raggruppa" per vista: booleano (solo classe) ovunque
    voti: false, alunni: true, bes: false, compiti: false, eventi: false,
    // eccetto lezioni (prototipo Notion): null oppure 'classe'|'materia'|'giorno'|'ora'
    lezioni: null,
    // Materiale: null oppure 'categoria'|'argomento'
    materiale: null,
  },
  groupPage: {}, // "viewKey|valoreGruppo" -> pagina corrente (0-based) quando raggruppato
  sort: {                  // ordinamento corrente per ciascuna tabella: { key, dir: 1|-1 }
    alunni: { key: 'nome', dir: 1 },
    classi: { key: 'anno', dir: -1 },
    voti: { key: 'data', dir: -1 },
    report: { key: 'alunno', dir: 1 },
    summary: { key: 'materia', dir: 1 },
    lezioni: { key: 'data', dir: -1 },
    compiti: { key: 'scadenza', dir: 1 },
    rubriche: { key: 'nome', dir: 1 },
    todo: { key: 'scadenza', dir: 1 },
  },
};

const charts = {};       // istanze Chart.js per distruzione/ricreazione
const ALL_VIEWS = ['dashboard', 'alunni', 'bes', 'classi', 'voti', 'verifiche', 'rubriche', 'bonusmalus', 'lezioni', 'compiti', 'todo', 'orario', 'calendario', 'vacanze', 'report', 'report-ore', 'report-os', 'materiale', 'alunno-detail', 'classe-detail', 'coordinamento', 'progettazione', 'item-note'];
const VIEW_TITLES = {
  dashboard: 'Oggi', alunni: 'Alunni', classi: 'Classi', voti: 'Voti', lezioni: 'Lezioni', compiti: 'Compiti', orario: 'Orario', report: 'Report',
  'alunno-detail': 'Scheda alunno', 'classe-detail': 'Scheda classe', verifiche: 'Verifiche', rubriche: 'Rubriche', bonusmalus: 'Bonus e malus',
  bes: 'BES', colloqui: 'Colloqui', appuntamenti: 'Appuntamenti', uscite: 'Uscite didattiche', calendario: 'Calendario', vacanze: 'Vacanze', todo: 'To-do', 'item-note': 'Nota', 'report-ore': 'Report',
  'report-os': 'Report', materiale: 'Materiale', coordinamento: 'Coordinamento', progettazione: 'Progettazione',
};
// Tipi di appuntamento istituzionale (collegi/consigli/incontri, anche pomeridiani o online)
const TIPI_APPUNTAMENTO = {
  collegio: 'Collegio docenti', consiglio: 'Consiglio di classe', dipartimento: 'Dipartimento',
  glo: 'GLO', incontro: 'Incontro',
};
// Stati del kanban To-do, nell'ordine in cui compaiono le colonne
const TODO_STATI = [
  { key: 'da_fare', label: 'Da fare' },
  { key: 'in_corso', label: 'In corso' },
  { key: 'fatto', label: 'Fatto' },
];

// ── Profili inclusione (codici ufficiali) ───────────────────────────
// PDP: codici ICD-10 dei DSA (L.170/2010) + altri BES (Dir. 27/12/2012).
// PEI (L.104/92): aree di disabilità (le sigle sono una scorciatoia interna,
// non un codice ministeriale unico — le classificazioni SIDI variano da scuola a scuola).
// Uno studente può avere più tipologie contemporaneamente (comorbidità comuni,
// es. dislessia + discalculia): profiloTipo è quindi un array di codici.
const PROFILI = { ND: 'Neurotipico', PDP: 'PDP', PEI: 'PEI' };
// Tipo di programmazione PEI (O.M. 90/2001): curricolare con obiettivi minimi,
// semplificata o differenziata — rilevante solo se profilo === 'PEI'
const PEI_PROGRAMMAZIONE = {
  A: 'A — Curricolare (obiettivi minimi)',
  B: 'B — Semplificata',
  C: 'C — Differenziata',
};
const PROFILO_TIPI = {
  PEI: [
    { c: 'INT', l: 'Disabilità intellettiva' },
    { c: 'MOT', l: 'Disabilità motoria' },
    { c: 'VIS', l: 'Disabilità visiva' },
    { c: 'UDI', l: 'Disabilità uditiva' },
    { c: 'AUT', l: 'Disturbo dello spettro autistico' },
    { c: 'PLU', l: 'Disabilità plurima' },
    { c: 'ALT', l: 'Altra disabilità certificata (L.104/92)' },
  ],
  // Codici ICD-10 (categorie F e R) rilevanti in ambito scolastico — elenco
  // ampliato, raggruppato per area clinica (il gruppo "g" guida solo la
  // visualizzazione a sezioni nel selettore, non incide sul salvataggio)
  PDP: [
    { c: 'F81.0', l: 'F81.0 — Dislessia evolutiva', g: 'DSA' },
    { c: 'F81.1', l: 'F81.1 — Disortografia', g: 'DSA' },
    { c: 'F81.2', l: 'F81.2 — Discalculia evolutiva', g: 'DSA' },
    { c: 'F81.3', l: 'F81.3 — Disturbo misto delle abilità scolastiche', g: 'DSA' },
    { c: 'F81.8', l: 'F81.8 — Disgrafia / altri disturbi evolutivi', g: 'DSA' },
    { c: 'F81.9', l: 'F81.9 — Disturbo evolutivo delle abilità scolastiche non specificato', g: 'DSA' },
    { c: 'F80.0', l: "F80.0 — Disturbo specifico dell'articolazione della parola", g: 'Linguaggio e coordinazione motoria' },
    { c: 'F80.1', l: 'F80.1 — Disturbo del linguaggio espressivo', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F80.2', l: 'F80.2 — Disturbo del linguaggio ricettivo-espressivo', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F80.3', l: 'F80.3 — Afasia acquisita con epilessia (Landau-Kleffner)', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F80.8', l: 'F80.8 — Altri disturbi dello sviluppo del linguaggio e della parola', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F80.9', l: 'F80.9 — Disturbo dello sviluppo del linguaggio e della parola non specificato', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F82',   l: 'F82 — Disprassia / disturbo evolutivo della coordinazione (DCD)', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F83',   l: 'F83 — Disturbi evolutivi specifici misti', g: 'Linguaggio e coordinazione motoria' },
    { c: 'F84.0', l: 'F84.0 — Autismo infantile', g: 'Spettro autistico' },
    { c: 'F84.1', l: 'F84.1 — Autismo atipico', g: 'Spettro autistico' },
    { c: 'F84.2', l: 'F84.2 — Sindrome di Rett', g: 'Spettro autistico' },
    { c: 'F84.3', l: "F84.3 — Altro disturbo disintegrativo dell'infanzia", g: 'Spettro autistico' },
    { c: 'F84.4', l: 'F84.4 — Disturbo iperattivo con ritardo mentale e stereotipie', g: 'Spettro autistico' },
    { c: 'F84.5', l: 'F84.5 — Sindrome di Asperger', g: 'Spettro autistico' },
    { c: 'F84.8', l: 'F84.8 — Altri disturbi pervasivi dello sviluppo', g: 'Spettro autistico' },
    { c: 'F84.9', l: 'F84.9 — Disturbo pervasivo dello sviluppo non specificato', g: 'Spettro autistico' },
    { c: 'F90.0', l: 'F90.0 — ADHD (tipo combinato o inattentivo)', g: 'ADHD, condotta ed emozionali' },
    { c: 'F90.1', l: 'F90.1 — Disturbo ipercinetico della condotta', g: 'ADHD, condotta ed emozionali' },
    { c: 'F90.8', l: 'F90.8 — Altri disturbi ipercinetici', g: 'ADHD, condotta ed emozionali' },
    { c: 'F90.9', l: 'F90.9 — Disturbo ipercinetico non specificato', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.0', l: 'F91.0 — Disturbo della condotta limitato al contesto familiare', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.1', l: 'F91.1 — Disturbo della condotta con ridotta socializzazione', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.2', l: 'F91.2 — Disturbo della condotta con socializzazione normale', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.3', l: 'F91.3 — Disturbo oppositivo provocatorio (DOP)', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.8', l: 'F91.8 — Altri disturbi della condotta', g: 'ADHD, condotta ed emozionali' },
    { c: 'F91.9', l: 'F91.9 — Disturbo della condotta non specificato', g: 'ADHD, condotta ed emozionali' },
    { c: 'F92.0', l: 'F92.0 — Disturbo misto della condotta e della sfera emozionale', g: 'ADHD, condotta ed emozionali' },
    { c: 'F93.0', l: "F93.0 — Disturbo d'ansia da separazione dell'infanzia", g: 'ADHD, condotta ed emozionali' },
    { c: 'F93.1', l: "F93.1 — Disturbo d'ansia fobica dell'infanzia", g: 'ADHD, condotta ed emozionali' },
    { c: 'F93.2', l: "F93.2 — Disturbo di ansia sociale dell'infanzia", g: 'ADHD, condotta ed emozionali' },
    { c: 'F93.3', l: 'F93.3 — Disturbo da rivalità tra fratelli', g: 'ADHD, condotta ed emozionali' },
    { c: 'F94.0', l: 'F94.0 — Mutismo selettivo', g: 'ADHD, condotta ed emozionali' },
    { c: 'F94.1', l: "F94.1 — Disturbo reattivo dell'attaccamento dell'infanzia", g: 'ADHD, condotta ed emozionali' },
    { c: 'F94.2', l: "F94.2 — Disturbo disinibito dell'attaccamento dell'infanzia", g: 'ADHD, condotta ed emozionali' },
    { c: 'F98.4', l: 'F98.4 — Disturbo da movimenti stereotipati', g: 'ADHD, condotta ed emozionali' },
    { c: 'F98.5', l: 'F98.5 — Balbuzie', g: 'ADHD, condotta ed emozionali' },
    { c: 'F98.8', l: 'F98.8 — Altri disturbi comportamentali/emozionali con esordio nell\'infanzia', g: 'ADHD, condotta ed emozionali' },
    { c: 'F70.0', l: 'F70.0 — Disabilità intellettiva lieve (compromissione minima)', g: 'Disabilità intellettiva' },
    { c: 'F70.1', l: 'F70.1 — Disabilità intellettiva lieve (compromissione significativa)', g: 'Disabilità intellettiva' },
    { c: 'F71.0', l: 'F71.0 — Disabilità intellettiva moderata', g: 'Disabilità intellettiva' },
    { c: 'F72.0', l: 'F72.0 — Disabilità intellettiva grave', g: 'Disabilità intellettiva' },
    { c: 'F73.0', l: 'F73.0 — Disabilità intellettiva profonda', g: 'Disabilità intellettiva' },
    { c: 'F78',   l: 'F78 — Altra disabilità intellettiva', g: 'Disabilità intellettiva' },
    { c: 'F79',   l: 'F79 — Disabilità intellettiva non specificata', g: 'Disabilità intellettiva' },
    { c: 'F32.0', l: 'F32.0 — Episodio depressivo lieve', g: "Umore e d'ansia" },
    { c: 'F32.1', l: 'F32.1 — Episodio depressivo moderato', g: "Umore e d'ansia" },
    { c: 'F40.0', l: 'F40.0 — Agorafobia', g: "Umore e d'ansia" },
    { c: 'F40.1', l: 'F40.1 — Fobia sociale', g: "Umore e d'ansia" },
    { c: 'F41.0', l: 'F41.0 — Disturbo da panico', g: "Umore e d'ansia" },
    { c: 'F41.1', l: "F41.1 — Disturbo d'ansia generalizzato", g: "Umore e d'ansia" },
    { c: 'F42.0', l: 'F42.0 — Disturbo ossessivo-compulsivo', g: "Umore e d'ansia" },
    { c: 'F43.1', l: 'F43.1 — Disturbo da stress post-traumatico (PTSD)', g: "Umore e d'ansia" },
    { c: 'R48.0', l: 'R48.0 — Dislessia ed alessia (sintomo)', g: 'Disfunzioni simboliche e cognitive' },
    { c: 'R48.1', l: 'R48.1 — Agnosia', g: 'Disfunzioni simboliche e cognitive' },
    { c: 'R48.2', l: 'R48.2 — Aprassia / disprassia (sintomatologia)', g: 'Disfunzioni simboliche e cognitive' },
    { c: 'R48.8', l: 'R48.8 — Altre disfunzioni simboliche (agrafia, acalculia)', g: 'Disfunzioni simboliche e cognitive' },
    { c: 'R41.8', l: 'R41.8 — Deficit attentivi/di memoria (sintomo)', g: 'Disfunzioni simboliche e cognitive' },
    { c: 'R47.0', l: 'R47.0 — Disfasia ed afasia', g: 'Parola e linguaggio' },
    { c: 'R47.1', l: 'R47.1 — Disartria ed anartria', g: 'Parola e linguaggio' },
    { c: 'R47.8', l: 'R47.8 — Altri disturbi della parola e del linguaggio', g: 'Parola e linguaggio' },
    { c: 'R27.0', l: 'R27.0 — Atassia non specificata', g: 'Coordinazione motoria e sviluppo' },
    { c: 'R27.8', l: 'R27.8 — Altri disturbi della coordinazione motoria', g: 'Coordinazione motoria e sviluppo' },
    { c: 'R62.0', l: 'R62.0 — Ritardo psicomotorio generico', g: 'Coordinazione motoria e sviluppo' },
    { c: 'R62.8', l: 'R62.8 — Altro ritardo dello sviluppo fisiologico', g: 'Coordinazione motoria e sviluppo' },
    { c: 'FIL',   l: 'FIL — Funzionamento Intellettivo Limite', g: 'Altro (non ICD-10)' },
    { c: 'BES',   l: 'BES — Svantaggio socio-economico/linguistico/culturale', g: 'Altro (non ICD-10)' },
    { c: 'BES-salute',   l: 'BES — Gravi condizioni di salute / patologia cronica ' }
  ],
};
// I dati salvati prima di questa modifica avevano profiloTipo come stringa singola:
// normalizzalo sempre ad array per restare compatibile con quelli vecchi.
function toTipiArray(v) { return Array.isArray(v) ? v : (v ? [v] : []); }
// Etichetta breve per badge: "PEI · AUT, VIS", "PDP · F81.0", '' se normodotazione
function profiloBadge(s) {
  if (!s.profilo || s.profilo === 'ND') return '';
  const tipi = toTipiArray(s.profiloTipo);
  return tipi.length ? `${s.profilo} · ${tipi.join(', ')}` : s.profilo;
}

// ── Selettore multiplo "a tendina" (select-like con checkbox interne) ────
// Usato per le Tipologie PDP/PEI (comorbidità: più selezioni contemporanee)
// sia nella modale Alunno che nella modale BES — l'elenco PDP è ora lungo
// (ICD-10 ampliato), quindi una lista di checkbox sempre visibile non è più
// praticabile: qui resta collassata, con un riepilogo nel bottone-tendina.
function msDropdownSummary(selected) {
  if (!selected.length) return 'Nessuna';
  return selected.length <= 2 ? selected.join(', ') : `${selected.length} selezionate`;
}
function msDropdownHtml(id, options, selected) {
  const selSet = new Set(selected);
  let lastGroup;
  const itemsHtml = options.map(t => {
    const groupHtml = t.g && t.g !== lastGroup ? (lastGroup = t.g, `<div class="ms-group-label">${escHtml(t.g)}</div>`) : '';
    return `${groupHtml}<label class="mc-chk"><input type="checkbox" value="${escHtml(t.c)}" ${selSet.has(t.c) ? 'checked' : ''}/><span>${escHtml(t.l)}</span></label>`;
  }).join('');
  return `
    <div class="ms-dropdown" id="${id}">
      <button type="button" class="vf-input ms-dropdown-toggle">
        <span class="ms-dropdown-summary">${escHtml(msDropdownSummary(selected))}</span>
        <svg class="chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="ms-dropdown-panel"><div class="mc-list">${itemsHtml || '<p class="stat-sub" style="padding:6px 8px">Nessuna opzione.</p>'}</div></div>
    </div>`;
}
function msDropdownSelected(id) {
  return [...document.querySelectorAll(`#${CSS.escape(id)} input[type=checkbox]:checked`)].map(i => i.value);
}
function wireMsDropdown(id, onChange) {
  const root = document.getElementById(id);
  if (!root) return;
  root.querySelector('.ms-dropdown-toggle').addEventListener('click', e => {
    e.stopPropagation();
    document.querySelectorAll('.ms-dropdown.open').forEach(d => { if (d !== root) d.classList.remove('open'); });
    root.classList.toggle('open');
  });
  root.querySelectorAll('input[type=checkbox]').forEach(cb => cb.addEventListener('change', () => {
    const selected = msDropdownSelected(id);
    root.querySelector('.ms-dropdown-summary').textContent = msDropdownSummary(selected);
    onChange?.(selected);
  }));
}
// Un solo listener globale (non uno per tendina aperta): chiude qualunque
// ms-dropdown aperta quando si clicca fuori
document.addEventListener('click', e => {
  if (!e.target.closest('.ms-dropdown')) document.querySelectorAll('.ms-dropdown.open').forEach(d => d.classList.remove('open'));
});

// ── Pulsante "copia" in basso a destra di un campo (solo icona) ──────
const COPY_ICON_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
const COPY_CHECK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
// Wira tutti i ".vf-copy-btn" dentro root (va richiamata ogni volta che il
// markup che li contiene viene rigenerato, es. riapertura di un modale)
function wireCopyButtons(root) {
  root.querySelectorAll('.vf-copy-btn').forEach(btn => btn.addEventListener('click', async () => {
    const target = document.getElementById(btn.dataset.copyTarget);
    if (!target) return;
    try {
      await navigator.clipboard.writeText(target.value);
      btn.innerHTML = COPY_CHECK_SVG;
      setTimeout(() => { btn.innerHTML = COPY_ICON_SVG; }, 1200);
    } catch {}
  }));
}

// ── Indirizzi di studio ministeriali (riordino 2010) ─────────────────
// Selezionabili a tendina nella scheda classe; l'istituto (nome scuola) resta
// invece testo libero, perché non standardizzabile.
const INDIRIZZI_MINISTERIALI = {
  'Licei': [
    'Liceo Classico', 'Liceo Scientifico', 'Liceo Scientifico opzione Scienze Applicate',
    'Liceo Scientifico sezione ad indirizzo sportivo', 'Liceo Linguistico',
    'Liceo delle Scienze Umane', 'Liceo delle Scienze Umane opzione Economico-Sociale',
    'Liceo Artistico', 'Liceo Musicale e Coreutico',
  ],
  'Istituti Tecnici — Economico': ['Amministrazione, Finanza e Marketing', 'Turismo'],
  'Istituti Tecnici — Tecnologico': [
    'Meccanica, Meccatronica ed Energia', 'Trasporti e Logistica', 'Elettronica ed Elettrotecnica',
    'Informatica e Telecomunicazioni', 'Grafica e Comunicazione', 'Chimica, Materiali e Biotecnologie',
    'Sistema Moda', 'Agraria, Agroalimentare e Agroindustria', 'Costruzioni, Ambiente e Territorio',
  ],
  'Istituti Professionali — Servizi': [
    "Servizi per l'Agricoltura e lo Sviluppo Rurale", 'Servizi Socio-Sanitari',
    'Enogastronomia e Ospitalità Alberghiera', 'Servizi Commerciali',
  ],
  'Istituti Professionali — Industria e Artigianato': [
    'Produzioni Industriali e Artigianali', 'Manutenzione e Assistenza Tecnica',
  ],
};

// ── Tema ────────────────────────────────────────────────────────────
let savedTheme = 'light';
try { savedTheme = localStorage.getItem('sm-theme') || 'light'; } catch {}
document.documentElement.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : 'light');

// Il pulsante dice a quale tema si passa
function syncThemeLabel() {
  document.querySelector('#theme-toggle .sb-act-t').textContent =
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'Tema chiaro' : 'Tema scuro';
}
syncThemeLabel();
document.getElementById('theme-toggle').addEventListener('click', () => {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  document.documentElement.setAttribute('data-theme', isLight ? 'dark' : 'light');
  localStorage.setItem('sm-theme', isLight ? 'dark' : 'light');
  syncThemeLabel();
  if (state.view === 'alunno-detail') { renderStudentChart(); renderStudentExtraCharts(); }
  if (state.view === 'classe-detail') {
    const t = classeDetailTarget();
    if (t.mode !== 'ambiguous') renderClasseCharts(t);
  }
  if (state.view === 'dashboard') renderDashboard();
  if (state.view === 'verifiche' && state.vfSelectedKey && verificaAnalisiGroup) renderVerificaAnalisi(verificaAnalisiGroup);
});

// ── Sidebar / navigazione ───────────────────────────────────────────
// Su telefono e tablet la barra laterale è a scomparsa; su desktop è fissa
// (lo decide il CSS): qui si tiene allineato solo aria-expanded del menu
const sidebarObserver = new MutationObserver(() => {
  document.getElementById('hamburger').setAttribute('aria-expanded', document.body.classList.contains('sidebar-open'));
});
sidebarObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
document.getElementById('hamburger').addEventListener('click', () => {
  document.body.classList.toggle('sidebar-open');
});
document.getElementById('sidebar-backdrop').addEventListener('click', () => {
  document.body.classList.remove('sidebar-open');
});
// "+ Nuovo evento" (intestazione di pagina e barra in alto su telefono)
document.getElementById('btn-new-event').addEventListener('click', () => openNuovoEventoGenerale());
// Telefono: apre/chiude la riga dei filtri
document.getElementById('filters-toggle').addEventListener('click', () => {
  const bar = document.getElementById('filters-bar');
  const open = bar.classList.toggle('filters-open');
  document.getElementById('filters-toggle').setAttribute('aria-expanded', open);
});
document.getElementById('btn-new-event-m').addEventListener('click', () => openNuovoEventoGenerale());

function setView(v) {
  state.view = v;
  document.querySelectorAll('[data-view]').forEach(b =>
    b.classList.toggle('active', b.dataset.view === v || (b.dataset.also || '').split(' ').includes(v)));
  // Espande automaticamente il gruppo sidebar che contiene la view appena
  // attivata (anche da navigazione programmatica, es. "torna a Classi"),
  // senza richiudere gli altri gruppi eventualmente aperti dall'utente.
  // Non tocca la preferenza salvata: al prossimo avvio torna com'era.
  const activeGroup = document.querySelector('#sidebar .subject-btn.active')?.closest('.sb-group');
  if (activeGroup) setGroupFolded(activeGroup, false);
  // su tablet/mobile la sidebar è in overlay: chiudila dopo la scelta
  if (window.innerWidth <= 1024) document.body.classList.remove('sidebar-open');
  renderView();
}
document.querySelectorAll('[data-view]').forEach(btn =>
  btn.addEventListener('click', () => {
    // Click diretto sul menu (non un "vai a"/submenu programmatico): riparte
    // da una vista pulita invece di restare filtrata su quanto si stava
    // guardando prima (es. una classe specifica).
    if (btn.dataset.view === 'alunni' || btn.dataset.view === 'classi') {
      state.klass = 'all';
      buildFilterBar();
    }
    setView(btn.dataset.view);
  }));

// ── Vai a ───────────────────────────────────────────────────────────
// Un campo per raggiungere qualsiasi pagina, classe o alunno (Ctrl+K). Il
// fuoco resta sempre nel campo: frecce per scegliere, Invio per aprire.
const GOTO_EXTRA = [['vacanze', 'Vacanze'], ['report-ore', 'Report, ore svolte'], ['report-os', 'Report, orali e scritti']];
let gotoItems = [], gotoShown = [], gotoSel = 0, gotoPrevFocus = null;
const gotoNorm = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function gotoBuild() {
  const pagine = [...document.querySelectorAll('#sidebar [data-view]')]
    .map(b => [b.dataset.view, b.querySelector('.sb-label-text').textContent.trim()]).concat(GOTO_EXTRA)
    .map(([v, nome]) => ({ nome, tipo: 'Pagina', vai: () => setView(v) }));
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const classi = allClasses(state.students, anno, 'all').map(c => ({
    nome: c, tipo: `Classe, ${anno}`, classe: c,
    vai: () => { state.year = anno; state.istituto = 'all'; state.klass = c; buildFilterBar(); setView('classe-detail'); },
  }));
  const alunni = [...state.students].sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`))
    .map(st => ({ nome: `${st.cognome} ${st.nome}`, tipo: ['Alunno', classeOf(st, anno)].filter(Boolean).join(', '), vai: () => openStudent(st.id) }));
  return [...pagine, ...classi, ...alunni].map(it => ({ ...it, testo: gotoNorm(it.nome) }));
}
function gotoRender() {
  const words = gotoNorm(document.getElementById('goto-input').value).split(/\s+/).filter(Boolean);
  // Prima chi comincia con quello che si è scritto
  const punti = it => words.length && it.testo.startsWith(words[0]) ? 0 : 1;
  gotoShown = gotoItems.filter(it => words.every(w => it.testo.includes(w))).sort((a, b) => punti(a) - punti(b)).slice(0, 10);
  gotoSel = Math.min(gotoSel, Math.max(0, gotoShown.length - 1));
  const list = document.getElementById('goto-list');
  list.innerHTML = gotoShown.map((it, i) => `
    <li class="goto-item" id="goto-opt-${i}" role="option" aria-selected="${i === gotoSel}" data-i="${i}">
      <span class="goto-name">${it.classe ? classeChipHtml(it.nome) : escHtml(it.nome)}</span><span class="goto-kind">${escHtml(it.tipo)}</span>
    </li>`).join('') || '<li class="goto-empty">Nessuna pagina, classe o alunno con questo nome.</li>';
  const inp = document.getElementById('goto-input');
  if (gotoShown.length) inp.setAttribute('aria-activedescendant', `goto-opt-${gotoSel}`);
  else inp.removeAttribute('aria-activedescendant');
  list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
}
function openGoto() {
  if (document.querySelector('.dlg-overlay, .modal-overlay:not(.hidden)')) return;
  gotoPrevFocus = document.activeElement;
  gotoItems = gotoBuild();
  gotoSel = 0;
  document.body.classList.remove('sidebar-open');
  const inp = document.getElementById('goto-input');
  inp.value = '';
  document.getElementById('goto-overlay').classList.remove('hidden');
  gotoRender();
  inp.focus();
}
function closeGoto(restore = true) {
  document.getElementById('goto-overlay').classList.add('hidden');
  if (restore && gotoPrevFocus && document.contains(gotoPrevFocus)) gotoPrevFocus.focus({ preventScroll: true });
}
function gotoPick(i) {
  const it = gotoShown[i];
  if (!it) return;
  closeGoto(false);
  it.vai();
}
document.getElementById('btn-goto').addEventListener('click', openGoto);
document.getElementById('goto-input').addEventListener('input', () => { gotoSel = 0; gotoRender(); });
document.getElementById('goto-input').addEventListener('keydown', e => {
  const n = gotoShown.length;
  if (e.key === 'ArrowDown' && n) { e.preventDefault(); gotoSel = (gotoSel + 1) % n; gotoRender(); }
  else if (e.key === 'ArrowUp' && n) { e.preventDefault(); gotoSel = (gotoSel - 1 + n) % n; gotoRender(); }
  else if (e.key === 'Enter') { e.preventDefault(); gotoPick(gotoSel); }
  else if (e.key === 'Tab') e.preventDefault();
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeGoto(); }
});
// mousedown e non click: così il campo non perde il fuoco prima della scelta
document.getElementById('goto-list').addEventListener('mousedown', e => {
  e.preventDefault();
  const li = e.target.closest('[data-i]');
  if (li) gotoPick(+li.dataset.i);
});
document.getElementById('goto-overlay').addEventListener('mousedown', e => {
  if (e.target.id === 'goto-overlay') { e.preventDefault(); closeGoto(); }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (document.getElementById('goto-overlay').classList.contains('hidden')) openGoto(); else closeGoto();
  }
});

// ── Navbar richiudibile ─────────────────────────────────────────────
// La freccia accanto a "Scuola Manager" chiude e riapre il menu (solo desktop,
// lo decide il CSS con .nav-mini su <html>, applicata già in <head>). Da chiuso
// resta solo la testata con il nome, nello stesso punto: niente icone. Ogni
// gruppo, poi, si apre e chiude da solo. Le due scelte restano nel browser.
const NAV_MINI_KEY = 'sm-nav-mini';
const NAV_FOLDED_KEY = 'sm-nav-folded';
function navSave(key, value) { try { localStorage.setItem(key, value); } catch {} }

function setNavMini(mini) {
  document.documentElement.classList.toggle('nav-mini', mini);
  const btn = document.getElementById('sb-toggle');
  btn.setAttribute('aria-expanded', String(!mini));
  btn.setAttribute('aria-label', mini ? 'Apri il menu' : 'Chiudi il menu');
  btn.title = btn.getAttribute('aria-label');
}
setNavMini(document.documentElement.classList.contains('nav-mini'));
document.getElementById('sb-toggle').addEventListener('click', () => {
  const mini = !document.documentElement.classList.contains('nav-mini');
  setNavMini(mini);
  navSave(NAV_MINI_KEY, mini ? '1' : '0');
  renderWeekNowLine(); // la griglia della settimana cambia larghezza
});

let navFolded;
try { navFolded = new Set(JSON.parse(localStorage.getItem(NAV_FOLDED_KEY)) || []); } catch { navFolded = new Set(); }
function setGroupFolded(group, folded) {
  group.classList.toggle('is-folded', folded);
  group.querySelector('.sb-group-label').setAttribute('aria-expanded', String(!folded));
}
document.querySelectorAll('#sidebar .sb-group').forEach(group => {
  const id = group.dataset.group;
  setGroupFolded(group, navFolded.has(id));
  group.querySelector('.sb-group-label').addEventListener('click', () => {
    const folded = !group.classList.contains('is-folded');
    setGroupFolded(group, folded);
    if (folded) navFolded.add(id); else navFolded.delete(id);
    navSave(NAV_FOLDED_KEY, JSON.stringify([...navFolded]));
  });
});

// ── Helper voti / colori ────────────────────────────────────────────
function avg(nums) {
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}
function gradeClass(v) { return v == null ? '' : v >= 6 ? 'g-good' : v >= 5 ? 'g-mid' : 'g-bad'; }
function fmt(v) { return v == null ? '–' : v.toFixed(2).replace('.', ','); }
// Righe cliccabili non-<button> (role="button" + tabindex): Invio e Spazio le
// attivano come un clic, così si usano anche da tastiera
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[role="button"][tabindex]')) {
    e.preventDefault();
    e.target.click();
  }
});

// Le date sono sempre salvate/ordinate in ISO (YYYY-MM-DD): questa è solo la
// resa a video in dd/mm/yyyy, non tocca il formato interno né i confronti.
function fmtData(iso) {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : (iso || '');
}
function escHtml(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

// Avviso temporaneo in basso a destra con "Annulla": per le azioni immediate
// senza conferma (es. eliminazione in Bonus/Malus), un clic sbagliato si
// recupera nei secondi successivi. Un nuovo avviso sostituisce il precedente.
let undoToastTimer = null;
// ── Dialoghi modali (sostituiscono alert/confirm del browser) ─────────
// Nessun avviso nativo: ogni messaggio è una modale dell'app, in coda (una
// alla volta), con il fuoco intrappolato dentro e Esc che chiude solo il
// dialogo, non la modale di modulo che eventualmente sta sotto.
const Dialog = (() => {
  let queue = Promise.resolve();
  let seq = 0;
  function open({ kind = 'info', title, message = '', detail = '', actions, cancelValue }) {
    return new Promise(resolve => {
      const id = ++seq;
      const prevFocus = document.activeElement;
      const overlay = document.createElement('div');
      overlay.className = 'dlg-overlay';
      overlay.innerHTML = `
        <div class="dlg" role="${kind === 'info' || kind === 'success' ? 'dialog' : 'alertdialog'}" aria-modal="true"
             aria-labelledby="dlg-title-${id}" ${message ? `aria-describedby="dlg-msg-${id}"` : ''} data-kind="${kind}">
          <h2 class="dlg-title" id="dlg-title-${id}">${escHtml(title)}</h2>
          ${message ? `<p class="dlg-msg" id="dlg-msg-${id}">${escHtml(message)}</p>` : ''}
          ${detail ? `<p class="dlg-detail">Dettaglio tecnico: ${escHtml(detail)}</p>` : ''}
          <div class="dlg-actions">${actions.map((a, i) =>
            `<button type="button" class="${a.danger ? 'btn-danger' : a.primary ? 'btn-primary' : 'btn-ghost'}" data-i="${i}">${escHtml(a.label)}</button>`).join('')}</div>
        </div>`;
      document.body.appendChild(overlay);
      const buttons = [...overlay.querySelectorAll('.dlg-actions button')];
      const close = value => {
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        if (prevFocus && document.contains(prevFocus)) prevFocus.focus({ preventScroll: true });
        resolve(value);
      };
      const onKey = e => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(cancelValue); }
        else if (e.key === 'Tab') {
          e.preventDefault();
          const i = buttons.indexOf(document.activeElement);
          buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
        } else if (e.key === 'Enter' && !buttons.includes(document.activeElement)) {
          e.preventDefault(); e.stopImmediatePropagation();
        }
      };
      document.addEventListener('keydown', onKey, true);
      buttons.forEach((b, i) => b.addEventListener('click', () => close(actions[i].value)));
      overlay.addEventListener('mousedown', e => { if (e.target === overlay && cancelValue !== undefined) close(cancelValue); });
      // Fuoco iniziale: sul pulsante sicuro quando l'azione è distruttiva
      const focusIdx = Math.max(0, actions.findIndex(a => a.autofocus));
      requestAnimationFrame(() => buttons[focusIdx]?.focus());
    });
  }
  function enqueue(opts) {
    const p = queue.then(() => open(opts));
    queue = p.catch(() => {});
    return p;
  }
  return { enqueue };
})();

// "Errore durante il salvataggio: <dettaglio>" → titolo "Salvataggio non
// riuscito", corpo = dettaglio + come rimediare
const DLG_ERROR_TITLES = {
  salvataggio: 'Salvataggio non riuscito', eliminazione: 'Eliminazione non riuscita',
  ripristino: 'Ripristino non riuscito', rimozione: 'Rimozione non riuscita',
  promozione: 'Promozione non riuscita', importazione: 'Importazione non riuscita',
  'caricamento dati': 'Caricamento dei dati non riuscito', aggiornamento: 'Aggiornamento non riuscito',
};
// Messaggi di Firebase (in inglese, tecnici) → cosa è successo e cosa fare
function spiegaErrore(raw) {
  const m = String(raw || '').trim();
  const casi = [
    [/permission|insufficient permissions|unauthenticated/i, 'Il tuo account non ha il permesso di modificare questi dati. Controlla di essere entrato con l\'account autorizzato, poi ricarica la pagina.'],
    [/offline|unavailable|network|failed to fetch|could not reach/i, 'Il servizio non è raggiungibile in questo momento. Controlla la connessione a internet e riprova.'],
    [/deadline|timed? ?out|timeout/i, 'Il server ha impiegato troppo a rispondere. Riprova tra qualche secondo.'],
    [/not[- ]found|no document/i, 'Il dato non esiste più: forse è stato eliminato da un altro dispositivo. Ricarica la pagina.'],
    [/quota|resource[- ]exhausted/i, 'È stato superato il limite di operazioni del servizio per ora. Riprova più tardi.'],
    [/too large|exceeds|1 ?MB|maximum size/i, 'I dati da salvare sono troppo grandi per un solo documento. Prova a dividere il lavoro o esporta un backup.'],
  ];
  const hit = casi.find(([re]) => re.test(m));
  if (hit) return { text: hit[1], raw: m };
  // Messaggi già in italiano (es. conflitto fra dispositivi): così come sono
  if (/[àèéìòù]|\b(il|la|di|che|non|sono)\b/i.test(m)) return { text: m, raw: '' };
  return { text: 'Riprova. Se si ripete, ricarica la pagina.', raw: m };
}
function uiAlert(message, opts = {}) {
  opts = { ...opts };
  const text = String(message ?? '').trim();
  let kind = opts.kind || 'info', title = opts.title, body = opts.message;
  const err = /^Errore (?:durante (?:il |la |lo |l')|nel |nell'|di |nella )?([^:]+):\s*([\s\S]*)$/.exec(text);
  const file = /^File non valido:\s*([\s\S]*)$/.exec(text);
  if (!title && err) {
    kind = 'error';
    title = DLG_ERROR_TITLES[err[1].trim().toLowerCase()] || 'Operazione non riuscita';
    const spiegato = spiegaErrore(err[2]);
    body = spiegato.text;
    if (spiegato.raw) opts = { ...opts, detail: spiegato.raw };
  } else if (!title && file) {
    kind = 'error'; title = 'File non valido';
    body = `${file[1]}\n\nControlla che sia il file giusto e nel formato previsto, poi riprova.`;
  } else if (!title) {
    if (/errore|non riuscit|non valid/i.test(text)) kind = 'error';
    // Messaggio breve: diventa il titolo (senza punto finale); lungo: la
    // prima frase fa da titolo, il resto da corpo
    const parts = text.split(/(?<=[.!?])\s+(?=\S)/);
    if (text.length <= 90 && !/\n/.test(text)) { title = text.replace(/\.$/, ''); body = ''; }
    else if (parts.length > 1 && parts[0].length <= 90 && !/\n/.test(parts[0])) { title = parts[0].replace(/\.$/, ''); body = parts.slice(1).join(' '); }
    else { title = kind === 'error' ? 'Qualcosa non è andato a buon fine' : 'Da sapere'; body = text; }
  }
  return Dialog.enqueue({ kind, title, message: body || '', detail: opts.detail || '', cancelValue: undefined,
    actions: [{ label: opts.okLabel || 'Ho capito', value: undefined, primary: true, autofocus: true }] });
}
// La domanda ("Eliminare la classe 3A?") fa da titolo, le altre frasi da
// corpo; le eliminazioni hanno il pulsante rosso e il fuoco su "Annulla"
function uiConfirm(message, opts = {}) {
  const text = String(message ?? '').trim();
  let title = opts.title, body = opts.message;
  if (!title) {
    const parts = text.split(/(?<=[.!?])\s+(?=\S)/);
    const qi = parts.findIndex(p => /\?$/.test(p));
    if (qi >= 0) { title = parts[qi]; body = parts.filter((_, i) => i !== qi).join(' '); }
    else { title = 'Confermi?'; body = text; }
  }
  const verb = (title.match(/^(\w+)/) || [])[1] || '';
  const LABELS = { Eliminare: 'Elimina', Rimuovere: 'Rimuovi', Importare: 'Importa', Ripristinare: 'Ripristina', Salvare: 'Salva comunque', Eliminarle: 'Elimina' };
  const danger = opts.danger ?? /^(Eliminare|Rimuovere|Eliminarle)/.test(title);
  const okLabel = opts.okLabel || LABELS[verb] || 'Conferma';
  return Dialog.enqueue({ kind: danger ? 'danger' : 'confirm', title, message: body || '', cancelValue: false,
    actions: [
      { label: opts.cancelLabel || 'Annulla', value: false, autofocus: danger },
      { label: okLabel, value: true, primary: !danger, danger, autofocus: !danger },
    ] });
}
// Scelta fra più uscite (es. importazione backup: sostituisci / unisci)
function uiChoice({ title, message = '', choices, cancelLabel = 'Annulla' }) {
  return Dialog.enqueue({ kind: 'confirm', title, message, cancelValue: null,
    actions: [{ label: cancelLabel, value: null }, ...choices.map((c, i) => ({ ...c, autofocus: i === choices.length - 1 }))] });
}

function showUndoToast(msg, onUndo, ms = 6000) {
  let el = document.getElementById('undo-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'undo-toast';
    el.className = 'undo-toast hidden';
    document.body.appendChild(el);
  }
  el.innerHTML = `<span>${escHtml(msg)}</span>${onUndo ? '<button type="button" class="btn-link">Annulla</button>' : ''}`;
  el.classList.remove('hidden');
  clearTimeout(undoToastTimer);
  const hide = () => el.classList.add('hidden');
  undoToastTimer = setTimeout(hide, ms);
  if (!onUndo) return; // solo avviso, niente "Annulla"
  el.querySelector('button').addEventListener('click', async () => {
    clearTimeout(undoToastTimer);
    hide();
    try { await onUndo(); } catch (err) { uiAlert('Errore durante il ripristino: ' + err.message); }
  });
}

// Collega un salvataggio asincrono a un pulsante ignorando i clic ripetuti
// finché il precedente non è finito: senza, un doppio clic durante l'attesa
// di Firestore crea due record (due alunni, due lezioni, due voti…)
function onSave(id, fn) {
  const btn = document.getElementById(id);
  let busy = false;
  btn.addEventListener('click', async e => {
    if (busy) return;
    busy = true;
    btn.disabled = true;
    try { await fn(e); } finally { busy = false; btn.disabled = false; }
  });
}

// Scarica un contenuto testuale/binario come file, senza lasciare l'oggetto Blob in memoria
function downloadBlob(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}
function initials(s) { return `${(s.nome[0] || '')}${(s.cognome[0] || '')}`.toUpperCase() || '?'; }

// ── Ordinamento tabelle (generico, riusato da tutte le tabelle del sito) ──
// `getters` mappa ogni chiave di colonna alla funzione che estrae il valore
// grezzo (non la stringa già formattata) da una riga, per ordinare numeri
// come numeri e non alfabeticamente. I valori nulli finiscono sempre in
// fondo, indipendentemente dalla direzione.
function sortRows(table, rows, getters) {
  const s = state.sort[table];
  const get = s && getters[s.key];
  if (!get) return rows;
  return [...rows].sort((a, b) => {
    let va = get(a), vb = get(b);
    if (va == null && vb == null) return 0;
    if (va == null) return 1;
    if (vb == null) return -1;
    if (typeof va === 'string') va = va.toLowerCase();
    if (typeof vb === 'string') vb = vb.toLowerCase();
    if (va < vb) return -1 * s.dir;
    if (va > vb) return 1 * s.dir;
    return 0;
  });
}
// Freccina da appendere all'etichetta della colonna attualmente ordinata
function sortIcon(table, key) {
  const s = state.sort[table];
  if (!s || s.key !== key) return '';
  // Chevron dello stesso set di icone (non ▲▼): su = crescente, giù = decrescente
  return `<svg class="sort-arrow" aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="${s.dir === 1 ? '6 15 12 9 18 15' : '6 9 12 15 18 9'}"/></svg>`;
}
// Collega il click sulle intestazioni ordinabili (th[data-sort]) di una
// tabella appena renderizzata: stesso tasto → inverte direzione, tasto
// diverso → nuova colonna, direzione ascendente.
function wireSort(wrap, table, renderFn) {
  wrap.querySelectorAll('th[data-sort]').forEach(th => th.addEventListener('click', () => {
    const key = th.dataset.sort;
    const cur = state.sort[table];
    if (cur && cur.key === key) cur.dir *= -1;
    else state.sort[table] = { key, dir: 1 };
    renderFn();
  }));
}

// Sotto questa soglia .col-hide-m viene nascosta via CSS: le stesse righe
// diventano "espandibili" al tap invece di perdere quei dati del tutto
function isMobileWidth() { return window.matchMedia('(max-width: 900px)').matches; }

// Espande/richiude `row` mostrando i valori delle sue colonne nascoste in
// mobile (.col-hide-m), letti direttamente dal DOM (testo o valore
// dell'input/select, se la cella è un campo inline) — generico, funziona
// su qualunque tabella con intestazioni <th> e classe .col-hide-m.
function toggleRowExpand(row) {
  const table = row.closest('table');
  const next = row.nextElementSibling;
  if (next && next.classList.contains('row-expand-detail')) {
    next.remove();
    row.classList.remove('expanded');
    return;
  }
  table.querySelectorAll('.row-expand-detail').forEach(r => r.remove());
  table.querySelectorAll('tr.expanded').forEach(r => r.classList.remove('expanded'));

  const headers = [...table.querySelectorAll('thead th')];
  const cells = [...row.children];
  const items = cells.map((td, i) => {
    if (!td.classList.contains('col-hide-m')) return null;
    const label = (headers[i]?.textContent || '').replace(/[▲▼]/g, '').trim();
    const field = td.querySelector('input, select');
    const value = field ? (field.tagName === 'SELECT' ? field.selectedOptions[0]?.text : field.value) : td.textContent.trim();
    return { label, value };
  }).filter(Boolean);
  if (!items.length) return;

  const detail = document.createElement('tr');
  detail.className = 'row-expand-detail';
  const td = document.createElement('td');
  td.colSpan = cells.length;
  td.innerHTML = items.map(it => `<div class="rxd-item"><span class="rxd-label">${escHtml(it.label)}</span><span class="rxd-value">${escHtml(it.value || '—')}</span></div>`).join('');
  detail.appendChild(td);
  row.after(detail);
  row.classList.add('expanded');
}

// Tutti i voti di un alunno (eventualmente filtrati per anno), flat
function gradesOf(s, year) {
  const out = [];
  for (const [anno, y] of Object.entries(s.anni || {})) {
    if (year && year !== 'all' && anno !== year) continue;
    for (const [materia, arr] of Object.entries(y.materie || {})) {
      arr.forEach(g => out.push({ ...g, anno, materia }));
    }
  }
  return out;
}
function studentAvg(s, year) { return avg(gradesOf(s, year).map(g => g.voto)); }

// Tutti gli anni scolastici presenti nel dataset (ordinati)
function allYears(list = state.students) {
  const set = new Set();
  list.forEach(s => Object.keys(s.anni || {}).forEach(y => set.add(y)));
  return [...set].sort();
}

// Classe dell'alunno nell'anno indicato ('all' → la più recente)
function classeOf(s, year) {
  if (year && year !== 'all') return s.anni?.[year]?.classe || '';
  return DB.classeCorrente(s);
}
// Tutte le classi frequentate dall'alunno nel tempo
function classesOfStudent(s) {
  return [...new Set(Object.values(s.anni || {}).map(y => y.classe).filter(Boolean))];
}
// Tutte le coppie (anno, classe) frequentate dall'alunno
function pairsOfStudent(s) {
  return Object.entries(s.anni || {}).filter(([, v]) => v.classe).map(([anno, v]) => ({ anno, classe: v.classe }));
}
// L'alunno appartiene alla classe c (rispettando il filtro anno)?
function inClasse(s, c, year = state.year) {
  if (year !== 'all') return s.anni?.[year]?.classe === c;
  return classesOfStudent(s).includes(c);
}
// L'alunno appartiene all'istituto i (rispettando il filtro anno)?
function inIstituto(s, ist, year = state.year) {
  return pairsOfStudent(s)
    .filter(p => year === 'all' || p.anno === year)
    .some(p => DB.istitutoOf(p.anno, p.classe) === ist);
}
// Classi presenti nel dataset (rispettando i filtri anno/istituto)
function allClasses(list = state.students, year = state.year, istituto = state.istituto) {
  const set = new Set();
  list.forEach(s => {
    pairsOfStudent(s)
      .filter(p => year === 'all' || p.anno === year)
      .filter(p => istituto === 'all' || DB.istitutoOf(p.anno, p.classe) === istituto)
      .forEach(p => set.add(p.classe));
  });
  return [...set].sort();
}
// Istituti presenti nel dataset (rispettando il filtro anno)
function allIstituti(list = state.students, year = state.year) {
  const set = new Set();
  list.forEach(s => {
    pairsOfStudent(s)
      .filter(p => year === 'all' || p.anno === year)
      .forEach(p => { const i = DB.istitutoOf(p.anno, p.classe); if (i) set.add(i); });
  });
  return [...set].sort();
}

// ── Il colore di una classe ─────────────────────────────────────────
// Ogni classe ha un colore, lo stesso in tutte le pagine e nei due temi: quello
// scelto in "Modifica classe" oppure, se è su Automatico, uno di questi.
// Sono tutti chiari, con il testo nero (contrasto oltre 8,6): gli eventi del
// calendario usano invece colori scuri con il testo bianco (vedi style.css),
// e il rosso resta alle insufficienze. Il nome della classe è sempre scritto.
const CLASS_COLORS = [
  '#f5c40d', '#81fbff', '#fd80c4', '#ba93fb', '#f68c11',
  '#ede7b1', '#a0c6ff', '#c5fa5f', '#f3b8c3', '#94c883',
];
const CLASS_COLOR_NAMES = ['Giallo', 'Ciano', 'Rosa acceso', 'Lilla', 'Arancione', 'Crema', 'Azzurro', 'Lime', 'Rosa chiaro', 'Verde salvia'];
// Solo #rrggbb: il valore finisce in uno style e può arrivare da un backup
const COLORE_VALIDO = /^#[0-9a-f]{6}$/i;
// "3A", "3 A" e "3ª a" sono la stessa classe
function nomeClasseNorm(classe) {
  return String(classe).toUpperCase().replace(/[ª°]/g, '').replace(/\s+/g, ' ').trim().replace(/^([1-5]) (?=[A-Z])/, '$1');
}
// Colore preferito: dipende solo dal nome (anno e sezione, o il testo intero)
function classeColorePreferito(nome) {
  const m = /^([1-5])([A-Z])$/.exec(nome);
  if (m) return ((+m[1] - 1) * 3 + 'ABCDEFGHILMNOPQRSTUVZJKWXY'.indexOf(m[2])) % CLASS_COLORS.length;
  let h = 2166136261;
  for (const c of nome) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h % CLASS_COLORS.length;
}
// Due classi che compaiono nello stesso anno scolastico, anche passato, non
// prendono lo stesso colore: se puntano allo stesso, la seconda passa al primo
// libero. Si parte dall'anno più recente e, al suo interno, in ordine
// alfabetico. Solo se fra tutti gli anni i 10 colori sono già presi si guarda
// il solo anno più recente in cui la classe compare. Prima di tutto vengono i
// colori scelti a mano per l'anno dei filtri (o quello in corso): le classi
// automatiche li evitano.
let _classColors = null;
function classColorMap() {
  if (_classColors) return _classColors;
  _classColors = calcolaColoriClassi(state.year !== 'all' ? state.year : DB.currentAnno());
  // Valida per il render in corso: ricalcolata al prossimo, se le classi cambiano
  queueMicrotask(() => { _classColors = null; });
  return _classColors;
}
// Con `prova` ({nome: colore}, '' = automatico) dice che colori avrebbero le
// classi cambiando quelli salvati: serve a "Modifica classe"
function calcolaColoriClassi(annoRif, prova = {}) {
  const perAnno = {};
  const add = (anno, c) => { if (c) (perAnno[anno] ||= new Set()).add(nomeClasseNorm(c)); };
  (state.students || []).forEach(st => Object.entries(st.anni || {}).forEach(([anno, y]) => add(anno, y?.classe)));
  // Anche le classi che per ora sono solo nell'orario
  [...new Set([...Object.keys(perAnno), DB.currentAnno()])].forEach(anno =>
    (DB.getOrarioConfigs(anno) || []).forEach(cfg => (cfg.slots || []).forEach(sl => add(anno, sl.classe))));
  const map = new Map();
  const scelti = {};
  Object.entries(DB.coloriScelti(annoRif)).forEach(([c, col]) => { scelti[nomeClasseNorm(c)] = col; });
  Object.entries({ ...scelti, ...prova }).forEach(([c, col]) => {
    if (COLORE_VALIDO.test(col)) map.set(c, col.toLowerCase());
  });
  Object.keys(perAnno).sort().reverse().forEach(anno => {
    [...perAnno[anno]].sort().filter(c => !map.has(c)).forEach(c => {
      const presiIn = classi => new Set([...classi].filter(x => map.has(x)).map(x => map.get(x)));
      const vicine = Object.values(perAnno).filter(set => set.has(c)).flatMap(set => [...set]);
      let presi = presiIn(vicine);
      if (CLASS_COLORS.every(x => presi.has(x))) presi = presiIn(perAnno[anno]);
      let i = classeColorePreferito(c);
      for (let k = 0; presi.has(CLASS_COLORS[i]) && k < CLASS_COLORS.length; k++) i = (i + 1) % CLASS_COLORS.length;
      map.set(c, CLASS_COLORS[i]);
    });
  });
  return map;
}
function isClasse(nome) { return !!nome && classColorMap().has(nomeClasseNorm(nome)); }
function coloreClasse(classe) {
  if (!classe) return null;
  const nome = nomeClasseNorm(classe);
  return classColorMap().get(nome) ?? CLASS_COLORS[classeColorePreferito(nome)];
}
// Testo nero o bianco, quello che si legge meglio (almeno 4,5:1 su ogni colore)
function coloreTesto(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? '#000000' : '#ffffff';
}
// Variabili CSS per chi si colora con la classe (senza classe: niente colore)
function clsStyle(classe) {
  return classe ? stileColore(coloreClasse(classe)) : '';
}
function stileColore(hex) { return `--cls:${hex};--cls-ink:${coloreTesto(hex)}`; }
// Il nome della classe sul suo colore
function classeChipHtml(classe) {
  return classe ? `<span class="classe-chip" style="${clsStyle(classe)}">${escHtml(classe)}</span>` : '';
}
// Il blocco grande delle schede: nome e colore insieme
function setClsBlock(id, classe) {
  const el = document.getElementById(id);
  el.classList.toggle('hidden', !classe);
  el.textContent = classe || '';
  el.style.cssText = clsStyle(classe);
}
// Più informazioni in fila: ognuna resta intera quando si va a capo
function metaHtml(parts) { return parts.filter(Boolean).map(p => `<span>${escHtml(p)}</span>`).join(''); }

// Un quadratino: il colore dice il tipo di evento, il riempimento lo stato di
// un to-do (vedi .mk in style.css)
function mkHtml(tipo) { return `<i class="mk" data-mk="${tipo}"></i>`; }

// ── Grafici ─────────────────────────────────────────────────────────
// Bianco e nero, più due colori per le barre dei voti: verde da 6 in su, rosso
// sotto. Le barre non sono piene ma a righe diagonali, e le righe vanno in
// versi opposti (verde /, rosso \): si distinguono anche senza i colori.
function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const ink = cs.getPropertyValue('--ink').trim() || '#000000';
  const ground = cs.getPropertyValue('--ground').trim() || '#ffffff';
  const pass = cs.getPropertyValue('--pass-0').trim() || '#0f7a35';
  const fail = cs.getPropertyValue('--fail-0').trim() || '#d4002a';
  return { ink, ground, pass, fail };
}
// Assi comuni a tutti i grafici: linee di riferimento a puntini, solo orizzontali
function chartScales(tc, y = {}) {
  return {
    y: {
      ...y,
      ticks: { color: tc.ink, maxTicksLimit: 6, ...(y.ticks || {}) },
      grid: { color: tc.ink, tickLength: 0, lineWidth: ctx => ctx.tick?.value === 0 ? 0 : 1 },
      border: { display: false, dash: [1, 5] },
    },
    x: { ticks: { color: tc.ink }, grid: { display: false }, border: { color: tc.ink } },
  };
}
// Barre di un istogramma dei voti: verdi da 6 in su, rosse sotto
function barsDataset(tc, data, isPass) {
  return { data, backgroundColor: tc.ink, nette: { tc, ok: data.map((v, i) => isPass(v, i)) } };
}
// Una barra a righe diagonali con il contorno. Sotto i 6px di larghezza ha solo
// la linea in cima.
function barraTratteggiata(ctx, px, l, t, r, b, tc, ok) {
  const w = r - l, h = b - t;
  if (w < px || h < px) return;
  ctx.fillStyle = ctx.strokeStyle = ok ? tc.pass : tc.fail;
  const passo = w < 6 ? 5 : 7;
  ctx.save();
  ctx.beginPath(); ctx.rect(l, t, w, h); ctx.clip();
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // Righe in posizione fissa sul grafico, uguali per tutte le barre
  const [da, a] = ok ? [l + t, r + b] : [l - b, r - t];
  for (let k = Math.floor(da / passo) * passo; k <= a + passo; k += passo) {
    ctx.moveTo(ok ? k - t : k + t, t);
    ctx.lineTo(ok ? k - b : k + b, b);
  }
  ctx.stroke();
  ctx.restore();
  ctx.fillRect(l, t, w, px);
  if (w < 6 || h < 6) return;
  ctx.fillRect(l, b - px, w, px);
  ctx.fillRect(l, t, px, h); ctx.fillRect(r - px, t, px, h);
}
// Chart.js disegna le barre anche a metà di un pixel, e i bordi diventano
// sfocati. I dataset con `nette` si disegnano qui, sui pixel interi; `ok` dice
// quali voti sono sufficienti, `spessore` fissa la larghezza delle barre e
// `fitto` le fa toccare.
const BARRE_NETTE = {
  id: 'barreNette',
  beforeDatasetDraw(chart, { index, meta }) {
    const ds = chart.data.datasets[index];
    if (!ds.nette) return;
    const { tc, ok, spessore, fitto } = ds.nette;
    const { ctx } = chart, dpr = chart.currentDevicePixelRatio || 1;
    const snap = v => Math.round(v * dpr) / dpr;
    const px = Math.max(1, Math.round(dpr)) / dpr;
    ctx.save();
    meta.data.forEach((el, i) => {
      if (ds.data[i] == null) return;
      const { x, y, base, width, height, horizontal } = el.getProps(['x', 'y', 'base', 'width', 'height', 'horizontal'], true);
      let l = snap(horizontal ? Math.min(x, base) : x - width / 2), r = snap(horizontal ? Math.max(x, base) : x + width / 2);
      const t = snap(horizontal ? y - height / 2 : Math.min(y, base)), b = snap(horizontal ? y + height / 2 : Math.max(y, base));
      if (spessore) { l = snap(x - spessore / 2); r = fitto ? snap(x + spessore / 2) : l + Math.round(spessore * dpr) / dpr; }
      barraTratteggiata(ctx, px, l, t, r, b, tc, ok[i]);
    });
    ctx.restore();
    return false; // al posto del disegno di Chart.js
  },
};

// ── Campo dei voti ──────────────────────────────────────────────────
// Una barra per ogni voto, in ordine di data: l'altezza è il voto, verde da 6
// in su e rossa sotto. Se i voti sono troppi per staccare le barre, si toccano.
// Sopra passa la media degli ultimi voti.
function votiInOrdine(grades) {
  return grades.filter(g => g.data && g.voto != null).sort((a, b) => a.data.localeCompare(b.data));
}
function finestraMedia(n) { return Math.min(15, Math.max(3, Math.round(n / 8))); }
function mediaMobile(list) {
  const w = finestraMedia(list.length);
  return list.map((_, i) => i < w - 1 ? null : avg(list.slice(i - w + 1, i + 1).map(g => g.voto)));
}
function campoNota(n) {
  return `Verde da 6 in su, rosso sotto il 6.${n >= 6 ? ` La curva è la media degli ultimi ${finestraMedia(n)} voti.` : ''}`;
}
// Versione compatta, per le righe di un elenco. Le righe diagonali sono lo
// sfondo di due riquadri, uno verde e uno rosso, ritagliati sulle barre: così
// restano uguali a ogni larghezza. Sopra, in SVG, i contorni e la media; se i
// voti sono tanti le barre si toccano e hanno solo la linea in cima.
function campoSvg(grades, conMedia = true) {
  const list = votiInOrdine(grades);
  if (!list.length) return '<span class="stat-sub">Nessun voto</span>';
  const n = list.length, fitto = n > 40, m = fitto ? 0 : 0.15;
  const barre = ok => {
    let sagoma = '', bordo = '';
    list.forEach((g, i) => {
      if ((g.voto >= 6) !== ok) return;
      const y = 10 - g.voto, x = [i + m, i + 1 - m], [l, r] = x.map(v => (v / n * 100).toFixed(2) + '%');
      sagoma += `,${l} 100%,${l} ${y * 10}%,${r} ${y * 10}%,${r} 100%`;
      bordo += fitto ? `M${x[0]} ${y}H${x[1]}` : `M${x[0]} 10V${y}H${x[1]}V10`;
    });
    return { riquadro: sagoma && `<i class="${ok ? 'is-ok' : 'is-low'}" style="clip-path:polygon(0 100%${sagoma},100% 100%)"></i>`, bordo };
  };
  const si = barre(true), no = barre(false);
  const mob = conMedia && n >= 6 ? mediaMobile(list) : [];
  const curva = mob.map((v, i) => v == null ? '' : `${i + 0.5},${(10 - v).toFixed(2)}`).filter(Boolean).join(' ');
  return `<span class="campo"${conMedia ? '' : ` style="max-width:${n * 12}px"`} role="img" aria-label="${n} voti in ordine di data, media ${fmt(avg(list.map(g => g.voto)))}">${si.riquadro}${no.riquadro}<svg viewBox="0 0 ${n} 10" preserveAspectRatio="none" aria-hidden="true">
    <path class="campo-pass" d="${si.bordo}"/><path class="campo-fail" d="${no.bordo}"/>
    ${curva ? `<polyline class="campo-alone" points="${curva}"/><polyline class="campo-curva" points="${curva}"/>` : ''}
  </svg></span>`;
}
// Versione grande, con assi e valori al passaggio del mouse. Con più materie
// la media unica lascia il posto a una curva per materia, a tratti diversi.
function drawCampo(id, noteId, grades, titolo, perMateria = false) {
  const canvas = document.getElementById(id);
  if (!canvas) return;
  const list = votiInOrdine(grades);
  const tc = themeColors();
  const slot = (canvas.parentElement.clientWidth - 40 || 800) / Math.max(1, list.length);
  const fitto = slot < 5;
  const spessore = fitto ? slot : Math.min(16, Math.round(slot * 0.6));
  const voti = list.map(g => g.voto);
  const materie = perMateria ? [...new Set(list.map(g => g.materia))].sort() : [];
  const TRATTI = [[], [8, 5], [2, 4], [12, 4, 2, 4]];
  const FORME = ['rect', 'circle', 'triangle', 'rectRot'];
  const curve = materie.length > 1
    ? materie.map((m, i) => ({
        label: m, data: list.map(g => g.materia === m ? g.voto : null), dash: TRATTI[i % TRATTI.length], forma: FORME[i % FORME.length],
      }))
    : [{ label: 'Media', data: list.length >= 6 ? mediaMobile(list) : list.map(() => null), dash: [], forma: 'circle', liscia: true }];
  const linea = (c, colore, spessore) => ({
    type: 'line', label: c.label, data: c.data, borderColor: colore, borderWidth: spessore, borderDash: colore === tc.ink ? c.dash : [],
    backgroundColor: tc.ground, spanGaps: true, fill: false, tension: c.liscia ? 0.4 : 0, cubicInterpolationMode: c.liscia ? 'monotone' : 'default',
    pointRadius: c.liscia || colore !== tc.ink ? 0 : 4, pointStyle: c.forma, pointBackgroundColor: tc.ground, pointBorderColor: tc.ink, pointBorderWidth: 2, pointHitRadius: 0,
  });
  const nota = document.getElementById(noteId);
  if (nota) nota.textContent = !list.length ? 'Nessun voto registrato.'
    : materie.length > 1 ? 'Verde da 6 in su, rosso sotto il 6. Una linea per materia.' : campoNota(list.length);
  drawChart(id, {
    type: 'bar',
    data: {
      labels: list.map(g => g.data),
      datasets: [
        ...curve.map(c => ({ ...linea(c, tc.ink, 2), order: 0, curva: true })),
        ...curve.map(c => ({ ...linea(c, tc.ground, 7), order: 1 })),
        { data: voti.map(v => v >= 6 ? v : null), backgroundColor: tc.ink, barThickness: spessore, grouped: false, order: 2, nette: { tc, spessore, fitto, ok: voti.map(() => true) } },
        { data: voti.map(v => v < 6 ? v : null), backgroundColor: tc.ink, barThickness: spessore, grouped: false, order: 2, nette: { tc, spessore, fitto, ok: voti.map(() => false) } },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: materie.length > 1, position: 'bottom',
          labels: { color: tc.ink, usePointStyle: true, boxHeight: 8, padding: 16, filter: (it, d) => !!d.datasets[it.datasetIndex].curva },
        },
        tooltip: {
          ...tooltipStyle(tc),
          filter: it => it.dataset.type !== 'line' && it.raw != null,
          callbacks: {
            title: items => items.length ? fmtData(list[items[0].dataIndex].data) : '',
            label: it => { const g = list[it.dataIndex]; return [fmt(g.voto), titolo(g)].filter(Boolean).join('  '); },
          },
        },
      },
      scales: {
        ...chartScales(tc, { min: 0, max: 10, ticks: { stepSize: 2 } }),
        x: {
          border: { color: tc.ink }, grid: { display: false },
          ticks: {
            color: tc.ink, autoSkip: false, maxRotation: 0, align: 'start',
            // Un'etichetta al primo voto di ogni mese
            callback: (_, i) => i === 0 || list[i].data.slice(0, 7) !== list[i - 1].data.slice(0, 7) ? monthLabel(list[i].data.slice(0, 7)) : null,
          },
        },
      },
    },
  });
}
function tooltipStyle(tc) {
  return {
    backgroundColor: tc.ink, titleColor: tc.ground, bodyColor: tc.ground, footerColor: tc.ground,
    cornerRadius: 0, displayColors: false, padding: 8, caretSize: 0, titleFont: { weight: '500' },
  };
}
// Quanti voti bastano e quanti no: una sola barra divisa in due parti
function ratioHtml(grades) {
  const n = grades.length;
  if (!n) return '<p class="stat-sub">Nessun voto.</p>';
  const ok = grades.filter(g => g.voto >= 6).length, no = n - ok;
  const pct = Math.round(ok / n * 100);
  return `<div class="ratio-bar" aria-hidden="true">${ok ? `<span class="is-ok" style="flex-grow:${ok}"></span>` : ''}${no ? `<span class="is-low" style="flex-grow:${no}"></span>` : ''}</div>
    <div class="ratio-key"><span><b>${ok}</b> da 6 in su (${pct}%)</span><span><b>${no}</b> sotto il 6</span></div>`;
}

// Grafici: stessa famiglia tipografica dell'interfaccia (default Chart.js: Helvetica)
if (window.Chart) {
  Chart.defaults.font.family = "'M PLUS 1 Code', monospace";
  Chart.defaults.font.size = 12;
  Chart.register(BARRE_NETTE);
}

// ── Caricamento dati ────────────────────────────────────────────────
async function load() {
  state.students = await DB.all();
  await seedRubricheIfEmpty();
  renderAll();
}

// ── Filtri (Anno / Istituto / Classe) ────────────────────────────────
// Tre select in cascata nella filters-bar: Anno → Istituto → Classe.
function buildFilterBar() {
  const selY = document.getElementById('filter-anno');
  const selI = document.getElementById('filter-istituto');
  const selC = document.getElementById('filter-classe');

  // L'A.S. corrente è sempre selezionabile, anche prima che esistano dati per
  // quell'anno (nuovo anno scolastico appena iniziato, ancora senza alunni/voti)
  const years = ['all', ...[...new Set([...allYears(), DB.currentAnno()])].sort()];
  selY.innerHTML = years.map(y =>
    `<option value="${escHtml(y)}" ${state.year === y ? 'selected' : ''}>${y === 'all' ? 'Tutti gli anni' : y}</option>`).join('');

  const istituti = ['all', ...allIstituti(state.students, state.year)];
  if (!istituti.includes(state.istituto)) state.istituto = 'all';
  selI.innerHTML = istituti.map(i =>
    `<option value="${escHtml(i)}" ${state.istituto === i ? 'selected' : ''}>${i === 'all' ? 'Tutti gli istituti' : i}</option>`).join('');

  const classes = ['all', ...allClasses(state.students, state.year, state.istituto)];
  if (!classes.includes(state.klass)) state.klass = 'all';
  selC.innerHTML = classes.map(c =>
    `<option value="${escHtml(c)}" ${state.klass === c ? 'selected' : ''}>${c === 'all' ? 'Tutte le classi' : c}</option>`).join('');

  // Sincronizzazione esplicita: il valore visualizzato deve sempre
  // corrispondere allo stato, non solo l'attributo "selected" nel markup
  selY.value = state.year;
  selI.value = state.istituto;
  selC.value = state.klass;
}
document.getElementById('filter-anno').addEventListener('change', e => {
  state.year = e.target.value;
  buildFilterBar(); // riallinea istituti/classi disponibili al nuovo anno
  renderView();
});
document.getElementById('filter-istituto').addEventListener('change', e => {
  state.istituto = e.target.value;
  buildFilterBar(); // riallinea le classi disponibili al nuovo istituto
  renderView();
});
document.getElementById('filter-classe').addEventListener('change', e => {
  state.klass = e.target.value;
  renderView();
});
document.getElementById('filter-alunno-scheda').addEventListener('change', e => {
  state.openId = e.target.value || null;
  renderView();
});

// "Scheda classe" (sidebar, sempre visibile) è guidata dai filtri Anno/Classe:
// - Classe = "Tutte le classi" → dati aggregati (rispettando Anno/Istituto)
// - Classe specifica ma Anno = "Tutti gli anni" → ambiguo (stessa etichetta,
//   es. "3A", indica coorti diverse in anni diversi: serve scegliere l'anno)
// - entrambi specifici → singola classe
function classeDetailTarget() {
  if (state.klass === 'all') return { mode: 'aggregate' };
  if (state.year === 'all') return { mode: 'ambiguous' };
  return { mode: 'single', anno: state.year, classe: state.klass };
}

// ── Filtri correnti ─────────────────────────────────────────────────
function filtered() {
  return state.students.filter(s => {
    if (state.klass !== 'all' && !inClasse(s, state.klass)) return false;
    if (state.istituto !== 'all' && !inIstituto(s, state.istituto)) return false;
    if (state.year !== 'all' && !(s.anni && s.anni[state.year])) return false;
    if (state.search) {
      const hay = `${s.nome} ${s.cognome} ${classesOfStudent(s).join(' ')}`.toLowerCase();
      if (!hay.includes(state.search)) return false;
    }
    return true;
  });
}

// Come filtered() ma senza ricerca testuale (per la vista Voti,
// dove la ricerca agisce sulle righe voto e non sugli alunni)
function filteredNoSearch() {
  return state.students.filter(s => {
    if (state.klass !== 'all' && !inClasse(s, state.klass)) return false;
    if (state.istituto !== 'all' && !inIstituto(s, state.istituto)) return false;
    if (state.year !== 'all' && !(s.anni && s.anni[state.year])) return false;
    return true;
  });
}

// ── "Raggruppa per classe" ────────────────────────────────────────────
// Inserisce un'intestazione a piena larghezza fra un gruppo e l'altro.
// getClasse(item) legge la classe dall'elemento originale (non dall'HTML già
// pronto), renderRow(item) produce la riga <tr> come nell'elenco piatto.
function groupByClasse(items, getClasse, compareFn) {
  const groups = new Map();
  items.forEach(item => {
    const c = getClasse(item) || '—';
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(item);
  });
  return [...groups.keys()].sort(compareFn || ((a, b) => a.localeCompare(b, 'it', { numeric: true })))
    .map(classe => ({ classe, items: groups.get(classe) }));
}
// Ogni gruppo è un panel a sé, con la STESSA identica struttura (classi
// .panel.table-panel, stesso .table-wrap) della tabella non raggruppata —
// non uno sfondo/colore diverso incollato sopra, proprio le stesse regole
// CSS applicate di nuovo N volte. Il panel statico viene nascosto e questi
// vengono resi in un contenitore fratello separato (#X-groups), non
// annidati dentro di esso: nessun trucco di trasparenza necessario.
function groupPanelHeadHtml(classe, n) {
  return `
      <div class="group-panel-head">
        <h3 class="group-panel-title ${isClasse(classe) ? 'cls-block' : ''}" style="${isClasse(classe) ? clsStyle(classe) : ''}">${escHtml(classe)}</h3>
        <span class="stat-sub">${n} element${n === 1 ? 'o' : 'i'}</span>
      </div>`;
}
const GROUP_PAGE_SIZE = 10;
// Frecce per sfogliare un gruppo 10 alla volta quando supera il limite di
// una pagina — la pagina corrente resta in state.groupPage, non nel DOM,
// così sopravvive al re-render (i bottoni sono rigenerati ogni volta).
// Stile sobrio: solo icona, niente bordo/sfondo, allineate a destra.
function groupPagerHtml(pageKey, page, totalPages) {
  return `
      <div class="group-pager">
        <span class="stat-sub">Pagina ${page + 1} di ${totalPages}</span>
        <button class="pager-arrow" data-page-prev="${escHtml(pageKey)}" ${page === 0 ? 'disabled' : ''} title="Pagina precedente">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
        <button class="pager-arrow" data-page-next="${escHtml(pageKey)}" ${page === totalPages - 1 ? 'disabled' : ''} title="Pagina successiva">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>`;
}
function groupedTablePanels(items, getClasse, theadHtml, renderRow, extraTableClass, opts = {}) {
  const { compareFn, pageKeyPrefix } = opts;
  return groupByClasse(items, getClasse, compareFn).map(({ classe, items: rows }) => {
    const totalPages = Math.max(1, Math.ceil(rows.length / GROUP_PAGE_SIZE));
    const pageKey = `${pageKeyPrefix || ''}|${classe}`;
    let page = state.groupPage[pageKey] || 0;
    if (page > totalPages - 1) page = totalPages - 1;
    const pageRows = pageKeyPrefix ? rows.slice(page * GROUP_PAGE_SIZE, page * GROUP_PAGE_SIZE + GROUP_PAGE_SIZE) : rows;
    return `
    <div class="panel table-panel group-panel">
      ${groupPanelHeadHtml(classe, rows.length)}
      <div class="table-wrap">
        <table class="voti-table ${extraTableClass || ''}">
          <thead><tr>${theadHtml}</tr></thead>
          <tbody>${pageRows.map(renderRow).join('')}</tbody>
        </table>
      </div>
      ${pageKeyPrefix && totalPages > 1 ? groupPagerHtml(pageKey, page, totalPages) : ''}
    </div>`;
  }).join('');
}
// Stessa cosa per elenchi a card (BES in vista Schede): una sezione per classe
function groupedCardPanels(items, getClasse, renderCard) {
  return groupByClasse(items, getClasse).map(({ classe, items: cards }) => `
    <div class="group-section">
      ${groupPanelHeadHtml(classe, cards.length)}
      <div class="bes-list">${cards.map(renderCard).join('')}</div>
    </div>`).join('');
}
document.addEventListener('click', e => {
  const prev = e.target.closest('[data-page-prev]');
  const next = e.target.closest('[data-page-next]');
  if (prev) { state.groupPage[prev.dataset.pagePrev] = Math.max(0, (state.groupPage[prev.dataset.pagePrev] || 0) - 1); renderView(); }
  else if (next) { state.groupPage[next.dataset.pageNext] = (state.groupPage[next.dataset.pageNext] || 0) + 1; renderView(); }
});
// Pulsante "Raggruppa per classe" generico, in due varianti:
// - bottone testuale semplice: click = toggle diretto (Voti/Alunni/BES/...)
// - icona dentro un .tb-dropdown (prototipo Notion su Lezioni): click apre/
//   chiude un menu a comparsa, il toggle vero avviene scegliendo "Classe"
document.querySelectorAll('.btn-raggruppa').forEach(btn => btn.addEventListener('click', e => {
  const dd = btn.closest('.tb-dropdown');
  if (dd) {
    e.stopPropagation();
    const menu = dd.querySelector('.tb-dropdown-menu');
    const willOpen = menu.classList.contains('hidden');
    document.querySelectorAll('.tb-dropdown-menu').forEach(m => m.classList.add('hidden'));
    if (willOpen) menu.classList.remove('hidden');
    return;
  }
  const key = btn.dataset.rg;
  state.raggruppa[key] = !state.raggruppa[key];
  renderView();
}));
// Il menu ha più opzioni (Classe/Materia/Giorno/Ora, per ora solo su
// Lezioni): scegliere quella già attiva disattiva il raggruppamento,
// scegliere un'altra ci passa. Le viste ancora booleane (solo classe) non
// hanno un dropdown, quindi non passano mai di qui.
document.querySelectorAll('.tb-dropdown-item[data-rg-option]').forEach(item => item.addEventListener('click', e => {
  e.stopPropagation();
  const dd = item.closest('.tb-dropdown');
  const key = dd.querySelector('.btn-raggruppa').dataset.rg;
  const option = item.dataset.rgOption;
  state.raggruppa[key] = state.raggruppa[key] === option ? null : option;
  dd.querySelector('.tb-dropdown-menu').classList.add('hidden');
  renderView();
}));
document.addEventListener('click', () => {
  document.querySelectorAll('.tb-dropdown-menu').forEach(m => m.classList.add('hidden'));
});
// Trigger generico per un .tb-dropdown senza stato da sincronizzare (es. il
// menu Azioni nell'header): apre/chiude soltanto, .btn-raggruppa ha invece
// anche la logica di toggle del raggruppamento
document.querySelectorAll('.tb-dropdown-trigger').forEach(btn => btn.addEventListener('click', e => {
  e.stopPropagation();
  const menu = btn.closest('.tb-dropdown').querySelector('.tb-dropdown-menu');
  const willOpen = menu.classList.contains('hidden');
  document.querySelectorAll('.tb-dropdown-menu').forEach(m => m.classList.add('hidden'));
  if (willOpen) menu.classList.remove('hidden');
}));
// Telefono: le azioni secondarie di una pagina stanno dietro "Azioni" (su
// desktop il CSS le lascia in fila, e questo pulsante non si vede)
function closeTbMore(except) {
  document.querySelectorAll('.tb-more.open').forEach(m => {
    if (m === except) return;
    m.classList.remove('open');
    m.querySelector('.tb-more-btn').setAttribute('aria-expanded', 'false');
  });
}
document.querySelectorAll('.tb-more-btn').forEach(btn => btn.addEventListener('click', e => {
  e.stopPropagation();
  const m = btn.closest('.tb-more');
  closeTbMore(m);
  btn.setAttribute('aria-expanded', String(m.classList.toggle('open')));
}));
document.addEventListener('click', () => closeTbMore());
document.addEventListener('keydown', e => {
  const m = document.querySelector('.tb-more.open');
  if (e.key === 'Escape' && m) { closeTbMore(); m.querySelector('.tb-more-btn').focus(); }
});
// Voci di un dropdown "semplice" (senza logica di toggle propria, es. il
// menu Azioni): un click le esegue già (listener proprio altrove) e in più
// richiude il menu, senza dover ripetere questa riga in ogni handler
document.querySelectorAll('.tb-dropdown-item:not([data-rg-option])').forEach(item => item.addEventListener('click', () => {
  item.closest('.tb-dropdown-menu')?.classList.add('hidden');
}));
function syncRaggruppaBtn(key) {
  const btn = document.querySelector(`.btn-raggruppa[data-rg="${key}"]`);
  if (!btn) return;
  const cur = state.raggruppa[key];
  btn.classList.toggle('active', !!cur);
  const dd = btn.closest('.tb-dropdown');
  if (dd) {
    dd.querySelectorAll('.tb-dropdown-item[data-rg-option]').forEach(item => item.classList.toggle('active', cur === item.dataset.rgOption));
  } else {
    btn.title = cur ? 'Non raggruppare' : 'Raggruppa per classe';
  }
}

document.getElementById('search-input').addEventListener('input', e => {
  state.search = e.target.value.toLowerCase().trim();
  renderView();
});

// ── Render orchestrazione ───────────────────────────────────────────
// Numeri accanto alle voci della barra laterale, sull'anno scolastico in corso
function updateNavCounts() {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const oggi = todayISO();
  const studenti = state.students.filter(s => s.anni && s.anni[anno]);
  const voti = studenti.reduce((n, s) => n + gradesOf(s, anno).length, 0);
  const lez = DB.getLezioni(anno);
  const counts = {
    alunni: studenti.length,
    classi: new Set(studenti.map(s => s.anni[anno].classe).filter(Boolean)).size,
    bes: studenti.filter(s => s.profilo === 'PDP' || s.profilo === 'PEI').length,
    voti,
    lezioni: lez.length,
    compiti: lez.filter(l => l.compiti && l.scadenza && l.scadenza >= oggi).length,
    // Le verifiche salvate, come nella pagina Verifiche (quelle in arrivo sono in Oggi)
    verifiche: new Set(studenti.flatMap(s => gradesOf(s, anno).filter(g => g.desc).map(g => verificaKeyOf(g, s.anni[anno].classe)))).size,
    todo: (DB.getTodos ? DB.getTodos() : []).filter(t => t.stato !== 'fatto').length,
  };
  document.querySelectorAll('.sidebar [data-count]').forEach(el => {
    const n = counts[el.dataset.count];
    el.textContent = n ? String(n) : '';
  });
}
function renderAll() {
  document.getElementById('stu-count').textContent = `${state.students.length} alunni`;
  try { updateNavCounts(); } catch (err) { console.warn('Conteggi barra laterale:', err); }
  buildFilterBar();
  renderView();
}

function renderView() {
  ALL_VIEWS.forEach(v =>
    document.getElementById('view-' + v).classList.toggle('hidden', v !== state.view));
  // Una voce è accesa anche sulle sue sottoviste (data-also: Report su Ore
  // svolte e Orali e scritti, Calendario su Vacanze)
  document.querySelectorAll('[data-view]').forEach(b =>
    b.classList.toggle('active', b.dataset.view === state.view || (b.dataset.also || '').split(' ').includes(state.view)));
  // Scheda alunno/classe e Report hanno i propri filtri dedicati: la ricerca
  // testuale lì non filtrerebbe nulla di visibile
  document.getElementById('search-wrap').classList.toggle('hidden',
    state.view === 'dashboard' || state.view === 'report' || state.view === 'alunno-detail' || state.view === 'classe-detail'
    || state.view === 'orario' || state.view === 'lezioni' || state.view === 'compiti' || state.view === 'verifiche' || state.view === 'rubriche'
    || state.view === 'bes' || state.view === 'colloqui' || state.view === 'appuntamenti' || state.view === 'uscite' || state.view === 'calendario' || state.view === 'vacanze' || state.view === 'todo'
    || state.view === 'item-note' || state.view === 'report-ore' || state.view === 'report-os' || state.view === 'coordinamento' || state.view === 'progettazione');
  document.getElementById('dash-toolbar').classList.toggle('hidden', state.view !== 'dashboard');
  document.getElementById('filter-materia').classList.toggle('hidden', state.view !== 'report' && state.view !== 'report-os');
  document.getElementById('filter-alunno-report').classList.toggle('hidden', state.view !== 'report');
  // Periodo Da/A: filtro condiviso da Voti, Lezioni, Compiti, Report e Report ore
  const periodoViews = ['voti', 'lezioni', 'compiti', 'report', 'report-ore'];
  document.getElementById('filter-da').classList.toggle('hidden', !periodoViews.includes(state.view));
  document.getElementById('filter-a').classList.toggle('hidden', !periodoViews.includes(state.view));
  document.getElementById('filter-da').value = state.filtroDa;
  document.getElementById('filter-a').value = state.filtroA;
  document.getElementById('filter-alunno-scheda').classList.toggle('hidden', state.view !== 'alunno-detail');
  // To-do, Rubriche, Materiale e le note non dipendono da anno o classe;
  // Vacanze usa solo l'anno. Con un solo istituto il suo filtro non serve.
  const senzaAnno = ['todo', 'rubriche', 'materiale', 'item-note'].includes(state.view);
  const selIst = document.getElementById('filter-istituto');
  document.getElementById('filter-anno').classList.toggle('hidden', senzaAnno);
  document.getElementById('filter-classe').classList.toggle('hidden', senzaAnno || state.view === 'vacanze');
  selIst.classList.toggle('hidden', senzaAnno || state.view === 'vacanze' || selIst.options.length <= 2);
  document.getElementById('filters-toggle').classList.toggle('hidden', senzaAnno && state.view !== 'materiale');
  document.getElementById('page-title').textContent = VIEW_TITLES[state.view];
  document.title = `${VIEW_TITLES[state.view]} · Scuola Manager`;
  // Accanto al titolo: il giorno per esteso, solo in Oggi (altrove l'anno è già nei filtri)
  document.getElementById('page-sub').textContent = state.view === 'dashboard'
    ? fmtGiornoLungo(todayISO()) : '';
  // Riassunto dei filtri sul pulsante del telefono
  document.getElementById('filters-summary').textContent =
    state.view === 'materiale' ? 'Cerca' : [state.year === 'all' ? 'Tutti gli anni' : state.year !== DB.currentAnno() ? state.year : '',
      state.klass === 'all' ? '' : state.klass].filter(Boolean).join(', ') || 'Filtri';
  document.getElementById('sb-anno').textContent = `Anno ${state.year !== 'all' ? state.year : DB.currentAnno()}`;
  const renderers = {
    dashboard: renderDashboard, alunni: renderAlunni, classi: renderClassi, voti: renderVoti, report: renderReport,
    lezioni: renderLezioni, compiti: renderCompiti, orario: renderOrario, verifiche: renderVerifiche, rubriche: renderRubriche,
    bonusmalus: renderBonusMalus,
    bes: renderBes, calendario: renderCalendario, vacanze: renderVacanze, todo: renderTodo,
    'alunno-detail': renderAlunnoDetailPage, 'classe-detail': renderClasseDetailPage, 'item-note': renderItemNote, 'report-ore': renderReportOre,
    'report-os': renderReportOS, materiale: renderMateriale, coordinamento: renderCoordinamento, progettazione: renderProgettazione,
  };
  try {
    renderers[state.view]();
  } catch (err) {
    // Una vista che si rompe non deve restare silenziosamente vuota:
    // meglio un errore visibile che "non vedo nulla" senza indizi.
    console.error(`Errore nel render di "${state.view}":`, err);
    const sec = document.getElementById('view-' + state.view);
    sec.innerHTML = `<div class="empty-state"><h3>Errore nel caricamento</h3><p>${escHtml(err.message)}</p></div>`;
  }
}

// ── Dashboard ───────────────────────────────────────────────────────
// Riga compatta di una lezione/compito nei pannelli "oggi" della Dashboard.
// Sempre l'anno scolastico reale corrente (non il filtro Anno, che serve per
// navigare lo storico): "oggi" ha senso solo nell'anno in corso.
// Riga di lezione/compito in dashboard: ora - classe (chip colorata) -
// titolo sulla prima riga, con la chip materia spinta in fondo a destra;
// il testo (tipicamente il compito) sotto, solo se presente.
function dashItemRow(l, titolo, testo, oraLabel, stato = '') {
  return `
    <div class="dash-item ${stato}" data-id="${l.id}" tabindex="0" role="button"${stato === 'is-now' ? ' aria-current="time"' : ''}>
      <div class="dash-item-top">
        ${oraLabel ? `<span class="dash-item-ora${/^\d+ª$/.test(oraLabel) ? ' ora-mark' : ''}">${escHtml(oraLabel)}</span>` : ''}
        ${l.classe ? `<span class="classe-chip" style="${clsStyle(l.classe)}">${escHtml(l.classe)}</span>` : ''}
        <span class="dash-item-titolo">${escHtml(titolo || '—')}${stato === 'is-now' ? '<span class="dash-now-tag">in corso</span>' : ''}</span>
        ${l.materia ? `<span class="mat-chip">${escHtml(l.materia)}</span>` : ''}
      </div>
      ${testo ? `<div class="dash-item-text">${escHtml(testo)}</div>` : ''}
    </div>`;
}
// oraLabelFn facoltativa: di default mostra il periodo ("Nª ora"), ma il
// pannello "Compiti in scadenza oggi" la sovrascrive con la data originale
// della lezione (può essere di giorni fa, non ha senso mostrarne il periodo)
// Una lezione in una cella: "Classe - Materia" e, sotto, il titolo. Se il
// titolo non dice già che è una verifica o un'interrogazione, lo si aggiunge.
function lezioneTesta(l) { return [l.classe, l.materia].filter(Boolean).join(' - ') || 'Lezione'; }
function lezioneTitolo(l) {
  const tipo = lezioneTipoEffettivo(l), arg = l.argomento || '';
  if (!tipo || /verifica|interrogazion/i.test(arg)) return arg;
  return `${tipo === 'verifica' ? 'Verifica' : 'Interrogazione'}${arg ? `: ${arg}` : ''}`;
}
function lezCardHtml(anno, l) {
  const titolo = lezioneTitolo(l);
  return `
    <div class="lez-card ${lezioneStatoTempo(l)}" data-anno="${escHtml(anno)}" data-id="${l.id}" style="${clsStyle(l.classe)}" title="${escHtml([lezioneTesta(l), titolo].filter(Boolean).join('\n'))}">
      <div class="lc-classe">${escHtml(lezioneTesta(l))}</div>
      ${titolo ? `<div class="lc-arg">${escHtml(titolo)}</div>` : ''}
    </div>`;
}
function lezioneStatoTempo(l) {
  const oggi = todayISO();
  if (!l.data) return '';
  if (l.data < oggi) return 'is-done';
  if (l.data > oggi) return 'is-planned';
  const p = (orarioConfigForDate(annoFromData(oggi), oggi)?.periodi || {})[l.ora];
  if (!p?.inizio || !p?.fine) return 'is-planned';
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  if (nowMin > toMin(p.fine)) return 'is-done';
  if (nowMin >= toMin(p.inizio)) return 'is-now';
  return 'is-planned';
}
function fillDashOggi(elId, items, anno, titoloFn, testoFn, emptyText, oraLabelFn) {
  const el = document.getElementById(elId);
  if (!items.length) { el.innerHTML = `<p class="dash-empty">${emptyText}</p>`; return; }
  const conStato = elId === 'dash-lezioni-oggi';
  el.innerHTML = items.map(l => dashItemRow(l, titoloFn(l), testoFn(l), oraLabelFn ? oraLabelFn(l) : (l.ora ? `${l.ora}ª` : ''),
    conStato ? lezioneStatoTempo(l) : '')).join('');
  el.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () => openLezione(anno, div.dataset.id)));
}
// Una lezione è una "verifica"/"interrogazione" se lo dice il campo tipo
// (dati storici, da prima che il selettore venisse tolto dal modale) oppure
// se lo nomina l'argomento (es. "Verifica di matematica", "Interrogazione
// su…") — niente più da compilare a parte, basta scriverlo nell'argomento
function lezioneTipoEffettivo(l) {
  if (l.tipo === 'verifica' || l.tipo === 'interrogazione') return l.tipo;
  const arg = (l.argomento || '').toLowerCase();
  if (/verifica/.test(arg)) return 'verifica';
  if (/interrogazion/.test(arg)) return 'interrogazione';
  return '';
}
// Avviso proattivo: lezioni segnate come Verifica/Interrogazione da oggi in
// avanti (non solo "oggi" come gli altri pannelli, altrimenti sarebbe utile
// solo il giorno stesso, quando è ormai tardi per prepararsi)
function fillDashVerificheArrivo(elId, items, anno, emptyText) {
  const el = document.getElementById(elId);
  if (!items.length) { el.innerHTML = `<p class="stat-sub" style="padding:4px 0 8px">${emptyText}</p>`; return; }
  const oggi = todayISO();
  el.innerHTML = items.map(l => dashItemRow(l,
    // "Verifica" davanti all'argomento solo se l'argomento non lo dice già
    (l.argomento && /verifica|interrogazion/i.test(l.argomento)) ? l.argomento
      : `${lezioneTipoEffettivo(l) === 'verifica' ? 'Verifica' : 'Interrogazione'}${l.argomento ? ' · ' + l.argomento : ''}`,
    '',
    l.data === oggi ? 'Oggi' : fmtData(l.data))).join('');
  el.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () => openLezione(anno, div.dataset.id)));
  // Righe intere, mai tagliate: le prime 5, le altre dietro "+N altre"
  const MAX = 5;
  const rows = [...el.querySelectorAll('.dash-item')];
  if (rows.length > MAX) {
    rows.slice(MAX).forEach(r => r.classList.add('hidden'));
    const more = document.createElement('button');
    more.type = 'button';
    more.className = 'btn-link dash-more';
    more.textContent = `+${rows.length - MAX} altre`;
    more.addEventListener('click', () => { rows.forEach(r => r.classList.remove('hidden')); more.remove(); });
    el.appendChild(more);
  }
}
// Una fascia per ora, con il colore e il nome della classe. Sotto, una linea dice a che
// punto è l'ora: piena se è passata, a metà se è in corso, vuota se deve
// ancora venire. È un riassunto visivo della lista sotto, quindi i lettori di
// schermo la saltano.
function renderDayStrip(lezioni) {
  const el = document.getElementById('day-strip');
  const conOra = lezioni.filter(l => +l.ora);
  el.classList.toggle('hidden', !conOra.length);
  if (!conOra.length) { el.innerHTML = ''; return; }
  const oggi = todayISO();
  const periodi = orarioConfigForDate(annoFromData(oggi), oggi)?.periodi || {};
  // Dalla prima all'ultima ora di lezione, ma mai meno di cinque fasce
  const ore = conOra.map(l => +l.ora);
  const ultima = Math.max(5, ...ore);
  const prima = Math.min(Math.min(...ore), ultima - 4);
  const nOre = ultima - prima + 1;
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--slots', nOre);
  el.innerHTML = [...Array(nOre)].map((_, i) => {
    const ora = prima + i, p = periodi[ora];
    const l = conOra.find(x => +x.ora === ora);
    let pct = 0;
    if (p?.inizio && p?.fine) {
      const a = toMin(p.inizio), b = toMin(p.fine);
      pct = Math.max(0, Math.min(100, (nowMin - a) / Math.max(1, b - a) * 100));
    }
    const stato = l ? lezioneStatoTempo(l) : '';
    return `<div class="ds-slot ${stato} ${l ? '' : 'is-free'}" ${l ? `style="${clsStyle(l.classe)}"` : ''}>
      <div class="ds-block">${l ? escHtml(l.classe || 'Lezione') : ''}</div>
      <div class="ds-time"><span style="width:${pct.toFixed(0)}%"></span></div>
      <div class="ds-lab"><b>${l ? `${ora}ª` : 'Libera'}</b><span>${escHtml(p?.inizio || '')}</span></div>
    </div>`;
  }).join('');
}
function renderDashboardOggi() {
  const oggi = todayISO();
  const anno = DB.currentAnno();
  const lez = DB.getLezioni(anno);

  // Lezioni di oggi e "Compiti assegnati oggi" sono la stessa cosa (il
  // compito è un campo della lezione, non un'entità a parte): un unico
  // pannello, il compito compare nella riga sotto quando presente.
  const lezOggi = lez.filter(l => l.data === oggi).sort((a, b) => (+a.ora || 0) - (+b.ora || 0));
  // "Scadenza oggi" può riguardare una lezione di un altro giorno: resta un
  // pannello a sé, mostrando la data originale della lezione al posto del
  // periodo (vedi oraLabelFn in fillDashOggi)
  const scadenzaOggi = lez.filter(l => l.compiti && l.scadenza === oggi);
  const verificheArrivo = lez.filter(l => lezioneTipoEffettivo(l) && l.data >= oggi)
    .sort((a, b) => a.data === b.data ? (+a.ora || 0) - (+b.ora || 0) : a.data.localeCompare(b.data))
    .slice(0, 20);

  renderDayStrip(lezOggi);
  fillDashOggi('dash-lezioni-oggi', lezOggi, anno, l => l.argomento || 'Lezione', l => l.compiti, 'Nessuna lezione registrata per oggi.');
  fillDashOggi('dash-compiti-scadenza-oggi', scadenzaOggi, anno, l => l.argomento || 'Lezione', l => l.compiti, 'Nessun compito in scadenza oggi.', l => fmtData(l.data));
  fillDashVerificheArrivo('dash-verifiche-arrivo', verificheArrivo, anno, 'Nessuna verifica o interrogazione in programma.');
  renderDashboardTodo();
  renderDashboardCalendario();
}
// Panel To-do in dashboard: i to-do aperti (non "fatto"), prima le scadenze
// più vicine — clic apre direttamente la modifica dalla sezione To-do
function renderDashboardTodo() {
  const aperti = DB.getTodos().filter(t => t.stato !== 'fatto')
    .sort((a, b) => (a.scadenza || '9999-99-99').localeCompare(b.scadenza || '9999-99-99'))
    .slice(0, 20);
  const el = document.getElementById('dash-todo');
  if (!aperti.length) { el.innerHTML = `<p class="stat-sub" style="padding:4px 0 8px">Nessun to-do aperto.</p>`; return; }
  el.innerHTML = aperti.map(t => `
    <div class="dash-item" data-id="${t.id}">
      <div class="dash-item-top">
        <span class="todo-pill">${mkHtml('todo-' + t.stato)}${escHtml(todoStatoLabel(t.stato))}</span>
        ${t.scadenza ? `<span class="stat-sub ${todoScadCls(t)}">${fmtData(t.scadenza)}</span>` : ''}
      </div>
      <div class="dash-item-text">${escHtml(t.titolo)}</div>
    </div>`).join('');
  el.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () => {
    setView('todo');
    openTodoModal(DB.getTodos().find(t => t.id === div.dataset.id));
  }));
}
// Widget Calendario in dashboard: mini-mese con un pallino per tipo di evento
// (colloqui, appuntamenti, uscite — come la sezione Calendario, niente
// Lezioni che riempirebbero ogni giorno di scuola) e sotto l'elenco dei
// prossimi 14 giorni, oppure degli eventi del giorno cliccato. Legge sempre
// gli anni scolastici reali toccati dall'intervallo, non il filtro Anno in
// alto: il calendario guarda le date vere.
const MINI_CAL_DOW = ['L', 'M', 'M', 'G', 'V', 'S', 'D'];
let dashCalRef = null;      // primo giorno del mese mostrato (ISO)
let dashCalSelected = null; // giorno cliccato (ISO) o null = prossimi 14 giorni

function dashEventsBetween(da, a) {
  const anni = new Set([annoFromData(da), annoFromData(a)].filter(Boolean));
  const inRange = d => d >= da && d <= a;
  const items = [];
  anni.forEach(anno => {
    DB.getAppuntamenti(anno).forEach(x => {
      if (!inRange(x.data)) return;
      items.push({
        kind: 'appuntamento', anno, id: x.id, data: x.data, ora: x.ora, oraFine: x.oraFine,
        titolo: x.oggetto || TIPI_APPUNTAMENTO[x.tipo] || x.tipo, tipoLabel: TIPI_APPUNTAMENTO[x.tipo] || x.tipo,
      });
    });
    DB.getColloqui(anno).forEach(c => {
      if (!inRange(c.data) || !colloquioCompilato(c)) return;
      const s = state.students.find(x => x.id === c.studenteId);
      items.push({
        kind: 'colloquio', anno, id: c.id, data: c.data, ora: c.ora, oraFine: '',
        titolo: s ? `${s.cognome} ${s.nome}` : (c.partecipanti || 'Colloquio'), tipoLabel: 'Colloquio',
      });
    });
    DB.getUscite(anno).forEach(u => {
      if (!inRange(u.data)) return;
      items.push({
        kind: 'uscita', anno, id: u.id, data: u.data, ora: u.oraInizio, oraFine: u.oraFine,
        titolo: u.titolo, tipoLabel: 'Uscita didattica',
      });
    });
  });
  return items.sort((x, y) => (x.data + (x.ora || '')).localeCompare(y.data + (y.ora || '')));
}

function renderDashboardCalendario() {
  const oggi = todayISO();
  if (!dashCalRef) dashCalRef = oggi.slice(0, 8) + '01';
  const first = new Date(dashCalRef + 'T00:00:00');
  const month = first.getMonth();
  const label = first.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  document.getElementById('dash-cal-label').textContent = label.charAt(0).toUpperCase() + label.slice(1);

  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(first.getFullYear(), month + 1, 0).getDate();
  const totalDays = Math.ceil((startOffset + daysInMonth) / 7) * 7;
  const gridStart = addDays(first, -startOffset);
  const kindsByDay = {};
  dashEventsBetween(toISO(gridStart), toISO(addDays(gridStart, totalDays - 1)))
    .forEach(ev => (kindsByDay[ev.data] ||= new Set()).add(ev.kind));

  let cells = '';
  for (let i = 0; i < totalDays; i++) {
    const d = addDays(gridStart, i);
    const iso = toISO(d);
    const kinds = [...(kindsByDay[iso] || [])];
    const vac = vacanzaDi(iso);
    const cls = [d.getMonth() !== month && 'outside', iso === oggi && 'today', iso === dashCalSelected && 'selected', vac && 'is-vacanza'].filter(Boolean).join(' ');
    cells += `<button type="button" class="mini-cal-day ${cls}" data-date="${iso}" ${vac ? `title="${escHtml(vacanzaLabel(vac))}"` : ''}>
      ${d.getDate()}
      <span class="mini-cal-dots">${kinds.map(k => `${mkHtml(k)}<span class="sr-only">${k}</span>`).join('')}</span>
    </button>`;
  }
  const grid = document.getElementById('dash-cal-grid');
  grid.innerHTML = MINI_CAL_DOW.map(d => `<div class="mini-cal-dow">${d}</div>`).join('') + cells;
  grid.querySelectorAll('.mini-cal-day').forEach(btn => btn.addEventListener('click', () => {
    dashCalSelected = dashCalSelected === btn.dataset.date ? null : btn.dataset.date;
    renderDashboardCalendario();
  }));

  const items = dashCalSelected
    ? dashEventsBetween(dashCalSelected, dashCalSelected)
    : dashEventsBetween(oggi, toISO(addDays(new Date(oggi + 'T00:00:00'), 14)));
  document.getElementById('dash-cal-list-title').textContent = dashCalSelected ? fmtDateIt(dashCalSelected) : 'Prossimi 14 giorni';
  document.getElementById('dash-cal-list-reset').classList.toggle('hidden', !dashCalSelected);
  const el = document.getElementById('dash-appt-colloqui');
  if (!items.length) {
    el.innerHTML = `<p class="stat-sub" style="padding:4px 0 8px">${dashCalSelected ? 'Nessun evento in questo giorno.' : 'Nessun appuntamento, colloquio o uscita nei prossimi 14 giorni.'}</p>`;
    return;
  }
  // A sinistra data - ora inizio - ora fine - titolo, a destra la chip tipo
  // (stessa struttura .dash-item-top di Lezioni/Compiti, riusata qui)
  el.innerHTML = items.map(it => {
    const oraLabel = [it.ora, it.oraFine].filter(Boolean).join('–');
    const whenLabel = dashCalSelected ? oraLabel : [it.data === oggi ? 'Oggi' : fmtData(it.data), oraLabel].filter(Boolean).join(' · ');
    return `
    <div class="dash-item" data-kind="${it.kind}" data-anno="${escHtml(it.anno)}" data-id="${it.id}">
      <div class="dash-item-top">
        ${whenLabel ? `<span class="dash-item-ora">${escHtml(whenLabel)}</span>` : ''}${mkHtml(it.kind)}
        <span class="dash-item-titolo">${escHtml(it.titolo)}</span>
        ${it.tipoLabel && it.tipoLabel !== it.titolo ? `<span class="mat-chip">${escHtml(it.tipoLabel)}</span>` : ''}
      </div>
    </div>`;
  }).join('');
  el.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () => {
    if (div.dataset.kind === 'uscita') openUscita(div.dataset.anno, div.dataset.id);
    else openItemNote(div.dataset.kind, div.dataset.anno, div.dataset.id);
  }));
}
function dashCalShiftMonth(delta) {
  const d = new Date((dashCalRef || todayISO().slice(0, 8) + '01') + 'T00:00:00');
  d.setMonth(d.getMonth() + delta);
  dashCalRef = toISO(d);
  renderDashboardCalendario();
}
document.getElementById('dash-cal-prev').addEventListener('click', () => dashCalShiftMonth(-1));
document.getElementById('dash-cal-next').addEventListener('click', () => dashCalShiftMonth(1));
document.getElementById('dash-cal-list-reset').addEventListener('click', () => { dashCalSelected = null; renderDashboardCalendario(); });

function renderDashboard() {
  dashInitGrid();
  const list = filtered();
  const allGrades = list.flatMap(s => gradesOf(s, state.year).map(g => g.voto));
  const media = avg(allGrades);
  const suff = allGrades.filter(v => v >= 6).length;
  const pctSuff = allGrades.length ? Math.round(suff / allGrades.length * 100) : 0;

  const stats = [
    { label: 'Alunni', value: list.length, sub: state.klass === 'all' ? 'tutte le classi' : `classe ${state.klass}` },
    { label: 'Media generale', value: fmt(media), sub: `${allGrades.length} voti` },
    { label: 'Sufficienze', value: `${pctSuff}%`, sub: `${suff}/${allGrades.length} voti ≥ 6` },
    { label: 'Insufficienze', value: allGrades.length - suff, sub: `${allGrades.length - suff}/${allGrades.length} voti sotto il 6`, fail: allGrades.length > suff },
  ];
  document.getElementById('stat-grid').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value ${s.fail ? 'is-fail' : ''}">${s.value}</div>
      <div class="stat-sub">${escHtml(s.sub)}</div>
    </div>`).join('');

  renderDashboardOggi();

  // Grafici per classe su un solo anno scolastico (la stessa etichetta "3A"
  // indica coorti diverse in anni diversi, non vanno sommate): quello del
  // filtro Anno, altrimenti l'anno in corso se ha dati, altrimenti l'ultimo
  const years = allYears(list);
  const refYear = state.year !== 'all' ? state.year
    : (years.includes(DB.currentAnno()) ? DB.currentAnno() : years[years.length - 1]);
  // classe → voti di quell'anno + verifiche (stessa identità della sezione
  // Verifiche: classe + descrizione del voto), col tipo del primo voto trovato
  const perClasse = {};
  list.forEach(s => {
    const y = s.anni?.[refYear];
    if (!y?.classe) return;
    const c = (perClasse[y.classe] ||= { voti: [], verifiche: new Map() });
    Object.entries(y.materie || {}).forEach(([materia, arr]) => arr.forEach(g => {
      c.voti.push(g.voto);
      const chiave = verificaKeyOf({ ...g, anno: refYear, materia }, y.classe);
      if (g.desc && !c.verifiche.has(chiave)) c.verifiche.set(chiave, g.tipo || 'scritto');
    }));
  });
  const classi = Object.keys(perClasse).sort((a, b) => a.localeCompare(b, 'it', { numeric: true }));
  const suffix = refYear ? ` · ${refYear}` : '';
  document.getElementById('dash-chart-media-title').textContent = 'Media per classe' + suffix;
  document.getElementById('dash-chart-verifiche-title').textContent = 'Verifiche per classe' + suffix;

  // Accanto al nome della classe; barra verde se la media è almeno 6, rossa sotto
  const vuoto = '<p class="stat-sub">Nessun voto con questi filtri.</p>';
  document.getElementById('dash-media-classi').innerHTML = classi.map(c => {
    const m = avg(perClasse[c].voti);
    return `<div class="cmp-row">
      <div class="cmp-top">${classeChipHtml(c)}<span class="voto ${gradeClass(m)}">${fmt(m)}</span></div>
      <div class="cmp-bar" aria-hidden="true"><span class="${m == null ? '' : m < 6 ? 'is-low' : 'is-ok'}" style="width:${(m || 0) * 10}%"></span></div>
    </div>`;
  }).join('') || vuoto;
  // Una casella per verifica, con l'iniziale del tipo
  document.getElementById('dash-verifiche-classi').innerHTML = classi.map(c => {
    const tipi = [...perClasse[c].verifiche.values()].sort((a, b) => ['scritto', 'orale', 'pratico'].indexOf(a) - ['scritto', 'orale', 'pratico'].indexOf(b));
    const conta = [['scritto', 'scritte'], ['orale', 'orali'], ['pratico', 'pratiche']]
      .map(([t, nome]) => [tipi.filter(x => x === t).length, nome]).filter(([n]) => n).map(([n, nome]) => `${n} ${nome}`).join(', ');
    return `<div class="cmp-row">
      <div class="cmp-top">${classeChipHtml(c)}<span>${tipi.length}</span></div>
      <div class="cmp-cells" role="img" aria-label="${escHtml(conta || 'nessuna')}">${tipi.map(t => `<span aria-hidden="true">${escHtml(t.charAt(0).toUpperCase())}</span>`).join('')}</div>
    </div>`;
  }).join('') + (classi.length ? '<p class="stat-sub cmp-key">S scritto, O orale, P pratico</p>' : vuoto);
}

function drawChart(id, config) {
  const ctx = document.getElementById(id);
  if (!ctx) return;
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart(ctx, config);
}

// ── Dashboard: griglia widget trascinabile/ridimensionabile ──────────
// Layout persistito in localStorage (preferenza di interfaccia locale,
// come il tema — non è un dato scolastico da sincronizzare via Firestore).
// Ogni widget ha una posizione (x,y = colonna/riga di partenza, 1-based)
// e una dimensione (w,h in celle) sulla griglia a DASH_COLS colonne.
// Finché l'utente non interviene, i widget restano in auto-placement
// (solo "span" impostato via data-w/data-h); entrando in modalità
// modifica la disposizione corrente viene "fissata" leggendo le posizioni
// che il browser ha già risolto, così drag/resize partono da uno stato
// esplicito e prevedibile invece che da un mix auto/manuale.
const DASH_COLS = 4;
const DASH_LAYOUT_KEY = 'sm-dashboard-layout-v2'; // v2: widget Calendario + grafici per classe

let dashLayout = null;   // { [widgetId]: {x,y,w,h} }
let dashDrag = null;     // interazione drag/resize in corso, null a riposo

function dashClamp(v, min, max) { return Math.min(Math.max(v, min), max); }

function dashLoadLayout() {
  try { return JSON.parse(localStorage.getItem(DASH_LAYOUT_KEY)) || {}; }
  catch { return {}; }
}
function dashSaveLayout() { localStorage.setItem(DASH_LAYOUT_KEY, JSON.stringify(dashLayout || {})); }

function dashWidgets() { return [...document.querySelectorAll('#dashboard-grid .dash-widget')]; }
function dashWidgetEl(id) { return document.querySelector(`#dashboard-grid .dash-widget[data-widget-id="${id}"]`); }

function dashApplyWidgetStyle(el, pos) {
  el.style.gridColumn = `${pos.x} / span ${pos.w}`;
  el.style.gridRow = `${pos.y} / span ${pos.h}`;
}

function dashRectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function dashOverlapsFor(id, rect) {
  return Object.keys(dashLayout).filter(otherId => otherId !== id && dashRectsOverlap(rect, dashLayout[otherId]));
}

// Replica l'algoritmo di auto-placement di CSS Grid (sparse, riga per
// riga) per calcolare dove finirebbe ciascun widget senza posizione
// salvata: getComputedStyle non restituisce la riga/colonna risolta per
// gli elementi in auto-placement (resta "auto"), quindi va ricostruita.
function dashComputeDefaultLayout() {
  const occupied = new Set();
  const isFree = (x, y, w, h) => {
    for (let cy = y; cy < y + h; cy++)
      for (let cx = x; cx < x + w; cx++) {
        if (cx > DASH_COLS || occupied.has(cx + ',' + cy)) return false;
      }
    return true;
  };
  const occupy = (x, y, w, h) => {
    for (let cy = y; cy < y + h; cy++)
      for (let cx = x; cx < x + w; cx++) occupied.add(cx + ',' + cy);
  };
  const layout = {};
  dashWidgets().forEach(el => {
    const w = parseInt(el.dataset.w, 10), h = parseInt(el.dataset.h, 10);
    outer:
    for (let y = 1; y < 500; y++) {
      for (let x = 1; x <= DASH_COLS - w + 1; x++) {
        if (isFree(x, y, w, h)) { layout[el.dataset.widgetId] = { x, y, w, h }; occupy(x, y, w, h); break outer; }
      }
    }
  });
  return layout;
}

// Combina la disposizione salvata (se presente) con quella predefinita
// calcolata sopra, e la fissa come stile inline esplicito sui widget.
function dashFreezeLayout() {
  const saved = dashLoadLayout();
  const defaults = dashComputeDefaultLayout();
  dashLayout = {};
  dashWidgets().forEach(el => {
    const id = el.dataset.widgetId;
    dashLayout[id] = saved[id] || defaults[id];
    dashApplyWidgetStyle(el, dashLayout[id]);
  });
}

function setDashEditMode(on) {
  const grid = document.getElementById('dashboard-grid');
  grid.classList.toggle('dash-edit-mode', on);
  const btn = document.getElementById('btn-dash-edit');
  btn.classList.toggle('active', on);
  btn.title = on ? 'Fine personalizzazione' : 'Personalizza dashboard: sposta e ridimensiona i pannelli';
  document.getElementById('btn-dash-reset').classList.toggle('hidden', !on);
  if (on) dashFreezeLayout();
}

async function dashResetLayout() {
  if (!await uiConfirm('Ripristinare la disposizione predefinita dei pannelli della dashboard?')) return;
  localStorage.removeItem(DASH_LAYOUT_KEY);
  dashLayout = dashComputeDefaultLayout();
  dashWidgets().forEach(el => dashApplyWidgetStyle(el, dashLayout[el.dataset.widgetId]));
}

function dashHighlightDropTarget(rect, id) {
  const overlapIds = dashOverlapsFor(id, rect);
  dashWidgets().forEach(w => w.classList.toggle(
    'dash-drop-target', overlapIds.length === 1 && w.dataset.widgetId === overlapIds[0]));
}

function dashBeginInteraction(e, type, el) {
  const grid = document.getElementById('dashboard-grid');
  if (!grid.classList.contains('dash-edit-mode')) return;
  e.preventDefault();
  e.stopPropagation();
  const handle = e.currentTarget;
  handle.setPointerCapture(e.pointerId);

  const gridRect = grid.getBoundingClientRect();
  // Altezza delle righe e spazi si leggono dal CSS: il trascinamento conta le
  // stesse celle che si vedono
  const cs = getComputedStyle(grid);
  const colGap = parseFloat(cs.columnGap) || 0, rowGap = parseFloat(cs.rowGap) || 0;
  const rowH = parseFloat(cs.gridAutoRows) || 90;
  const colW = (gridRect.width - colGap * (DASH_COLS - 1)) / DASH_COLS;
  const id = el.dataset.widgetId;
  const pos = dashLayout[id];
  const elRect = el.getBoundingClientRect();

  dashDrag = {
    type, id, el, handle, gridRect,
    colPitch: colW + colGap, rowPitch: rowH + rowGap,
    origX: pos.x, origY: pos.y, origW: pos.w, origH: pos.h,
    grabDX: e.clientX - elRect.left, grabDY: e.clientY - elRect.top,
    startClientX: e.clientX, startClientY: e.clientY,
    curX: pos.x, curY: pos.y, curW: pos.w, curH: pos.h,
  };
  el.classList.add(type === 'move' ? 'dash-dragging' : 'dash-resizing');

  const onMove = ev => dashOnPointerMove(ev);
  const onUp = ev => {
    dashOnPointerUp(ev);
    handle.removeEventListener('pointermove', onMove);
    handle.removeEventListener('pointerup', onUp);
    handle.removeEventListener('pointercancel', onUp);
  };
  handle.addEventListener('pointermove', onMove);
  handle.addEventListener('pointerup', onUp);
  handle.addEventListener('pointercancel', onUp);
}

function dashOnPointerMove(e) {
  if (!dashDrag) return;
  const d = dashDrag;
  const el = d.el;
  if (d.type === 'move') {
    const leftPx = e.clientX - d.grabDX - d.gridRect.left;
    const topPx = e.clientY - d.grabDY - d.gridRect.top;
    const colIdx = dashClamp(Math.round(leftPx / d.colPitch), 0, DASH_COLS - d.origW);
    const rowIdx = Math.max(0, Math.round(topPx / d.rowPitch));
    d.curX = colIdx + 1; d.curY = rowIdx + 1;
    const dxCells = d.curX - d.origX, dyCells = d.curY - d.origY;
    el.style.transform = `translate(${dxCells * d.colPitch}px, ${dyCells * d.rowPitch}px)`;
    dashHighlightDropTarget({ x: d.curX, y: d.curY, w: d.origW, h: d.origH }, d.id);
  } else {
    const dCols = Math.round((e.clientX - d.startClientX) / d.colPitch);
    const dRows = Math.round((e.clientY - d.startClientY) / d.rowPitch);
    let newW = dashClamp(d.origW + dCols, 1, DASH_COLS - d.origX + 1);
    let newH = dashClamp(d.origH + dRows, 1, 12);
    // Se il rettangolo cresciuto sconfina su un altro widget, restringe la
    // dimensione che si è allargata di più (quella "responsabile" della
    // sovrapposizione), non sempre la larghezza: altrimenti un ingombro
    // dovuto solo all'altezza farebbe collassare anche la larghezza.
    while ((newW > 1 || newH > 1) &&
           dashOverlapsFor(d.id, { x: d.origX, y: d.origY, w: newW, h: newH }).length) {
      if (newH - d.origH >= newW - d.origW && newH > 1) newH--;
      else if (newW > 1) newW--;
      else newH--;
    }
    d.curW = newW; d.curH = newH;
    dashLayout[d.id] = { x: d.origX, y: d.origY, w: newW, h: newH };
    dashApplyWidgetStyle(el, dashLayout[d.id]);
  }
}

function dashOnPointerUp() {
  if (!dashDrag) return;
  const d = dashDrag;
  const el = d.el;
  el.classList.remove('dash-dragging', 'dash-resizing');
  el.style.transform = '';
  dashWidgets().forEach(w => w.classList.remove('dash-drop-target'));

  if (d.type === 'move') {
    const rect = { x: d.curX, y: d.curY, w: d.origW, h: d.origH };
    const overlapIds = dashOverlapsFor(d.id, rect);
    if (overlapIds.length === 1) {
      const otherId = overlapIds[0];
      const otherPos = dashLayout[otherId];
      const myPos = dashLayout[d.id];
      dashLayout[otherId] = { ...otherPos, x: myPos.x, y: myPos.y };
      dashLayout[d.id] = { ...myPos, x: rect.x, y: rect.y };
      dashApplyWidgetStyle(dashWidgetEl(otherId), dashLayout[otherId]);
      dashApplyWidgetStyle(el, dashLayout[d.id]);
    } else if (overlapIds.length === 0) {
      dashLayout[d.id] = { ...dashLayout[d.id], x: rect.x, y: rect.y };
      dashApplyWidgetStyle(el, dashLayout[d.id]);
    } else {
      dashApplyWidgetStyle(el, dashLayout[d.id]); // troppe sovrapposizioni: annulla, torna alla posizione di partenza
    }
  }
  dashSaveLayout();
  dashDrag = null;
}

function dashInitGrid() {
  const grid = document.getElementById('dashboard-grid');
  if (!grid || grid.dataset.dashInit) return;
  grid.dataset.dashInit = '1';
  grid.querySelectorAll('.dash-widget-handle').forEach(handle => {
    handle.addEventListener('pointerdown', e => dashBeginInteraction(e, 'move', handle.closest('.dash-widget')));
  });
  grid.querySelectorAll('.dash-widget-resize').forEach(handle => {
    handle.addEventListener('pointerdown', e => dashBeginInteraction(e, 'resize', handle.closest('.dash-widget')));
  });
  document.getElementById('btn-dash-edit').addEventListener('click', () => setDashEditMode(!grid.classList.contains('dash-edit-mode')));
  document.getElementById('btn-dash-reset').addEventListener('click', dashResetLayout);

  // Applica subito la dimensione (span) di ciascun widget da data-w/data-h:
  // senza uno "span" esplicito ogni widget occuperebbe una sola cella
  // (comportamento di default della griglia). I widget con una posizione
  // salvata (localStorage) la ottengono per intero, fissa; gli altri restano
  // in auto-placement del browser, solo con la dimensione fissata — così la
  // disposizione personalizzata resta visibile anche dopo un ricaricamento.
  const saved = dashLoadLayout();
  grid.querySelectorAll('.dash-widget').forEach(el => {
    const pos = saved[el.dataset.widgetId];
    if (pos) dashApplyWidgetStyle(el, pos);
    else {
      el.style.gridColumn = `span ${el.dataset.w}`;
      el.style.gridRow = `span ${el.dataset.h}`;
    }
  });
}

// ── Vista Alunni ────────────────────────────────────────────────────
function renderAlunni() {
  const wrap = document.getElementById('stu-wrap');
  const empty = document.getElementById('empty-state');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('stu-groups');

  let records = filtered().map(s => ({
    s,
    nome: `${s.cognome} ${s.nome}`,
    classe: classeOf(s, state.year) || '',
    media: studentAvg(s, state.year),
    nVoti: gradesOf(s, state.year).length,
    nAnni: Object.keys(s.anni || {}).length,
  }));
  records = sortRows('alunni', records, {
    nome: r => r.nome, classe: r => r.classe, media: r => r.media, voti: r => r.nVoti, anni: r => r.nAnni,
  });

  document.getElementById('alunni-count').textContent = `${records.length} alunn${records.length === 1 ? 'o' : 'i'}`;

  const visibleIds = new Set(records.map(r => r.s.id));
  [...state.alunniSelected].forEach(id => { if (!visibleIds.has(id)) state.alunniSelected.delete(id); });
  updateAlunniBulkBar();
  const allSel = records.length > 0 && records.every(r => state.alunniSelected.has(r.s.id));
  const selAllBtn = document.getElementById('btn-alunni-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  if (!records.length) { wrap.innerHTML = ''; panel.classList.add('hidden'); groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = ''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  syncRaggruppaBtn('alunni');

  const alunnoRowHtml = r => {
    const badge = profiloBadge(r.s);
    return `
        <tr class="al-row ${state.alunniSelected.has(r.s.id) ? 'selected' : ''}" data-id="${r.s.id}">
          <td>
            <div class="al-name-cell">
                            <div class="al-name">${escHtml(r.s.cognome)} ${escHtml(r.s.nome)}</div>
            </div>
          </td>
          ${state.raggruppa.alunni ? '' : `<td class="col-hide-m">${classeChipHtml(r.classe) || '—'}</td>`}
          <td class="col-hide-m">${badge ? `<span class="profilo-badge pb-${r.s.profilo.toLowerCase()} pb-clickable" data-bes-id="${r.s.id}">${escHtml(badge)}</span>` : '<span class="stat-sub">—</span>'}</td>
          <td class=""><span class="voto ${gradeClass(r.media)}">${fmt(r.media)}</span></td>
          <td class="col-hide-m campo-cell"><span class="campo-n">${r.nVoti}</span>${campoSvg(gradesOf(r.s, state.year), false)}</td>
          <td class="col-hide-m vt-mono">${r.nAnni}</td>
        </tr>`;
  };
  const alunniThead = `
      <th class="sortable" data-sort="nome">Alunno${sortIcon('alunni', 'nome')}</th>
      ${state.raggruppa.alunni ? '' : `<th class="col-hide-m sortable" data-sort="classe">Classe${sortIcon('alunni', 'classe')}</th>`}
      <th class="col-hide-m">Profilo</th>
      <th class="sortable" data-sort="media">Media${sortIcon('alunni', 'media')}</th>
      <th class="col-hide-m sortable" data-sort="voti">Voti${sortIcon('alunni', 'voti')}</th>
      <th class="col-hide-m sortable" data-sort="anni">Anni${sortIcon('alunni', 'anni')}</th>`;
  // Raggruppato: panel/table-wrap generati in un contenitore fratello a
  // parte, non dentro quello statico reso trasparente — quello statico
  // resta con le sue regole normali, semplicemente nascosto (nessun "quasi
  // vuoto" che dà l'impressione che la tabella si sia rimpicciolita)
  let activeContainer;
  if (state.raggruppa.alunni) {
    panel.classList.add('hidden');
    groupsWrap.classList.remove('hidden');
    groupsWrap.innerHTML = groupedTablePanels(records, r => r.classe, alunniThead, alunnoRowHtml, 'alunni-table');
    activeContainer = groupsWrap;
  } else {
    panel.classList.remove('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    wrap.innerHTML = `<table class="voti-table alunni-table"><thead><tr>${alunniThead}</tr></thead><tbody>${records.map(alunnoRowHtml).join('')}</tbody></table>`;
    activeContainer = wrap;
  }

  // Click sul nome → apre la scheda; click altrove nella riga → seleziona
  // (in mobile, dove le colonne extra sono nascoste, espande la riga invece)
  activeContainer.querySelectorAll('.al-row').forEach(row => row.addEventListener('click', e => {
    const besBadge = e.target.closest('[data-bes-id]');
    if (besBadge) { goToBes(state.students.find(x => x.id === besBadge.dataset.besId)); return; }
    if (e.target.closest('.al-name-cell')) { openStudent(row.dataset.id); return; }
    if (isMobileWidth()) { toggleRowExpand(row); return; }
    const id = row.dataset.id;
    if (state.alunniSelected.has(id)) state.alunniSelected.delete(id);
    else state.alunniSelected.add(id);
    row.classList.toggle('selected');
    updateAlunniBulkBar();
    const stillAll = records.length > 0 && records.every(r => state.alunniSelected.has(r.s.id));
    const selAllBtn = document.getElementById('btn-alunni-select-all');
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(activeContainer, 'alunni', renderAlunni);
}
function updateAlunniBulkBar() {
  const bar = document.getElementById('alunni-bulk-bar');
  const n = state.alunniSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('alunni-sel-count').textContent = `${n} alunn${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
}
document.getElementById('btn-alunni-select-all').addEventListener('click', () => {
  const ids = filtered().map(s => s.id);
  const allSel = ids.length > 0 && ids.every(id => state.alunniSelected.has(id));
  if (allSel) ids.forEach(id => state.alunniSelected.delete(id));
  else ids.forEach(id => state.alunniSelected.add(id));
  renderAlunni();
});
document.getElementById('btn-alunni-elimina-bulk').addEventListener('click', async () => {
  const ids = [...state.alunniSelected];
  if (!ids.length) return;
  const nomi = ids.map(id => state.students.find(s => s.id === id)).filter(Boolean)
    .map(s => `${s.cognome} ${s.nome}`).join(', ');
  if (!await uiConfirm(`Eliminare ${ids.length} alunn${ids.length === 1 ? 'o' : 'i'} (${nomi}) e tutti i loro voti? L'azione è irreversibile.`)) return;
  try {
    for (const id of ids) await DB.remove(id);
    state.students = state.students.filter(s => !ids.includes(s.id));
    state.alunniSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Vista Classi ────────────────────────────────────────────────────
// Ogni riga è una coppia (anno, classe): la stessa etichetta ("3A") indica
// coorti diverse in anni diversi, quindi NON va mai sommata fra annate
// (altrimenti il conteggio alunni di una classe risulterebbe raddoppiato
// sommando due generazioni). Con un anno specifico selezionato si riduce
// naturalmente a una sola riga per classe, come ci si aspetta.
function renderClassi() {
  const wrap = document.getElementById('classi-wrap');
  const empty = document.getElementById('classi-empty');
  const panel = wrap.closest('.table-panel');

  const seen = new Set();
  const pairs = [];
  state.students.forEach(s => Object.entries(s.anni || {}).forEach(([anno, v]) => {
    if (!v.classe) return;
    if (state.year !== 'all' && anno !== state.year) return;
    if (state.klass !== 'all' && v.classe !== state.klass) return;
    if (state.istituto !== 'all' && DB.istitutoOf(anno, v.classe) !== state.istituto) return;
    const key = anno + '|' + v.classe;
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push({ anno, classe: v.classe });
  }));
  pairs.sort((a, b) => (a.anno === b.anno ? a.classe.localeCompare(b.classe) : b.anno.localeCompare(a.anno)));

  let filteredPairs = pairs;
  if (state.search) filteredPairs = filteredPairs.filter(p => p.classe.toLowerCase().includes(state.search));

  let records = filteredPairs.map(({ anno, classe }) => {
    const key = anno + '|' + classe;
    const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe);
    const grades = stu.flatMap(s => Object.values(s.anni[anno].materie || {}).flat().map(g => g.voto));
    return {
      anno, classe, key, stu, grades, media: avg(grades),
      voti: stu.flatMap(s => Object.values(s.anni[anno].materie || {}).flat()),
      nd: stu.filter(s => (s.profilo || 'ND') === 'ND').length,
      pdp: stu.filter(s => s.profilo === 'PDP').length,
      pei: stu.filter(s => s.profilo === 'PEI').length,
      meta: DB.getClasseMeta(anno, classe),
    };
  });
  records = sortRows('classi', records, {
    anno: r => r.anno, classe: r => r.classe, alunni: r => r.stu.length,
    nd: r => r.nd, pdp: r => r.pdp, pei: r => r.pei, media: r => r.media, voti: r => r.grades.length,
  });

  // Rimuove dalla selezione le classi non più presenti nel filtro corrente
  const visibleKeys = new Set(records.map(r => r.key));
  [...state.classiSelected].forEach(k => { if (!visibleKeys.has(k)) state.classiSelected.delete(k); });
  updateClassiBulkBar();
  document.getElementById('classi-count').textContent = `${records.length} class${records.length === 1 ? 'e' : 'i'}`;
  const allSel = records.length > 0 && records.every(r => state.classiSelected.has(r.key));
  const classiSelAllBtn = document.getElementById('btn-classi-select-all');
  classiSelAllBtn.classList.toggle('active', allSel);
  classiSelAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  if (!records.length) { wrap.innerHTML = ''; panel.classList.add('hidden'); empty.classList.remove('hidden'); return; }
  panel.classList.remove('hidden'); empty.classList.add('hidden');

  wrap.innerHTML = `
  <table class="voti-table classi-table">
    <thead><tr>
      <th class="sortable" data-sort="classe">Classe${sortIcon('classi', 'classe')}</th>
      <th class="col-hide-m sortable" data-sort="voti">Voti${sortIcon('classi', 'voti')}</th>
      <th class="sortable" data-sort="alunni">Alunni${sortIcon('classi', 'alunni')}</th>
      <th class="col-hide-m sortable" data-sort="nd">ND${sortIcon('classi', 'nd')}</th>
      <th class="col-hide-m sortable" data-sort="pdp">PDP${sortIcon('classi', 'pdp')}</th>
      <th class="col-hide-m sortable" data-sort="pei">PEI${sortIcon('classi', 'pei')}</th>
      <th class="sortable" data-sort="media">Media${sortIcon('classi', 'media')}</th>
      <th class="col-hide-m">Materie insegnate</th>
    </tr></thead>
    <tbody>
      ${records.map(r => {
        return `
        <tr class="al-row ${state.classiSelected.has(r.key) ? 'selected' : ''}" data-anno="${escHtml(r.anno)}" data-class="${escHtml(r.classe)}" data-key="${escHtml(r.key)}">
          <td>
            <div class="al-name-cell">
              <div>
                <div class="al-name"><span class="cls-block" style="${clsStyle(r.classe)}">${escHtml(r.classe)}</span></div>
                <div class="cl-sub">${metaHtml([r.meta.istituto, r.meta.indirizzo, r.anno])}</div>
                ${r.meta.materie.length ? `<div class="cl-sub cl-mat">${escHtml(r.meta.materie.join(', '))}</div>` : ''}
              </div>
            </div>
          </td>
          <td class="col-hide-m campo-cell"><span class="campo-n">${r.grades.length}</span>${campoSvg(r.voti)}</td>
          <td class="vt-mono">${r.stu.length}</td>
          <td class="col-hide-m vt-mono">${r.nd}</td>
          <td class="col-hide-m vt-mono">${r.pdp}</td>
          <td class="col-hide-m vt-mono">${r.pei}</td>
          <td class=""><span class="voto ${gradeClass(r.media)}">${fmt(r.media)}</span></td>
          <td class="col-hide-m">${r.meta.materie.length ? r.meta.materie.map(mm => `<span class="mat-chip">${escHtml(mm)}</span>`).join('') : '<span class="stat-sub">—</span>'}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;

  // Click sul nome → imposta i filtri su quella coppia (anno, classe) e va
  // alla Scheda classe; click altrove nella riga → seleziona per le azioni di gruppo
  wrap.querySelectorAll('.al-row').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('.al-name-cell')) {
      state.year = row.dataset.anno;
      state.istituto = 'all'; // altrimenti un istituto incoerente con la classe la farebbe sparire dal filtro
      state.klass = row.dataset.class;
      buildFilterBar();
      setView('classe-detail');
      return;
    }
    if (isMobileWidth()) { toggleRowExpand(row); return; }
    const key = row.dataset.key;
    if (state.classiSelected.has(key)) state.classiSelected.delete(key);
    else state.classiSelected.add(key);
    row.classList.toggle('selected');
    updateClassiBulkBar();
    const stillAll = records.length > 0 && records.every(r => state.classiSelected.has(r.key));
    const selAllBtn = document.getElementById('btn-classi-select-all');
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(wrap, 'classi', renderClassi);
}

function updateClassiBulkBar() {
  const bar = document.getElementById('classi-bulk-bar');
  const n = state.classiSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('classi-sel-count').textContent = `${n} classe${n === 1 ? '' : 'i'} selezionat${n === 1 ? 'a' : 'e'}`;
}

// Tutte le materie mai usate nel registro, più quelle già assegnate a una
// classe anche se senza voti — per proporle nel selettore "Materie insegnate"
function allMaterieNames() {
  const set = new Set();
  state.students.forEach(s => Object.values(s.anni || {}).forEach(v => Object.keys(v.materie || {}).forEach(m => set.add(m))));
  Object.values(DB.materieMapAll()).forEach(arr => arr.forEach(m => set.add(m)));
  return [...set].sort();
}
// Materie non legate a una classe specifica (es. ore di potenziamento, dove
// la classe resta vuota): proposte solo nei suggerimenti di Lezioni/Orario,
// non nel selettore "Materie insegnate" di una classe (lì non avrebbe senso)
const MATERIE_SPECIALI = ['Potenziamento'];
function materieNamesLezioni() {
  return [...new Set([...allMaterieNames(), ...MATERIE_SPECIALI])].sort();
}

// Anno scolastico successivo ("2025/26" → "2026/27")
function nextAnnoOf(anno) {
  const m = String(anno || '').match(/^(\d{4})\/(\d{2})$/);
  if (!m) return DB.currentAnno();
  const y = +m[1] + 1;
  return `${y}/${String((y + 1) % 100).padStart(2, '0')}`;
}
// Classe successiva incrementando il numero iniziale ("3A" → "4A"); null se
// già in quinta (non promuovibile oltre: presumibilmente diplomati) o se la
// classe non inizia con un numero riconoscibile
function nextClasseOf(classe) {
  const m = String(classe || '').match(/^(\d+)(.*)$/);
  if (!m) return null;
  const num = parseInt(m[1], 10);
  if (num >= 5) return null;
  return (num + 1) + m[2];
}

// ── Dettaglio classe (grafici inline nella pagina, non modale) ───────
const MESI = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
function monthLabel(ym) {
  const [y, m] = ym.split('-');
  return `${MESI[(+m || 1) - 1]} ${y}`;
}

// Punto d'ingresso chiamato dal router: mostra la scheda della classe indicata
// dai filtri Anno/Classe. Con "Tutte le classi" mostra i dati aggregati
// (rispettando comunque Anno/Istituto se specifici); serve invece scegliere
// anche l'anno se è selezionata una classe specifica ma "Tutti gli anni",
// perché la stessa etichetta ("3A") in anni diversi è una coorte diversa.
function renderClasseDetailPage() {
  const target = classeDetailTarget();
  document.getElementById('cd-empty').classList.toggle('hidden', target.mode !== 'ambiguous');
  document.getElementById('cd-content').classList.toggle('hidden', target.mode === 'ambiguous');
  if (target.mode !== 'ambiguous') renderClasseDetail(target);
}

// Alunni (con i relativi voti) nell'ambito scelto: una singola classe, oppure
// - in modalità aggregata - tutte le classi che rispettano Anno/Istituto
// I voti sono la copia con "materia" allegata (nel documento è solo la chiave
// della mappa materie, non un campo del voto): serve per il registro voti,
// che mostra la materia di ciascuna colonna nel tooltip.
function withMateria(materie) {
  return Object.entries(materie || {}).flatMap(([materia, arr]) => arr.map(g => ({ ...g, materia })));
}
function classeDetailScope(target) {
  const rows = [];
  if (target.mode === 'single') {
    const { anno, classe } = target;
    state.students.forEach(s => {
      if (s.anni?.[anno]?.classe !== classe) return;
      rows.push({ s, grades: withMateria(s.anni[anno].materie) });
    });
  } else {
    state.students.forEach(s => {
      const pairs = Object.entries(s.anni || {}).filter(([anno, v]) => v.classe
        && (state.year === 'all' || anno === state.year)
        && (state.istituto === 'all' || DB.istitutoOf(anno, v.classe) === state.istituto));
      if (!pairs.length) return;
      rows.push({ s, grades: pairs.flatMap(([, v]) => withMateria(v.materie)) });
    });
  }
  return { rows, stu: rows.map(r => r.s), grades: rows.flatMap(r => r.grades) };
}

function renderClasseDetail(target = classeDetailTarget()) {
  if (target.mode === 'ambiguous') return;
  const isAgg = target.mode === 'aggregate';
  const { rows, stu, grades } = classeDetailScope(target);

  document.getElementById('cm-title').textContent = isAgg ? 'Tutte le classi' : target.classe;
  // Con una classe sola il nome è già nel blocco colorato
  document.getElementById('cm-title').classList.toggle('sr-only', !isAgg);
  setClsBlock('cm-bars', isAgg ? null : target.classe);
  if (isAgg) {
    const parts = [state.istituto !== 'all' ? state.istituto : '', state.year !== 'all' ? state.year : 'tutti gli anni'];
    document.getElementById('cm-sub').innerHTML = metaHtml(parts);
  } else {
    const meta = DB.getClasseMeta(target.anno, target.classe);
    document.getElementById('cm-sub').innerHTML = metaHtml([meta.istituto, meta.indirizzo, target.anno]);
  }
  document.getElementById('cm-media').textContent = `${grades.length} vot${grades.length === 1 ? 'o' : 'i'}`;

  // Modifica/promozione/eliminazione richiedono una classe specifica, non un aggregato
  document.getElementById('btn-classe-modifica').classList.toggle('hidden', isAgg);
  document.getElementById('btn-classe-promuovi').classList.toggle('hidden', isAgg);
  document.getElementById('btn-classe-elimina').classList.toggle('hidden', isAgg);

  renderClasseStatCards(stu, grades);
  renderClasseCharts(target, rows, grades);
  renderClasseVotiGrid(rows, isAgg);
  renderClasseVerifiche(target, stu);
}

// Alunni, voti scritti/orali, insufficienti: stessa scala (rows/grades)
// già calcolata da classeDetailScope, nessuna interrogazione DB aggiuntiva.
function renderClasseStatCards(stu, grades) {
  const pdp = stu.filter(s => s.profilo === 'PDP').length;
  const pei = stu.filter(s => s.profilo === 'PEI').length;
  const scritti = grades.filter(g => g.tipo === 'scritto').length;
  const orali = grades.filter(g => g.tipo === 'orale').length;
  const insuff = grades.filter(g => g.voto < 6).length;
  const stats = [
    { label: 'Media', value: fmt(avg(grades.map(g => g.voto))), sub: 'di tutti i voti' },
    { label: 'Alunni', value: stu.length, sub: `${pdp} PDP, ${pei} PEI` },
    { label: 'Voti scritti', value: scritti, sub: `su ${grades.length} totali` },
    { label: 'Voti orali', value: orali, sub: `su ${grades.length} totali` },
    { label: 'Insufficienti', value: insuff, fail: insuff > 0, sub: `${grades.length ? Math.round(insuff / grades.length * 100) : 0}% dei voti` },
  ];
  document.getElementById('cd-stat-grid').innerHTML = stats.map(s => `
    <div class="stat-card">
      <div class="stat-label">${s.label}</div>
      <div class="stat-value ${s.fail ? 'is-fail' : ''}">${s.value}</div>
      <div class="stat-sub">${escHtml(s.sub)}</div>
    </div>`).join('');
}

// Registro voti: una riga per alunno, una colonna per prova. Una prova è la
// stessa di Verifiche (classe + descrizione), distinta per materia; i voti
// senza descrizione si allineano per materia, tipo e data. Un clic sulla
// testata porta quella prova in primo piano: le altre si restringono a una
// barra per voto, alta quanto il voto e rossa se è sotto il 6. Con tutte le
// classi insieme le prove non si corrispondono: lì le colonne restano numerate.
// Materia (una sola alla volta) e Tipologia filtrano solo questa tabella.
let cdGridRows = [], cdGridAgg = false; // cache non filtrata, per rigenerare quando cambia il filtro
function provaKeyOf(g) {
  return g.desc ? [g.materia, g.desc].join('§') : [g.materia, g.tipo, g.data].join('§§');
}
function renderClasseVotiGrid(rows, isAgg = cdGridAgg) {
  cdGridRows = rows; cdGridAgg = isAgg;
  const wrap = document.getElementById('cd-grid-wrap');
  const hint = document.getElementById('cd-grid-hint');

  const materie = [...new Set(rows.flatMap(r => r.grades.map(g => g.materia)))].sort();
  if (state.registroMateria !== 'all' && !materie.includes(state.registroMateria)) state.registroMateria = 'all';
  const selM = document.getElementById('cd-grid-materia');
  selM.innerHTML = '<option value="all">Tutte le materie</option>' +
    materie.map(m => `<option value="${escHtml(m)}" ${state.registroMateria === m ? 'selected' : ''}>${escHtml(m)}</option>`).join('');
  selM.value = state.registroMateria;
  document.getElementById('cd-grid-tipo').value = state.registroTipo;

  const sorted = rows.map(r => ({
    s: r.s,
    grades: r.grades.filter(g =>
      (state.registroMateria === 'all' || g.materia === state.registroMateria) &&
      (state.registroTipo === 'all' || g.tipo === state.registroTipo))
      .sort((a, b) => String(a.data).localeCompare(String(b.data))),
  })).sort((a, b) => `${a.s.cognome} ${a.s.nome}`.localeCompare(`${b.s.cognome} ${b.s.nome}`));

  // Colonne: le prove in ordine di data, oppure 1…N con tutte le classi insieme
  const prove = new Map();
  sorted.forEach(r => r.grades.forEach((g, i) => {
    const key = isAgg ? String(i + 1) : provaKeyOf(g);
    const p = prove.get(key) || { key, n: i + 1, data: g.data, materia: g.materia, tipo: g.tipo, desc: g.desc || '', voti: [], per: new Map() };
    if (g.data < p.data) p.data = g.data;
    p.voti.push(g.voto);
    // Più voti dello stesso alunno nella stessa prova: si mostrano tutti
    p.per.set(r.s.id, [...(p.per.get(r.s.id) || []), g]);
    prove.set(key, p);
  }));
  const cols = [...prove.values()];
  if (isAgg) cols.sort((a, b) => a.n - b.n); else cols.sort((a, b) => a.data.localeCompare(b.data));
  if (!cols.length) { hint.textContent = ''; wrap.innerHTML = '<p class="stat-sub">Nessun voto con questi filtri.</p>'; return; }
  const focus = !isAgg && cols.some(c => c.key === state.registroFocus) ? state.registroFocus : null;
  state.registroFocus = focus;
  // Sul telefono le colonne dei voti sono nascoste: si aprono dalla riga
  hint.innerHTML = `<span class="reg-hint-d">${isAgg ? 'Le colonne sono i voti di ogni alunno in ordine di data.'
    : focus ? 'Un clic sulla stessa prova, o Esc, riporta tutti i voti in vista.' : 'Un clic su una prova la porta in primo piano.'}</span><span class="reg-hint-m">Tocca un alunno per vedere tutti i suoi voti.</span>`;

  // Con più materie la stessa prova può comparire due volte: si aggiunge la materia
  const conMateria = state.registroMateria === 'all' && materie.length > 1;
  const titolo = c => c.desc || `${c.tipo.charAt(0).toUpperCase() + c.tipo.slice(1)}`;
  const thHtml = c => {
    if (isAgg) return `<th class="col-hide-m vt-mono">${c.n}</th>`;
    const on = c.key === focus;
    const info = [titolo(c), c.materia, fmtData(c.data)].join(' · ');
    return `<th class="col-hide-m reg-col ${on ? 'is-focus' : ''}"${on ? ' aria-sort="none"' : ''}>
      <button type="button" class="reg-head" data-prova="${escHtml(c.key)}" aria-pressed="${on}" title="${escHtml(info)}" aria-label="${escHtml(info)}">
        <span class="reg-date">${escHtml(fmtDateShort(c.data))}</span>
        ${on ? `<span class="reg-title">${escHtml(titolo(c))}</span><span class="reg-avg">${escHtml(c.materia)}, media ${fmt(avg(c.voti))}</span>` : `<span class="reg-title">${escHtml(titolo(c))}${conMateria ? `, ${escHtml(c.materia)}` : ''}</span>`}
      </button></th>`;
  };
  const tdHtml = (c, r) => {
    const gg = c.per.get(r.s.id) || [];
    const on = c.key === focus;
    const tip = gg.map(g => [fmtData(g.data), g.materia, g.desc].filter(Boolean).join(' · ')).join(' / ');
    if (!gg.length) return `<td class="col-hide-m reg-cell ${on ? 'is-focus' : ''}">${focus && !on ? '' : '–'}</td>`;
    if (focus && !on) return `<td class="col-hide-m reg-cell is-far" title="${escHtml(tip)}">${gg.map(g => `<i class="reg-tick ${g.voto < 6 ? 'is-low' : 'is-ok'}" style="height:${Math.max(1, Math.round(g.voto * 2))}px"></i>`).join('')}<span class="sr-only">${gg.map(g => fmt(g.voto)).join(', ')}</span></td>`;
    const voti = gg.map(g => `<span class="voto ${gradeClass(g.voto)}">${fmt(g.voto)}</span>`).join(' ');
    return on
      ? `<td class="col-hide-m reg-cell is-focus" title="${escHtml(tip)}"><div class="reg-focus-cell">${voti}<span class="reg-bar" aria-hidden="true"><span class="${gg[0].voto < 6 ? 'is-low' : 'is-ok'}" style="width:${gg[0].voto * 10}%"></span></span></div></td>`
      : `<td class="col-hide-m reg-cell" title="${escHtml(tip)}">${voti}</td>`;
  };

  wrap.innerHTML = `
  <table class="voti-table reg-table ${focus ? 'has-focus' : ''}">
    <thead><tr>
      <th>Alunno</th>
      ${cols.map(thHtml).join('')}
      <th>Media</th>
    </tr></thead>
    <tbody>
      ${sorted.map(r => {
        const media = avg(r.grades.map(g => g.voto));
        return `<tr>
          <td>${escHtml(r.s.cognome)} ${escHtml(r.s.nome)}</td>
          ${cols.map(c => tdHtml(c, r)).join('')}
          <td class="reg-media"><span class="voto ${gradeClass(media)}">${fmt(media)}</span></td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;
  wrap.querySelectorAll('[data-prova]').forEach(b => b.addEventListener('click', () => {
    const key = b.dataset.prova;
    setRegistroFocus(state.registroFocus === key ? null : key, key);
  }));
  // Con tante prove la tabella diventa larghissima: in mobile le colonne dei
  // singoli voti si nascondono (.col-hide-m) e la riga diventa espandibile
  wrap.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', () => {
    if (isMobileWidth()) toggleRowExpand(row);
  }));
}
function setRegistroFocus(key, focusBtn) {
  const wrap = document.getElementById('cd-grid-wrap');
  const left = wrap.scrollLeft;
  state.registroFocus = key;
  renderClasseVotiGrid(cdGridRows);
  wrap.scrollLeft = left;
  // Il pulsante premuto è stato ridisegnato: il fuoco torna lì
  const b = [...wrap.querySelectorAll('[data-prova]')].find(x => x.dataset.prova === focusBtn);
  if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || state.view !== 'classe-detail' || !state.registroFocus) return;
  if (document.querySelector('.dlg-overlay, .modal-overlay:not(.hidden)')) return;
  setRegistroFocus(null, state.registroFocus);
});
document.getElementById('cd-grid-materia').addEventListener('change', e => {
  state.registroMateria = e.target.value;
  renderClasseVotiGrid(cdGridRows);
});
document.getElementById('cd-grid-tipo').addEventListener('change', e => {
  state.registroTipo = e.target.value;
  renderClasseVotiGrid(cdGridRows);
});

function renderClasseCharts(target = classeDetailTarget(), rows, grades) {
  if (target.mode === 'ambiguous') return;
  if (!rows || !grades) ({ rows, grades } = classeDetailScope(target));
  const tc = themeColors();
  const base = {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: { legend: { display: false }, tooltip: tooltipStyle(tc) },
    scales: chartScales(tc, { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 4 } }),
  };

  // 1) Il campo: tutti i voti in ordine di data, con la media mobile
  const nomi = new Map(rows.flatMap(r => r.grades.map(g => [g, `${r.s.cognome} ${r.s.nome}`])));
  drawCampo('chart-classe-andamento', 'cd-field-note', grades, g => [nomi.get(g), g.materia].filter(Boolean).join(', '));

  // 2) Sufficienze
  document.getElementById('cd-suff').innerHTML = ratioHtml(grades);

  // 3) Distribuzione delle medie degli alunni
  const bucketsDef = [
    { label: '<5', test: v => v < 5 },
    { label: '5', test: v => v >= 5 && v < 6 },
    { label: '6', test: v => v >= 6 && v < 7 },
    { label: '7', test: v => v >= 7 && v < 8 },
    { label: '8', test: v => v >= 8 && v < 9 },
    { label: '9+', test: v => v >= 9 },
  ];
  const medieAlunni = rows
    .map(r => avg(r.grades.map(g => g.voto)))
    .filter(v => v != null);
  drawChart('chart-classe-medie', {
    type: 'bar',
    data: {
      labels: bucketsDef.map(b => b.label),
      datasets: [barsDataset(tc, bucketsDef.map(b => medieAlunni.filter(b.test).length), (_, i) => i > 1)],
    },
    options: base,
  });

  // 4) Distribuzione dei voti singoli (1..10)
  drawDistribuzione('chart-classe-dist', grades.map(g => g.voto), tc);
}
// Quanti voti per ogni valore da 1 a 10: usata anche in Verifiche e Scheda
// alunno. Le barre seguono il voto vero, non quello arrotondato: un 5,5 sta
// nella colonna del 5 e resta pieno, come in tutto il resto dell'app.
function drawDistribuzione(id, voti, tc = themeColors()) {
  const buckets = Array(11).fill(0);
  voti.forEach(v => { buckets[Math.max(1, Math.min(10, Math.floor(v)))]++; });
  drawChart(id, {
    type: 'bar',
    data: {
      labels: [...Array(10)].map((_, i) => i + 1),
      datasets: [barsDataset(tc, buckets.slice(1, 11), (_, i) => i + 1 >= 6)],
    },
    options: {
      responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle(tc), callbacks: {
        title: items => items[0].dataIndex === 9 ? 'Voto 10' : `Da ${items[0].dataIndex + 1} a ${items[0].dataIndex + 1},99`,
        label: it => `${it.raw} vot${it.raw === 1 ? 'o' : 'i'}`,
      } } },
      scales: chartScales(tc, { beginAtZero: true, ticks: { precision: 0, maxTicksLimit: 4 } }),
    },
  });
}

// Lezioni di tipo Verifica/Interrogazione (vedi lezioneTipoEffettivo) nello
// stesso ambito Anno/Classe della Scheda classe — non un'entità a sé, sono
// lezioni: il click apre la lezione stessa, come nei pannelli dashboard.
function classeDetailVerifiche(target, stu) {
  if (target.mode === 'ambiguous') return [];
  if (target.mode === 'single') {
    return DB.getLezioni(target.anno).filter(l => lezioneTipoEffettivo(l) && l.classe === target.classe).map(l => ({ ...l, anno: target.anno }));
  }
  const pairs = new Set();
  stu.forEach(s => Object.entries(s.anni || {}).forEach(([anno, v]) => {
    if (!v.classe) return;
    if (state.year !== 'all' && anno !== state.year) return;
    if (state.istituto !== 'all' && DB.istitutoOf(anno, v.classe) !== state.istituto) return;
    pairs.add(anno + '|' + v.classe);
  }));
  const out = [];
  pairs.forEach(key => {
    const [anno, classe] = key.split('|');
    out.push(...DB.getLezioni(anno).filter(l => lezioneTipoEffettivo(l) && l.classe === classe).map(l => ({ ...l, anno })));
  });
  return out;
}

function renderClasseVerifiche(target, stu, elId = 'cd-verifiche-list') {
  const items = classeDetailVerifiche(target, stu)
    .sort((a, b) => a.data === b.data ? (+a.ora || 0) - (+b.ora || 0) : b.data.localeCompare(a.data));
  const el = document.getElementById(elId);
  if (!items.length) { el.innerHTML = `<p class="stat-sub" style="padding:4px 0 8px">Nessuna verifica o interrogazione registrata.</p>`; return; }
  // A sinistra data - titolo, a destra la chip tipologia (stessa struttura
  // .dash-item-top del pannello dashboard "Prossimi appuntamenti e colloqui")
  el.innerHTML = items.map(l => {
    const tipo = lezioneTipoEffettivo(l);
    return `
    <div class="dash-item" data-anno="${escHtml(l.anno)}" data-id="${l.id}">
      <div class="dash-item-top">
        <span class="dash-item-ora">${escHtml(fmtData(l.data))}</span>
        <span class="dash-item-titolo">${escHtml(l.argomento || (tipo === 'verifica' ? 'Verifica' : 'Interrogazione'))}</span>
        <span class="mat-chip">${tipo === 'verifica' ? 'Verifica' : 'Interrogazione'}</span>
      </div>
    </div>`;
  }).join('');
  el.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () => openLezione(div.dataset.anno, div.dataset.id)));
}

document.getElementById('cm-back').addEventListener('click', () => setView('classi'));
document.getElementById('btn-classe-alunni').addEventListener('click', () => {
  const target = classeDetailTarget();
  if (target.mode === 'ambiguous') return;
  if (target.mode === 'single') state.istituto = 'all'; // altrimenti un istituto filtrato non coerente con la classe la farebbe sparire dal filtro
  buildFilterBar();
  setView('alunni');
});
document.getElementById('btn-classe-modifica').addEventListener('click', () => {
  const target = classeDetailTarget();
  if (target.mode !== 'single') return;
  openForm('classe-meta', target);
});
document.getElementById('btn-classe-elimina').addEventListener('click', async () => {
  const target = classeDetailTarget();
  if (target.mode !== 'single') return;
  const { anno, classe } = target;
  const n = state.students.filter(s => s.anni?.[anno]?.classe === classe).length;
  if (!await uiConfirm(`Eliminare la classe ${classe} (${anno})? ${n} alunn${n === 1 ? 'o verrà disiscritto' : 'i verranno disiscritti'} da quell'anno e perderanno i voti registrati in quell'anno. L'azione è irreversibile.`)) return;
  try {
    await DB.deleteClasse(anno, classe);
    state.students = await DB.all();
    state.klass = 'all';
    buildFilterBar();
    setView('classi');
  } catch (err) {
    uiAlert('Errore durante l\'eliminazione: ' + err.message);
  }
});

// ── Coordinamento: riepilogo di una classe (senza voti) + una o più
// tabelle libere, elencate a fisarmonica (nome modificabile in testata,
// clic per espandere), una riga per alunno, colonne definite dall'utente
// (checkbox/data/testo/numero) — per tracciare adempimenti/scadenze, non
// per registrare voti. Ogni cella/nome si salva da sola al cambio, niente
// pulsante "Salva" a parte.
const COORD_COL_TYPES = { checkbox: 'Casella di controllo', data: 'Data', testo: 'Testo', numero: 'Numero' };
let coordAnno = null, coordClasse = null, coordData = null; // { tables: [{id,nome,columns,values}] } della classe/anno correnti
const coordExpanded = new Set(); // id delle tabelle aperte (per tutta la sessione, non solo l'ultima visita)

function renderCoordinamento() {
  const target = classeDetailTarget();
  const ready = target.mode === 'single';
  document.getElementById('coord-empty').classList.toggle('hidden', ready);
  document.getElementById('coord-content').classList.toggle('hidden', !ready);
  if (!ready) { renderClassePick('coord-pick'); return; }

  const { anno, classe } = target;
  const { stu } = classeDetailScope(target);
  coordAnno = anno; coordClasse = classe;

  document.getElementById('coord-title').textContent = classe;
  setClsBlock('coord-bars', classe);
  const meta = DB.getClasseMeta(anno, classe);
  document.getElementById('coord-sub').innerHTML = metaHtml([meta.istituto, meta.indirizzo, anno]);

  const pdp = stu.filter(s => s.profilo === 'PDP').length;
  const pei = stu.filter(s => s.profilo === 'PEI').length;
  document.getElementById('coord-stat-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Alunni</div>
      <div class="stat-value">${stu.length}</div>
      <div class="stat-sub">${pdp} PDP, ${pei} PEI</div>
    </div>`;

  renderClasseVerifiche(target, stu, 'coord-verifiche-list');

  coordData = DB.getCoordinamento(anno, classe);
  renderCoordTables();
}

// Le classi dell'anno, da scegliere con un clic senza passare dai filtri
function renderClassePick(elId) {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const el = document.getElementById(elId);
  el.innerHTML = allClasses(state.students, anno, state.istituto).map(c => `
    <button type="button" class="pick-item" data-classe="${escHtml(c)}">
      <span class="cls-block" style="${clsStyle(c)}">${escHtml(c)}</span>
    </button>`).join('');
  el.querySelectorAll('.pick-item').forEach(b => b.addEventListener('click', () => {
    state.year = anno;
    state.klass = b.dataset.classe;
    buildFilterBar();
    renderView();
  }));
}

function coordRosterOf() { return cmRosterOf(coordAnno, coordClasse); }

async function coordPersist() {
  await DB.saveCoordinamento(coordAnno, coordClasse, coordData);
}

function renderCoordTables() {
  const list = document.getElementById('coord-tables-list');
  const stu = coordRosterOf();
  if (!coordData.tables.length) {
    list.innerHTML = '<p class="stat-sub" style="padding:4px 0">Nessuna tabella ancora: creane una con "Nuova tabella".</p>';
    return;
  }
  list.innerHTML = coordData.tables.map(t => coordTableCardHtml(t, stu)).join('');

  list.querySelectorAll('[data-toggle-table]').forEach(head => head.addEventListener('click', e => {
    if (e.target.closest('.coord-table-name') || e.target.closest('[data-rm-table]')) return;
    const id = head.dataset.toggleTable;
    if (coordExpanded.has(id)) coordExpanded.delete(id); else coordExpanded.add(id);
    renderCoordTables();
  }));
  list.querySelectorAll('.coord-table-name').forEach(inp => {
    inp.addEventListener('click', e => e.stopPropagation());
    inp.addEventListener('change', () => coordRenameTable(inp.dataset.tableId, inp.value));
  });
  list.querySelectorAll('[data-rm-table]').forEach(btn => btn.addEventListener('click', e => {
    e.stopPropagation();
    coordRemoveTable(btn.dataset.rmTable);
  }));
  list.querySelectorAll('[data-addcol-table]').forEach(btn => btn.addEventListener('click', () => coordAddColumn(btn.dataset.addcolTable)));
  list.querySelectorAll('[data-cell]').forEach(inp => inp.addEventListener('change', () => coordSetCell(inp)));
  list.querySelectorAll('.coord-col-name-input').forEach(inp => inp.addEventListener('change', () => coordRenameColumn(inp)));
  list.querySelectorAll('[data-rm-col]').forEach(el => el.addEventListener('click', () => coordRemoveColumn(el.dataset.table, el.dataset.rmCol)));
}

function coordTableCardHtml(t, stu) {
  const open = coordExpanded.has(t.id);
  return `
  <div class="coord-table-card ${open ? 'open' : ''}" data-table-id="${t.id}">
    <div class="coord-table-head" data-toggle-table="${t.id}">
      <svg class="chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
      <input class="coord-table-name" data-table-id="${t.id}" value="${escHtml(t.nome)}" placeholder="Nome tabella"/>
      <span class="stat-sub">${t.columns.length} colonn${t.columns.length === 1 ? 'a' : 'e'}</span>
      <span class="coord-table-rm" data-rm-table="${t.id}" title="Elimina tabella">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </span>
    </div>
    ${open ? coordTableBodyHtml(t, stu) : ''}
  </div>`;
}
function coordTableBodyHtml(t, stu) {
  if (!stu.length) return `<div class="coord-table-body"><p class="stat-sub">Nessun alunno in questa classe.</p></div>`;
  const thead = `
    <th>Alunno</th>
    ${t.columns.map(c => `
      <th>
        <div class="coord-col-head">
          <input class="coord-col-name-input" data-col="${c.id}" value="${escHtml(c.nome)}" title="${escHtml(COORD_COL_TYPES[c.tipo] || c.tipo)}"/>
          <span class="coord-col-rm" data-table="${t.id}" data-rm-col="${c.id}" title="Elimina colonna (perde i dati inseriti)">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </span>
        </div>
      </th>`).join('')}`;
  const rowHtml = s => {
    const v = t.values[s.id] || {};
    return `
    <tr data-sid="${s.id}">
      <td>${escHtml(s.cognome)} ${escHtml(s.nome)}</td>
      ${t.columns.map(c => `<td>${coordCellHtml(t.id, c, v[c.id])}</td>`).join('')}
    </tr>`;
  };
  return `
    <div class="coord-table-body">
      <div class="coord-addcol">
        <select class="vf-input" data-newcol-type="${t.id}">
          ${Object.entries(COORD_COL_TYPES).map(([k, l]) => `<option value="${k}">${escHtml(l)}</option>`).join('')}
        </select>
        <button class="btn-ghost" data-addcol-table="${t.id}" type="button">+ Colonna</button>
      </div>
      <div class="table-wrap"><table class="voti-table coord-table"><thead><tr>${thead}</tr></thead><tbody>${stu.map(rowHtml).join('')}</tbody></table></div>
    </div>`;
}
function coordCellHtml(tableId, col, value) {
  const id = `data-table="${tableId}" data-cell="${col.id}"`;
  if (col.tipo === 'checkbox') return `<input type="checkbox" ${id} ${value ? 'checked' : ''}/>`;
  if (col.tipo === 'data') return `<input type="date" ${id} value="${escHtml(value || '')}"/>`;
  if (col.tipo === 'numero') return `<input type="number" ${id} value="${escHtml(value ?? '')}"/>`;
  return `<input type="text" ${id} value="${escHtml(value || '')}"/>`;
}
async function coordSetCell(inp) {
  const table = coordData.tables.find(t => t.id === inp.dataset.table);
  if (!table) return;
  const sid = inp.closest('tr').dataset.sid;
  const val = inp.type === 'checkbox' ? inp.checked : inp.value;
  (table.values[sid] ||= {})[inp.dataset.cell] = val;
  await coordPersist();
}
async function coordAddColumn(tableId) {
  const table = coordData.tables.find(t => t.id === tableId);
  if (!table) return;
  const tipo = document.querySelector(`[data-newcol-type="${tableId}"]`).value;
  const n = table.columns.length + 1;
  table.columns.push({ id: DB.uid(), tipo, nome: `Colonna ${n}` });
  await coordPersist();
  coordExpanded.add(tableId);
  renderCoordTables();
  // Il nome è appena stato inserito: seleziona subito il testo nell'intestazione
  // appena creata, pronto per essere sovrascritto digitando (niente input separato prima)
  const newInput = document.querySelector(`.coord-col-name-input[data-col="${table.columns[table.columns.length - 1].id}"]`);
  if (newInput) { newInput.focus(); newInput.select(); }
}
async function coordRenameColumn(inp) {
  const th = inp.closest('th');
  const rmBtn = th.querySelector('[data-rm-col]');
  const table = coordData.tables.find(t => t.id === rmBtn.dataset.table);
  const col = table?.columns.find(c => c.id === inp.dataset.col);
  if (!col) return;
  col.nome = inp.value.trim() || col.nome;
  inp.value = col.nome;
  await coordPersist();
}
async function coordRemoveColumn(tableId, colId) {
  const table = coordData.tables.find(t => t.id === tableId);
  if (!table) return;
  const col = table.columns.find(c => c.id === colId);
  if (!col) return;
  if (!await uiConfirm(`Eliminare la colonna "${col.nome}"? I dati inseriti in questa colonna andranno persi.`)) return;
  table.columns = table.columns.filter(c => c.id !== colId);
  Object.values(table.values).forEach(v => { delete v[colId]; });
  await coordPersist();
  renderCoordTables();
}
async function coordRenameTable(tableId, value) {
  const table = coordData.tables.find(t => t.id === tableId);
  if (!table) return;
  table.nome = value.trim() || table.nome;
  await coordPersist();
  renderCoordTables();
}
async function coordRemoveTable(tableId) {
  const table = coordData.tables.find(t => t.id === tableId);
  if (!table) return;
  if (!await uiConfirm(`Eliminare la tabella "${table.nome}"? Tutti i dati inseriti andranno persi.`)) return;
  coordData.tables = coordData.tables.filter(t => t.id !== tableId);
  coordExpanded.delete(tableId);
  await coordPersist();
  renderCoordTables();
}
document.getElementById('coord-back').addEventListener('click', () => setView('classi'));
document.getElementById('coord-add-table-btn').addEventListener('click', async () => {
  const n = coordData.tables.length + 1;
  const id = DB.uid();
  coordData.tables.push({ id, nome: `Tabella ${n}`, columns: [], values: {} });
  coordExpanded.add(id);
  await coordPersist();
  renderCoordTables();
  const newInput = document.querySelector(`.coord-table-name[data-table-id="${id}"]`);
  if (newInput) { newInput.focus(); newInput.select(); }
});

// ── Progettazione: Progetti/Educazione civica/CLIL di tutte le classi
// (dell'anno in filtro), affiancate in colonne o in elenco, per un colpo d'occhio
// d'insieme — testo libero, salvataggio automatico al blur di ogni campo
const PROG_FIELDS = [
  { key: 'progetti', label: 'Progetti' },
  { key: 'educazioneCivica', label: 'Educazione civica' },
  { key: 'clil', label: 'CLIL' },
];
function renderProgettazione() {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const classi = allClasses(state.students, anno, state.istituto);
  document.getElementById('progettazione-info').textContent =
    `Anno ${anno}${state.year === 'all' ? ' (imposta il filtro Anno in alto per cambiarlo)' : ''}`;
  document.getElementById('progettazione-empty').classList.toggle('hidden', !!classi.length);
  const board = document.getElementById('progettazione-board');
  const elenco = document.getElementById('progettazione-elenco');
  const inElenco = state.progView === 'elenco';
  document.querySelectorAll('#prog-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.pv === state.progView));
  board.classList.toggle('hidden', inElenco);
  elenco.classList.toggle('hidden', !inElenco);
  board.innerHTML = ''; elenco.innerHTML = '';
  if (!classi.length) return;
  const campo = (classe, f, data) => `<textarea class="vf-input prog-field" data-classe="${escHtml(classe)}" data-field="${f.key}" placeholder="—" aria-label="${f.label}, ${escHtml(classe)}">${escHtml(data[f.key] || '')}</textarea>`;
  if (inElenco) {
    elenco.innerHTML = `
    <table class="voti-table prog-table">
      <thead><tr><th>Classe</th>${PROG_FIELDS.map(f => `<th>${f.label}</th>`).join('')}</tr></thead>
      <tbody>${classi.map(classe => {
        const data = DB.getProgettazione(anno, classe);
        return `<tr><td>${classeChipHtml(classe)}</td>${PROG_FIELDS.map(f => `<td data-label="${f.label}">${campo(classe, f, data)}</td>`).join('')}</tr>`;
      }).join('')}</tbody>
    </table>`;
  } else {
  board.innerHTML = classi.map(classe => {
    const data = DB.getProgettazione(anno, classe);
    return `
    <div class="prog-col">
      <h3 class="prog-col-head"><span class="cls-block" style="${clsStyle(classe)}">${escHtml(classe)}</span></h3>
      ${PROG_FIELDS.map(f => `
        <label class="vf-label">${f.label}
          ${campo(classe, f, data)}
        </label>`).join('')}
    </div>`;
  }).join('');
  }
  (inElenco ? elenco : board).querySelectorAll('.prog-field').forEach(ta => ta.addEventListener('change', async () => {
    const classe = ta.dataset.classe;
    const current = DB.getProgettazione(anno, classe);
    const updated = { ...current, [ta.dataset.field]: ta.value.trim() };
    try { await DB.saveProgettazione(anno, classe, updated); }
    catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
  }));
}

document.querySelectorAll('#prog-view-toggle .seg-btn').forEach(b => b.addEventListener('click', () => {
  state.progView = b.dataset.pv;
  renderProgettazione();
}));

// ── Promozione classe (singola e di gruppo) ──────────────────────────
const promoOverlay = document.getElementById('promo-overlay');
let promoTargets = null; // [{anno, classe, nextAnno, nextClasse}] in attesa di conferma

function closePromo() { promoOverlay.classList.add('hidden'); promoTargets = null; }
document.getElementById('promo-close').addEventListener('click', closePromo);
document.getElementById('promo-cancel').addEventListener('click', closePromo);

// Promozione di una singola classe: mostra l'elenco alunni con checkbox "non promosso"
function openPromoSingola(anno, classe) {
  const nextClasse = nextClasseOf(classe);
  if (!nextClasse) {
    uiAlert(`"${classe}" è già una quinta (o la classe non inizia con un numero): non può essere promossa oltre. Gli alunni probabilmente si diplomano.`);
    return;
  }
  const nextAnno = nextAnnoOf(anno);
  const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe)
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));

  document.getElementById('promo-title').textContent = `Promuovi ${classe} (${anno} → ${nextAnno})`;
  document.getElementById('promo-body').innerHTML = `
    <p class="modal-desc">${classe} diventa <b>${escHtml(nextClasse)}</b> in ${escHtml(nextAnno)}. Segna chi non è stato promosso: non verrà iscritto da nessuna parte (resta così com'è, se ne occuperà quando l'anno prossimo esisterà davvero).</p>
    <div class="mc-list">
      ${stu.length ? stu.map(x => `
        <label class="mc-chk">
          <input type="checkbox" class="promo-np" value="${x.id}"/>
          <span>${escHtml(x.cognome)} ${escHtml(x.nome)}</span>
        </label>`).join('') : '<p class="stat-sub">Nessun alunno in questa classe.</p>'}
    </div>`;

  promoTargets = [{ anno, classe, nextAnno, nextClasse, single: true }];
  promoOverlay.classList.remove('hidden');
}

// Promozione di gruppo: tutti promossi (nessuna selezione di ripetenti),
// classi non promuovibili (già quinte) vengono saltate con avviso
function openPromoBulk(pairs) {
  const targets = [];
  const skipped = [];
  pairs.forEach(({ anno, classe }) => {
    const nextClasse = nextClasseOf(classe);
    if (!nextClasse) { skipped.push(classe); return; }
    targets.push({ anno, classe, nextAnno: nextAnnoOf(anno), nextClasse });
  });
  if (!targets.length) { uiAlert('Nessuna delle classi selezionate può essere promossa (già quinte).'); return; }

  document.getElementById('promo-title').textContent = `Promuovi ${targets.length} class${targets.length === 1 ? 'e' : 'i'}`;
  document.getElementById('promo-body').innerHTML = `
    <p class="modal-desc">Tutti gli alunni delle classi selezionate verranno promossi (nessuna gestione di eventuali non promossi in blocco: usa la promozione singola per quello).</p>
    <div class="mc-list">
      ${targets.map(t => `<div class="mc-chk" style="cursor:default"><span>${escHtml(t.classe)} → ${escHtml(t.nextClasse)} (${escHtml(t.anno)} → ${escHtml(t.nextAnno)})</span></div>`).join('')}
    </div>
    ${skipped.length ? `<p class="stat-sub" style="margin-top:8px">Saltate (già quinte): ${skipped.map(escHtml).join(', ')}</p>` : ''}`;

  promoTargets = targets;
  promoOverlay.classList.remove('hidden');
}

document.getElementById('promo-confirm').addEventListener('click', async () => {
  if (!promoTargets || !promoTargets.length) return;
  const btn = document.getElementById('promo-confirm');
  btn.disabled = true;
  try {
    let totale = 0;
    for (const t of promoTargets) {
      const nonPromossi = t.single
        ? new Set([...document.querySelectorAll('.promo-np:checked')].map(i => i.value))
        : new Set();
      totale += await DB.promuoviClasse(t.anno, t.classe, t.nextAnno, t.nextClasse, nonPromossi);
    }
    state.students = await DB.all();
    closePromo();
    state.classiSelected.clear();
    renderAll();
    uiAlert(`Promossi ${totale} alunni.`);
  } catch (err) {
    uiAlert('Errore durante la promozione: ' + err.message);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('btn-classe-promuovi').addEventListener('click', () => {
  const target = classeDetailTarget();
  if (target.mode !== 'single') return;
  openPromoSingola(target.anno, target.classe);
});

// Chiavi "anno|classe" attualmente visibili in tabella (stessi filtri di renderClassi)
function classiVisibleKeys() {
  const seen = new Set();
  state.students.forEach(s => Object.entries(s.anni || {}).forEach(([anno, v]) => {
    if (!v.classe) return;
    if (state.year !== 'all' && anno !== state.year) return;
    if (state.klass !== 'all' && v.classe !== state.klass) return;
    if (state.istituto !== 'all' && DB.istitutoOf(anno, v.classe) !== state.istituto) return;
    const key = anno + '|' + v.classe;
    if (state.search && !v.classe.toLowerCase().includes(state.search)) return;
    seen.add(key);
  }));
  return [...seen];
}
document.getElementById('btn-classi-select-all').addEventListener('click', () => {
  const keys = classiVisibleKeys();
  const allSel = keys.length > 0 && keys.every(k => state.classiSelected.has(k));
  if (allSel) keys.forEach(k => state.classiSelected.delete(k));
  else keys.forEach(k => state.classiSelected.add(k));
  renderClassi();
});

// ── Azioni di gruppo sulle classi (tabella) ──────────────────────────
document.getElementById('btn-classi-promuovi-bulk').addEventListener('click', () => {
  const pairs = [...state.classiSelected].map(k => { const [anno, classe] = k.split('|'); return { anno, classe }; });
  if (!pairs.length) return;
  openPromoBulk(pairs);
});
document.getElementById('btn-classi-elimina-bulk').addEventListener('click', async () => {
  const pairs = [...state.classiSelected].map(k => { const [anno, classe] = k.split('|'); return { anno, classe }; });
  if (!pairs.length) return;
  if (!await uiConfirm(`Eliminare ${pairs.length} class${pairs.length === 1 ? 'e' : 'i'} (${pairs.map(p => `${p.classe} ${p.anno}`).join(', ')})? Gli alunni verranno disiscritti e perderanno i voti di quegli anni. L'azione è irreversibile.`)) return;
  try {
    for (const p of pairs) await DB.deleteClasse(p.anno, p.classe);
    state.students = await DB.all();
    state.classiSelected.clear();
    renderAll();
  } catch (err) {
    uiAlert('Errore durante l\'eliminazione: ' + err.message);
  }
});

// ── Vista Voti ──────────────────────────────────────────────────────
function votiRows() {
  const rows = [];
  filteredNoSearch().forEach(s =>
    gradesOf(s, state.year).forEach(g => rows.push({ s, g })));
  let list = rows;
  if (state.filtroDa) list = list.filter(r => r.g.data >= state.filtroDa);
  if (state.filtroA) list = list.filter(r => r.g.data <= state.filtroA);
  if (!state.search) return list;
  return list.filter(r =>
    `${r.s.nome} ${r.s.cognome} ${classeOf(r.s, r.g.anno)} ${r.g.materia} ${r.g.desc || ''} ${r.g.anno}`
      .toLowerCase().includes(state.search));
}

function votiRowKey(s, g) { return `${s.id}|${g.anno}|${g.materia}|${g.id}`; }

async function inlineUpdateGrade(sid, anno, materia, gradeId, field, value) {
  const s = state.students.find(x => x.id === sid);
  const g = s?.anni?.[anno]?.materie?.[materia]?.find(x => x.id === gradeId);
  if (!s || !g) return;
  // editGrade ricostruisce il voto da zero: serve passare tutti i campi, non solo quello cambiato
  const attrs = { voto: g.voto, data: g.data, tipo: g.tipo, desc: g.desc, commento: g.commento };
  if (field === 'voto') {
    const v = parseVotoArgo(value);
    if (!Number.isFinite(v)) { uiAlert('Voto non valido.'); renderAll(); return; }
    attrs.voto = v;
  } else {
    attrs[field] = value;
  }
  try {
    DB.editGrade(s, anno, materia, gradeId, anno, materia, attrs);
    await DB.put(s);
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
}

function renderVoti() {
  const wrap = document.getElementById('voti-wrap');
  const empty = document.getElementById('voti-empty');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('voti-groups');
  const rows = sortRows('voti', votiRows(), {
    data: r => r.g.data, alunno: r => `${r.s.cognome} ${r.s.nome}`,
    classe: r => classeOf(r.s, r.g.anno) || '', materia: r => r.g.materia,
    voto: r => r.g.voto, tipo: r => r.g.tipo,
  });
  document.getElementById('voti-count').textContent = `${rows.length} voti`;
  document.querySelectorAll('#voti-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.vv === state.votiView));
  document.querySelector('.btn-raggruppa[data-rg="voti"]').classList.toggle('hidden', state.votiView === 'prove');

  const visibleKeys = new Set(rows.map(({ s, g }) => votiRowKey(s, g)));
  [...state.votiSelected].forEach(k => { if (!visibleKeys.has(k)) state.votiSelected.delete(k); });
  updateVotiBulkBar();
  const allSel = rows.length > 0 && rows.every(({ s, g }) => state.votiSelected.has(votiRowKey(s, g)));
  const votiSelAllBtn = document.getElementById('btn-voti-select-all');
  votiSelAllBtn.classList.toggle('active', allSel);
  votiSelAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  if (!rows.length) {
    wrap.innerHTML = ''; panel.classList.add('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    document.getElementById('voti-prove').innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');
  syncRaggruppaBtn('voti');
  const proveWrap = document.getElementById('voti-prove');
  const perProva = state.votiView === 'prove';
  proveWrap.classList.toggle('hidden', !perProva);
  if (!perProva) proveWrap.innerHTML = '';

  const votoRowHtml = ({ s, g }) => {
    const key = votiRowKey(s, g);
    const classe = classeOf(s, g.anno) || '';
    return `
      <tr class="row-selectable ${state.votiSelected.has(key) ? 'selected' : ''}" data-key="${escHtml(key)}" data-sid="${s.id}" data-anno="${escHtml(g.anno)}" data-mat="${escHtml(g.materia)}" data-gid="${g.id}">
        <td><input type="date" class="vf-input voti-field" data-f="data" value="${escHtml(g.data)}"/></td>
        <td class="vt-stu" data-open="${s.id}">${escHtml(s.cognome)} ${escHtml(s.nome)}</td>
        <td class="col-hide-m">${classeChipHtml(classe) || '—'}</td>
        <td>${escHtml(g.materia)}</td>
        <td><input class="vf-input voti-field ${gradeClass(g.voto)}" data-f="voto" list="voto-list" value="${fmt(g.voto)}" aria-label="Voto"/></td>
        <td class="col-hide-m">
          <select class="vf-input voti-field" data-f="tipo">
            <option value="scritto" ${g.tipo === 'scritto' ? 'selected' : ''}>Scritto</option>
            <option value="orale" ${g.tipo === 'orale' ? 'selected' : ''}>Orale</option>
            <option value="pratico" ${g.tipo === 'pratico' ? 'selected' : ''}>Pratico</option>
          </select>
        </td>
        <td class="col-hide-m"><input class="vf-input voti-field" data-f="desc" value="${escHtml(g.desc || '')}" title="${escHtml(g.commento || '')}"/></td>
      </tr>`;
  };
  const votiThead = `
      <th class="sortable" data-sort="data">Data${sortIcon('voti', 'data')}</th>
      <th class="sortable" data-sort="alunno">Alunno${sortIcon('voti', 'alunno')}</th>
      <th class="col-hide-m sortable" data-sort="classe">Classe${sortIcon('voti', 'classe')}</th>
      <th class="sortable" data-sort="materia">Materia${sortIcon('voti', 'materia')}</th>
      <th class="sortable" data-sort="voto">Voto${sortIcon('voti', 'voto')}</th>
      <th class="col-hide-m sortable" data-sort="tipo">Tipo${sortIcon('voti', 'tipo')}</th>
      <th class="col-hide-m">Descrizione</th>`;
  let activeContainer;
  if (perProva) {
    panel.classList.add('hidden'); wrap.innerHTML = '';
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    proveWrap.innerHTML = votiProveHtml(rows);
    activeContainer = proveWrap;
  } else if (state.raggruppa.voti) {
    panel.classList.add('hidden');
    groupsWrap.classList.remove('hidden');
    groupsWrap.innerHTML = groupedTablePanels(rows, r => classeOf(r.s, r.g.anno), votiThead, votoRowHtml);
    activeContainer = groupsWrap;
  } else {
    panel.classList.remove('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    wrap.innerHTML = `<table class="voti-table"><thead><tr>${votiThead}</tr></thead><tbody>${rows.map(votoRowHtml).join('')}</tbody></table>`;
    activeContainer = wrap;
  }

  activeContainer.querySelectorAll('.voti-field').forEach(inp => inp.addEventListener('change', () => {
    const row = inp.closest('[data-key]');
    const { sid, anno, mat, gid } = row.dataset;
    inlineUpdateGrade(sid, anno, mat, gid, inp.dataset.f, inp.value);
  }));

  // Click sul nome alunno → apre la scheda; click altrove nella riga (fuori
  // da campi inline/bottoni) → seleziona per le azioni di gruppo
  activeContainer.querySelectorAll('[data-key]').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('.vt-stu')) { openStudent(row.dataset.sid); return; }
    if (e.target.closest('.voti-field')) return;
    if (isMobileWidth() && row.tagName === 'TR') { toggleRowExpand(row); return; }
    const key = row.dataset.key;
    if (state.votiSelected.has(key)) state.votiSelected.delete(key);
    else state.votiSelected.add(key);
    row.classList.toggle('selected');
    updateVotiBulkBar();
    const stillAll = rows.length > 0 && rows.every(({ s, g }) => state.votiSelected.has(votiRowKey(s, g)));
    const votiSelAllBtn = document.getElementById('btn-voti-select-all');
    votiSelAllBtn.classList.toggle('active', stillAll);
    votiSelAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(activeContainer, 'voti', renderVoti);
}
// Voti per prova: data, classe, materia e tipo si leggono una volta sola nella
// testata, sotto restano solo alunno e voto. Le prove più recenti vengono
// prima. Data, tipo e descrizione di un voto si cambiano in Elenco, oppure
// selezionandolo e premendo Modifica.
const PROVE_PER_PAGINA = 20;
function votiProveHtml(rows) {
  const map = new Map();
  rows.forEach(r => {
    const classe = classeOf(r.s, r.g.anno) || '';
    const key = [r.g.anno, classe, provaKeyOf(r.g)].join('|');
    const p = map.get(key) || { key, classe, anno: r.g.anno, materia: r.g.materia, tipo: r.g.tipo, desc: r.g.desc || '', date: new Set(), rows: [] };
    p.date.add(r.g.data);
    p.rows.push(r);
    map.set(key, p);
  });
  const prove = [...map.values()].map(p => ({ ...p, date: [...p.date].sort() }))
    .sort((a, b) => String(b.date[b.date.length - 1]).localeCompare(String(a.date[a.date.length - 1])) || a.classe.localeCompare(b.classe));
  const pageKey = 'voti-prove';
  const pages = Math.max(1, Math.ceil(prove.length / PROVE_PER_PAGINA));
  const page = Math.min(state.groupPage[pageKey] || 0, pages - 1);
  const shown = prove.slice(page * PROVE_PER_PAGINA, (page + 1) * PROVE_PER_PAGINA);
  return shown.map(p => {
    const voti = p.rows.map(r => r.g.voto);
    const giorni = p.date.map(fmtData);
    const tipo = p.tipo.charAt(0).toUpperCase() + p.tipo.slice(1);
    return `
    <section class="prova">
      <header class="prova-head">
        ${classeChipHtml(p.classe)}
        <h3 class="prova-title">${escHtml(p.desc || tipo)}</h3>
        <p class="stat-sub">${escHtml([p.materia, p.desc ? tipo.toLowerCase() : ''].filter(Boolean).join(', '))}</p>
        <p class="stat-sub">${escHtml(giorni.length > 1 ? `${giorni[0]} – ${giorni[giorni.length - 1]}` : giorni[0])}</p>
        <p class="prova-avg"><span class="voto ${gradeClass(avg(voti))}">${fmt(avg(voti))}</span> ${voti.length > 1 ? `media di ${voti.length}` : '1 voto'}</p>
      </header>
      <div class="prova-grid">
        ${p.rows.sort((a, b) => `${a.s.cognome} ${a.s.nome}`.localeCompare(`${b.s.cognome} ${b.s.nome}`)).map(({ s, g }) => {
          const key = votiRowKey(s, g);
          return `<div class="prova-cell row-selectable ${state.votiSelected.has(key) ? 'selected' : ''}" data-key="${escHtml(key)}" data-sid="${s.id}" data-anno="${escHtml(g.anno)}" data-mat="${escHtml(g.materia)}" data-gid="${g.id}" title="${escHtml([fmtData(g.data), g.commento].filter(Boolean).join(' · '))}">
            <span class="vt-stu">${escHtml(s.cognome)} ${escHtml(s.nome)}</span>
            <input class="vf-input voti-field ${gradeClass(g.voto)}" data-f="voto" list="voto-list" value="${fmt(g.voto)}" aria-label="Voto di ${escHtml(s.cognome)} ${escHtml(s.nome)}"/>
          </div>`;
        }).join('')}
      </div>
    </section>`;
  }).join('') + (pages > 1 ? groupPagerHtml(pageKey, page, pages) : '');
}
document.querySelectorAll('#voti-view-toggle .seg-btn').forEach(b => b.addEventListener('click', () => {
  state.votiView = b.dataset.vv;
  renderVoti();
}));
function updateVotiBulkBar() {
  const bar = document.getElementById('voti-bulk-bar');
  const n = state.votiSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('voti-sel-count').textContent = `${n} vot${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
}
document.getElementById('btn-voti-select-all').addEventListener('click', () => {
  const keys = votiRows().map(({ s, g }) => votiRowKey(s, g));
  const allSel = keys.length > 0 && keys.every(k => state.votiSelected.has(k));
  if (allSel) keys.forEach(k => state.votiSelected.delete(k));
  else keys.forEach(k => state.votiSelected.add(k));
  renderVoti();
});
document.getElementById('btn-voti-elimina-bulk').addEventListener('click', async () => {
  const keys = [...state.votiSelected];
  if (!keys.length) return;
  if (!await uiConfirm(`Eliminare ${keys.length} vot${keys.length === 1 ? 'o' : 'i'}? L'azione è irreversibile.`)) return;
  try {
    const bySid = new Map();
    keys.forEach(k => {
      const [sid, anno, materia, gid] = k.split('|');
      if (!bySid.has(sid)) bySid.set(sid, []);
      bySid.get(sid).push({ anno, materia, gid });
    });
    const changed = [];
    for (const [sid, items] of bySid) {
      const s = state.students.find(x => x.id === sid);
      if (!s) continue;
      items.forEach(({ anno, materia, gid }) => DB.removeGrade(s, anno, materia, gid));
      changed.push(s);
    }
    await DB.putMany(changed);
    state.votiSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Verifiche: valutazione (griglia) + analisi (statistiche), unite ─────
// Una verifica è identificata da anno, classe, materia e descrizione: ogni
// alunno può averla svolta in una data diversa (assenti, recuperi), quindi la
// data non fa parte della chiave ma è un campo per alunno nella griglia. Senza
// la materia, due prove con lo stesso titolo finirebbero insieme, con una media
// falsa e un salvataggio che scrive i voti dell'una su quelli dell'altra.
function verificaKeyOf(g, classe) {
  return [g.anno || '', classe || '', g.materia || '', g.desc].join('§');
}
function verificaGroups() {
  const map = new Map();
  filteredNoSearch().forEach(s => gradesOf(s, state.year).forEach(g => {
    if (!g.desc) return;
    const classe = classeOf(s, g.anno) || '';
    const key = verificaKeyOf(g, classe);
    if (!map.has(key)) map.set(key, { key, desc: g.desc, data: g.data, anno: g.anno, classe, materia: g.materia, rows: [] });
    const grp = map.get(key);
    if (g.data < grp.data) grp.data = g.data; // data rappresentativa = la più vecchia tra gli alunni
    grp.rows.push({ s, g });
  }));
  return [...map.values()].sort((a, b) => b.data.localeCompare(a.data));
}

// Punto d'ingresso della vista: mostra il select "nuova vs precedente".
// La griglia di valutazione/inserimento resta sempre visibile: scegliendo
// una verifica già salvata viene ricaricata lì (dati precompilati, stessi
// alunni) così si può correggere non solo guardare i grafici; scegliendo
// "+ Nuova verifica" la griglia riparte vuota.
function renderVerifiche() {
  const groups = verificaGroups();
  if (state.vfSelectedKey && !groups.some(g => g.key === state.vfSelectedKey)) state.vfSelectedKey = null;

  const sel = document.getElementById('vf-select');
  document.getElementById('vf-count').textContent = `${groups.length} verific${groups.length === 1 ? 'a' : 'he'}`;
  sel.innerHTML = '<option value="">+ Nuova verifica</option>' +
    groups.map(g => `<option value="${escHtml(g.key)}" ${state.vfSelectedKey === g.key ? 'selected' : ''}>${escHtml([g.classe || '—', g.desc, g.materia, fmtData(g.data)].filter(Boolean).join(', '))} (${g.rows.length} vot${g.rows.length === 1 ? 'o' : 'i'})</option>`).join('');
  sel.value = state.vfSelectedKey || '';
  // Lo stesso elenco accanto alla verifica: il CSS lo mostra solo se c'è spazio,
  // altrimenti resta il menu a tendina
  const vfList = document.getElementById('vf-list');
  vfList.innerHTML = groups.map(g => `
    <button type="button" class="vf-item" data-vf="${escHtml(g.key)}" aria-pressed="${state.vfSelectedKey === g.key}">
      <span class="vf-item-top">${classeChipHtml(g.classe)}<span>${escHtml(fmtData(g.data))}</span></span>
      <span class="vf-item-title">${escHtml(g.desc)}</span>
      <span class="vf-item-sub"><span>${escHtml([g.materia, state.year === 'all' ? g.anno : ''].filter(Boolean).join(', '))}</span><span>media ${fmt(avg(g.rows.map(r => r.g.voto)))}</span></span>
    </button>`).join('') || '<p class="stat-sub">Nessuna verifica salvata con questi filtri.</p>';
  vfList.querySelectorAll('[data-vf]').forEach(b => b.addEventListener('click', () => {
    selectVerifica(b.dataset.vf);
    // L'elenco è stato ridisegnato: il fuoco torna sulla verifica scelta
    [...vfList.querySelectorAll('[data-vf]')].find(x => x.dataset.vf === state.vfSelectedKey)?.focus({ preventScroll: true });
  }));

  const group = state.vfSelectedKey ? groups.find(g => g.key === state.vfSelectedKey) : null;
  document.getElementById('vf-analisi-mode').classList.toggle('hidden', !group);
  if (group) renderVerificaAnalisi(group);
  renderValutazioneVerifica();
}
document.getElementById('vf-select').addEventListener('change', e => selectVerifica(e.target.value));
document.getElementById('vf-new').addEventListener('click', () => selectVerifica(null));
function selectVerifica(key) {
  state.vfSelectedKey = key || null;
  if (state.vfSelectedKey) {
    const group = verificaGroups().find(g => g.key === state.vfSelectedKey);
    if (group) loadVerificaIntoVV(group);
  } else {
    vvState = newVVState();
    document.getElementById('vv-titolo').value = '';
  }
  renderVerifiche();
}

// Ricostruisce lo stato di modifica (esercizi, percentuali, griglia) a
// partire dai voti già salvati di una verifica, e allinea Anno/Classe ai
// filtri in alto (la griglia mostra gli alunni di quella classe/anno)
// Una riga per alunno: il suo voto più recente fra quelli della prova
function verificaRigheEditabili(group) {
  const per = new Map();
  [...group.rows].sort((a, b) => String(a.g.data).localeCompare(String(b.g.data))).forEach(r => per.set(r.s.id, r));
  return [...per.values()];
}
// Il voto da aggiornare: quello caricato, altrimenti il più recente
function verificaVotoEsistente(group, s) {
  if (!group) return undefined;
  const caricato = vvState.gradeId?.[s.id];
  return (group.rows.find(r => r.s.id === s.id && r.g.id === caricato)
    || verificaRigheEditabili(group).find(r => r.s.id === s.id))?.g;
}
function loadVerificaIntoVV(group) {
  vvState = newVVState();
  const sample = group.rows.find(r => r.g.verificaEsercizi?.length) || group.rows[0];
  const esArr = sample?.g.verificaEsercizi || [];
  vvState.esercizi = esArr.map(e => ({ id: DB.uid(), max: e.max || 0 }));

  // Se un alunno ha più voti con lo stesso titolo si lavora sul più recente, e
  // si ricorda quale: il salvataggio deve aggiornare proprio quel voto
  vvState.gradeId = {};
  verificaRigheEditabili(group).forEach(({ s, g }) => {
    vvState.gradeId[s.id] = g.id;
    if (g.verificaPercentuali) {
      vvState.percentuali[s.id] = {};
      vvState.esercizi.forEach((e, i) => { vvState.percentuali[s.id][e.id] = g.verificaPercentuali[i] ?? ''; });
    }
    if (g.griglia) {
      vvState.griglia[s.id] = {};
      vvState.esercizi.forEach((e, i) => { vvState.griglia[s.id][e.id] = g.griglia[i] || { a: '', b: '', c: '' }; });
    }
    vvState.date[s.id] = g.data;
    vvState.pratico.voti[s.id] = g.voto;
    vvState.pratico.commenti[s.id] = g.commento || '';
  });

  document.getElementById('vv-titolo').value = group.desc;
  document.getElementById('vv-materia').value = group.materia || '';
  document.getElementById('vv-data').value = group.data;
  document.getElementById('vv-tipo').value = sample?.g.tipo || 'scritto';

  state.year = group.anno;
  state.istituto = 'all';
  state.klass = group.classe;
  buildFilterBar();
}

let verificaAnalisiGroup = null; // verifica attualmente mostrata in "Analisi", per il pulsante "Scarica CSV"
function renderVerificaAnalisi(group) {
  verificaAnalisiGroup = group;
  const rows = group.rows;
  const voti = rows.map(r => r.g.voto);

  const date = [...new Set(rows.map(r => r.g.data))].sort();
  const dateLabel = date.length > 1 ? `${fmtData(date[0])} – ${fmtData(date[date.length - 1])}` : fmtData(date[0]);
  document.getElementById('av-title').textContent = group.desc;
  setClsBlock('av-bars', group.classe);
  document.getElementById('av-sub').innerHTML = metaHtml([group.classe, group.materia, dateLabel]);
  document.getElementById('av-media').innerHTML = metaHtml([`media ${fmt(avg(voti))}`, `${rows.length} vot${rows.length === 1 ? 'o' : 'i'}`]);
  // Più voti con lo stesso titolo per un alunno: si dice quale si modifica qui
  const piuVoti = rows.length - verificaRigheEditabili(group).length;
  const nota = document.getElementById('av-note');
  nota.classList.toggle('hidden', !piuVoti);
  nota.textContent = piuVoti ? 'Alcuni alunni hanno più voti con questo titolo. Media e grafici li contano tutti; nella griglia in basso si modifica solo il più recente di ciascuno, gli altri si cambiano dalla pagina Voti.' : '';

  const tc = themeColors();
  document.getElementById('av-suff').innerHTML = ratioHtml(rows.map(r => r.g));
  drawDistribuzione('chart-av-hist', voti, tc);

  // Un alunno per riga: i nomi si leggono per intero e il grafico cresce con la classe
  const ranking = rows.map(r => ({ nome: `${r.s.cognome} ${r.s.nome}${piuVoti ? ` ${fmtDateShort(r.g.data)}` : ''}`, data: r.g.data, voto: r.g.voto }))
    .sort((a, b) => a.nome.localeCompare(b.nome) || String(a.data).localeCompare(String(b.data)));
  document.getElementById('chart-av-bar').parentElement.style.height = `${Math.max(160, ranking.length * 24 + 32)}px`;
  const sc = chartScales(tc, { min: 0, max: 10, ticks: { stepSize: 2 } });
  drawChart('chart-av-bar', {
    type: 'bar',
    data: {
      labels: ranking.map(r => r.nome),
      datasets: [{ ...barsDataset(tc, ranking.map(r => r.voto), v => v >= 6), barPercentage: 0.7 }],
    },
    options: {
      indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
      plugins: { legend: { display: false }, tooltip: { ...tooltipStyle(tc), callbacks: { label: it => fmt(it.raw) } } },
      scales: { x: sc.y, y: { ...sc.x, ticks: { color: tc.ink, autoSkip: false } } },
    },
  });
}
// Esporta la tabella dei voti della verifica mostrata in "Analisi": una riga
// per alunno coi dati già salvati (stesse colonne del CSV di Report Voti),
// più una colonna "Es. N %" per ciascun esercizio se la verifica è stata
// compilata con i punteggi percentuali (vedi vvState/verificaPercentuali)
document.getElementById('btn-verifica-csv').addEventListener('click', () => {
  const group = verificaAnalisiGroup;
  if (!group || !group.rows.length) return;
  const nEsercizi = Math.max(0, ...group.rows.map(r => r.g.verificaEsercizi?.length || 0));
  const esHeaders = [...Array(nEsercizi)].map((_, i) => `Es. ${i + 1} %`);
  const righe = [['Data', 'Alunno', 'Classe', 'Materia', 'Voto', 'Tipo', 'Descrizione', 'Commento', ...esHeaders].join(';')];
  const rowsSorted = [...group.rows].sort((a, b) => `${a.s.cognome} ${a.s.nome}`.localeCompare(`${b.s.cognome} ${b.s.nome}`));
  rowsSorted.forEach(({ s, g }) => {
    const pcts = [...Array(nEsercizi)].map((_, i) => {
      const v = g.verificaPercentuali?.[i];
      return v === '' || v == null ? '' : String(v).replace('.', ',');
    });
    righe.push([
      fmtData(g.data), `${s.cognome} ${s.nome}`, classeOf(s, g.anno) || '', g.materia,
      String(g.voto).replace('.', ','), g.tipo, g.desc || '', g.commento || '', ...pcts,
    ].join(';'));
  });
  const nomeFile = `${group.desc}-${group.data}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  downloadBlob('﻿' + righe.join('\r\n'), `${nomeFile}.csv`, 'text/csv;charset=utf-8');
});

// ── Valutazione verifica: voto esercizio per esercizio ───────────────
// Griglia "usa e getta" (non salvata come modello): la struttura esercizi
// vive solo mentre la pagina è aperta. Ogni esercizio ha solo un punteggio
// massimo (niente titolo); il punteggio per alunno si inserisce in
// percentuale (0-100%) di quel massimo — così "Punteggi esercizi" è, come
// da modello allegato dall'utente, uno strumento di ausilio rapido.
// Da lì un pulsante "Converti" propone i valori per l'ufficiale "Griglia di
// valutazione" (indicatori A/B/C, max 4/4/2 = 10), restando comunque
// modificabili a mano. Il voto salvato è quello della Griglia se compilata,
// altrimenti quello calcolato dalle percentuali. Classe/anno seguono i
// filtri in alto, come la Scheda classe.
function newVVState() {
  return {
    esercizi: [], percentuali: {}, errati: {}, griglia: {}, date: {},
    pratico: { modo: 'individuale', voti: {}, commenti: {}, gruppi: [] },
  };
  // esercizi: [{id, max}]
  // percentuali: { [studentId]: { [esercizioId]: percentuale 0-100 } }
  // errati: { 'studentId|esercizioId': testo }  (punteggi da correggere, es. "4/")
  // griglia: { [studentId]: { a, b, c } }  (0-4, 0-4, 0-2)
  // date: { [studentId]: 'YYYY-MM-DD' }  (data di svolgimento individuale)
  // pratico: tipo "Pratico" salta esercizi/griglia — voto diretto per alunno
  // ('individuale') oppure più gruppi ('gruppo'), ciascuno con il proprio
  // voto/commento e i propri membri: gruppi: [{id, voto, commento, studenti: [studentId,…]}]
  // — un alunno assegnato a un gruppo sparisce dal pool condiviso, quindi
  // non può stare in due gruppi contemporaneamente
}
// Data di svolgimento dell'alunno: quella esplicitamente impostata per lui,
// altrimenti la data generale in alto (così basta cambiarla per chi assente
// non serve toccare nulla, ma chi ha svolto la verifica altrove resta suo)
function vvDataOf(s) {
  return vvState.date[s.id] || document.getElementById('vv-data').value || todayISO();
}
let vvState = newVVState();
function roundVoto025(v) { return Math.round(v * 4) / 4; }
function vvSommaMax() { return vvState.esercizi.reduce((a, e) => a + (e.max || 0), 0); }
function vvHasPercentuali(s) {
  const p = vvState.percentuali[s.id];
  return !!p && Object.values(p).some(v => v !== '' && v != null);
}
// Percentuale complessiva pesata sui punteggi massimi dei singoli esercizi
function vvPercentualeMedia(s) {
  if (!vvHasPercentuali(s)) return null;
  const sommaMax = vvSommaMax();
  if (!sommaMax) return null;
  const pcts = vvState.percentuali[s.id] || {};
  const ottenuto = vvState.esercizi.reduce((a, e) => a + ((parseFloat(pcts[e.id]) || 0) / 100) * e.max, 0);
  return (ottenuto / sommaMax) * 100;
}
function vvVotoPercentuali(s) {
  const pct = vvPercentualeMedia(s);
  return pct == null ? null : roundVoto025((pct / 100) * 10);
}
// Griglia A/B/C: una per esercizio (max 4/4/2 = 10 ciascuna), non una sola
// per l'intera verifica — vvState.griglia[studentId][esercizioId] = {a,b,c}
function vvSommaGrigliaEs(s, esId) {
  const g = vvState.griglia[s.id]?.[esId];
  if (!g || ![g.a, g.b, g.c].some(v => v !== '' && v != null)) return null;
  return (parseFloat(g.a) || 0) + (parseFloat(g.b) || 0) + (parseFloat(g.c) || 0);
}
function vvHasGrigliaEs(s, esId) { return vvSommaGrigliaEs(s, esId) != null; }
// Somma A+B+C (scala fissa su 10) riportata sul punteggio massimo di
// quell'esercizio, es. esercizio da 5 punti e somma 8.5/10 → 4.25/5
function vvSommaEsPunti(somma, max) { return somma == null ? null : (somma / 10) * max; }
// "4,25/5" sotto gli A/B/C: il valore in evidenza, "/totale" attenuato
function vvSommaEsHtml(somma, max) {
  if (somma == null) return '—';
  return `${fmt(vvSommaEsPunti(somma, max))}<span class="vv-somma-tot">/${fmt(max).replace(/,00$/, '')}</span>`;
}
function vvHasGriglia(s) { return vvState.esercizi.some(e => vvHasGrigliaEs(s, e.id)); }
// Voto complessivo dalla griglia: somma di ciascun esercizio (già su 10)
// pesata come le percentuali, sullo stesso punteggio massimo dell'esercizio
// (un esercizio non compilato conta 0, come una percentuale vuota)
function vvVotoGriglia(s) {
  const sommaMax = vvSommaMax();
  if (!sommaMax || !vvHasGriglia(s)) return null;
  const totPesato = vvState.esercizi.reduce((acc, e) => acc + (vvSommaGrigliaEs(s, e.id) || 0) * (e.max / sommaMax), 0);
  return roundVoto025(totPesato);
}
// Percentuale → A/B/C (A e B su 4 a passi di 0,5, C su 2 a passi di 0,25);
// percentuale vuota → griglia vuota per quell'esercizio
function vvGrigliaFromPct(sid, eid) {
  const pct = parseFloat(vvState.percentuali[sid]?.[eid]);
  if (!Number.isFinite(pct)) { if (vvState.griglia[sid]) delete vvState.griglia[sid][eid]; return; }
  (vvState.griglia[sid] ||= {})[eid] = {
    a: Math.round((pct / 100 * 4) * 2) / 2,
    b: Math.round((pct / 100 * 4) * 2) / 2,
    c: Math.round((pct / 100 * 2) * 4) / 4,
  };
}
// A/B/C → percentuale (A+B+C è già su 10); griglia vuota → percentuale vuota
function vvPctFromGriglia(sid, eid) {
  delete vvState.errati[`${sid}|${eid}`];
  const somma = vvSommaGrigliaEs({ id: sid }, eid);
  if (somma == null) { if (vvState.percentuali[sid]) delete vvState.percentuali[sid][eid]; return; }
  (vvState.percentuali[sid] ||= {})[eid] = String(Math.round(somma * 10 * 10) / 10);
}
// Quello che si scrive in un punteggio: una percentuale (80, 72,5) oppure una
// divisione, 4/5 → 80, arrotondata al multiplo di 5 più vicino (a metà si sale).
// Mai oltre 100. '' se è vuoto, null se non è valido (4/, 4/0). Si moltiplica
// prima di dividere, e 1e-9 evita che un 57,5 diventi 57,4999…
function vvLeggiPunteggio(testo) {
  const t = testo.replace(/\s/g, '');
  if (!t) return '';
  const parti = t.split('/');
  const [a, b] = parti.map(x => /^(\d+[.,]?\d*|[.,]\d+)$/.test(x) ? parseFloat(x.replace(',', '.')) : NaN);
  const v = parti.length === 1 ? a : parti.length === 2 && b > 0 ? Math.round(a * 20 / b + 1e-9) * 5 : NaN;
  return Number.isFinite(v) ? String(Math.min(100, v)) : null;
}
// Un punteggio non valido conterebbe 0: prima di usare i punteggi va corretto.
// Avvisa, porta sul campo e torna true.
function vvPunteggioErrato() {
  for (const s of vvStudentiCorrenti()?.stu || []) {
    const i = vvState.esercizi.findIndex(e => vvState.errati[`${s.id}|${e.id}`] != null);
    if (i < 0) continue;
    const eid = vvState.esercizi[i].id, testo = vvState.errati[`${s.id}|${eid}`];
    vvView = 'pct';
    renderVVGrid();
    uiAlert(`Il punteggio di ${s.cognome} ${s.nome} nell'esercizio ${i + 1} non è valido: "${testo}". Scrivi una percentuale, come 80, o una divisione, come 4/5.`)
      .then(() => document.querySelector(`.vv-pct[data-sid="${s.id}"][data-eid="${eid}"]`)?.focus());
    return true;
  }
  return false;
}
function vvVotoFinale(s) { return vvHasGriglia(s) ? vvVotoGriglia(s) : vvVotoPercentuali(s); }

function renderValutazioneVerifica() {
  document.getElementById('vv-materie-list').innerHTML =
    materieNamesLezioni().map(m => `<option value="${escHtml(m)}">`).join('');
  if (!document.getElementById('vv-data').value) document.getElementById('vv-data').value = todayISO();
  document.getElementById('vv-save').textContent = state.vfSelectedKey ? 'Salva modifiche' : 'Salva voti';

  renderVVEsercizi();
  renderVVGrid();
}

function updateVVSommaWarn() {
  const sommaMax = vvSommaMax();
  const warn = document.getElementById('vv-somma-warn');
  if (vvState.esercizi.length && sommaMax !== 10) {
    warn.textContent = `Il totale dei punti esercizio è ${fmt(sommaMax).replace(/,00$/, '')}, non 10.`;
    warn.classList.remove('hidden');
  } else {
    warn.classList.add('hidden');
  }
}

function renderVVEsercizi() {
  const list = document.getElementById('vv-esercizi-list');
  list.innerHTML = vvState.esercizi.length ? vvState.esercizi.map((es, i) => `
    <div class="vv-es-row" data-id="${es.id}">
      <span class="vv-es-label">Esercizio ${i + 1}</span>
      <input class="vf-input" data-f="max" type="number" min="0" step="0.5" value="${es.max}" placeholder="Punti max"/>
      <button class="btn-icon" data-rm="${es.id}" title="Rimuovi esercizio">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>`).join('') : '<p class="stat-sub">Nessun esercizio: aggiungine almeno uno con "+ Esercizio".</p>';
  updateVVSommaWarn();

  list.querySelectorAll('[data-f="max"]').forEach(inp => inp.addEventListener('input', () => {
    const es = vvState.esercizi.find(e => e.id === inp.closest('.vv-es-row').dataset.id);
    if (!es) return;
    es.max = parseFloat(inp.value) || 0;
    updateVVSommaWarn();
    renderVVGrid();
  }));
  list.querySelectorAll('[data-rm]').forEach(btn => btn.addEventListener('click', () => {
    vvState.esercizi = vvState.esercizi.filter(e => e.id !== btn.dataset.rm);
    renderVVEsercizi();
    renderVVGrid();
  }));
}
document.getElementById('vv-add-esercizio').addEventListener('click', () => {
  vvState.esercizi.push({ id: DB.uid(), max: 0 });
  renderVVEsercizi();
  renderVVGrid();
});
// Cambiando la data generale si allinea la data di TUTTI gli alunni
// attualmente in griglia (è il modo naturale di pensarla: "la verifica è il
// giorno X" salvo eccezioni impostate singolarmente DOPO questo cambio,
// per gli assenti che la svolgono altrove)
document.getElementById('vv-data').addEventListener('input', e => {
  const target = classeDetailTarget();
  if (target.mode === 'single') {
    state.students
      .filter(s => s.anni?.[target.anno]?.classe === target.classe)
      .forEach(s => { vvState.date[s.id] = e.target.value; });
  }
  renderVVGrid();
});

function renderVVGrid() {
  const tipo = document.getElementById('vv-tipo').value;
  const esBlock = document.getElementById('vv-esercizi-block');
  const panel = document.getElementById('vv-grid-panel');
  const praticoPanel = document.getElementById('vv-pratico-panel');
  const empty = document.getElementById('vv-empty');
  const target = classeDetailTarget(); // riusa Anno/Classe dai filtri, come la Scheda classe

  // Pratico: niente esercizi/griglia, solo voto (+ commento) diretto per
  // alunno, oppure lo stesso voto/commento per tutta la classe ("di gruppo")
  if (tipo === 'pratico') {
    esBlock.classList.add('hidden');
    panel.classList.add('hidden');
    const ready = target.mode === 'single';
    praticoPanel.classList.toggle('hidden', !ready);
    empty.classList.toggle('hidden', ready);
    if (!ready) return;
    renderVVPratico(target);
    return;
  }
  esBlock.classList.remove('hidden');
  praticoPanel.classList.add('hidden');

  const ready = target.mode === 'single' && vvState.esercizi.length > 0;
  panel.classList.toggle('hidden', !ready);
  empty.classList.toggle('hidden', ready);
  if (!ready) return;
  vvSyncView();

  const { anno, classe } = target;
  const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe)
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));

  renderVVPunteggiTable(stu);
  renderVVGrigliaTable(stu);
}
function renderVVPratico(target) {
  const { anno, classe } = target;
  const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe)
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  const modo = vvState.pratico.modo;
  document.querySelectorAll('#vv-pratico-modo .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.pm === modo));
  document.getElementById('vv-pratico-individuale-view').classList.toggle('hidden', modo !== 'individuale');
  document.getElementById('vv-pratico-gruppo-view').classList.toggle('hidden', modo !== 'gruppo');

  if (modo === 'individuale') {
    document.getElementById('vv-pratico-individuale-wrap').innerHTML = `
      <table class="voti-table">
        <thead><tr><th>Alunno</th><th>Voto</th><th>Commento</th></tr></thead>
        <tbody>${stu.map(s => `
          <tr data-sid="${s.id}">
            <td>${vvAlunnoCell(s, true)}</td>
            <td><input class="vf-input vv-voto-input vv-pratico-voto" data-sid="${s.id}" type="number" min="0" max="10" step="0.25" value="${vvState.pratico.voti[s.id] ?? ''}"/></td>
            <td><input class="vf-input vv-pratico-commento" data-sid="${s.id}" value="${escHtml(vvState.pratico.commenti[s.id] || '')}"/></td>
          </tr>`).join('')}</tbody>
      </table>`;
    document.querySelectorAll('.vv-pratico-voto').forEach(inp => inp.addEventListener('input', () => {
      vvState.pratico.voti[inp.dataset.sid] = inp.value;
    }));
    document.querySelectorAll('.vv-pratico-commento').forEach(inp => inp.addEventListener('input', () => {
      vvState.pratico.commenti[inp.dataset.sid] = inp.value;
    }));
  } else {
    renderVVPraticoGruppi(stu);
  }
}
function mkVVGruppo() { return { id: DB.uid(), voto: '', commento: '', studenti: [] }; }
// Più gruppi, pool di alunni condiviso: chi è già in un gruppo (di questo o
// di un altro) sparisce dalle select "+ Aggiungi alunno" di tutti i gruppi —
// così un alunno non può finire in due gruppi contemporaneamente
function renderVVPraticoGruppi(stu) {
  // Scarta id di alunni non più nella classe corrente (cambio filtro Anno/Classe)
  vvState.pratico.gruppi.forEach(g => { g.studenti = g.studenti.filter(sid => stu.some(s => s.id === sid)); });
  if (!vvState.pratico.gruppi.length) vvState.pratico.gruppi.push(mkVVGruppo());

  const assegnati = new Set(vvState.pratico.gruppi.flatMap(g => g.studenti));
  const pool = stu.filter(s => !assegnati.has(s.id));

  const wrap = document.getElementById('vv-pratico-gruppi-wrap');
  wrap.innerHTML = vvState.pratico.gruppi.map((g, i) => `
    <div class="vv-gruppo-card" data-gid="${g.id}">
      <div class="vv-gruppo-head">
        <span class="vv-gruppo-title">Gruppo ${i + 1}</span>
        ${vvState.pratico.gruppi.length > 1 ? `
        <button class="btn-icon btn-icon-danger" data-rm-gruppo="${g.id}" title="Rimuovi gruppo">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>` : ''}
      </div>
      <select class="vf-input vv-gruppo-add" data-gid="${g.id}">
        <option value="">+ Aggiungi alunno</option>
        ${pool.map(s => `<option value="${s.id}">${escHtml(s.cognome)} ${escHtml(s.nome)}</option>`).join('')}
      </select>
      <div class="vv-gruppo-chips">
        ${g.studenti.map(sid => {
          const s = stu.find(x => x.id === sid);
          if (!s) return '';
          return `<span class="vv-gruppo-chip">${escHtml(s.cognome)} ${escHtml(s.nome)}<button data-rm-stu="${sid}" data-gid="${g.id}" title="Rimuovi dal gruppo">×</button></span>`;
        }).join('') || '<span class="stat-sub">Nessun alunno ancora</span>'}
      </div>
      <div class="vf-row">
        <label class="vf-label">Voto<input class="vf-input vv-voto-input vv-gruppo-voto" data-gid="${g.id}" type="number" min="0" max="10" step="0.25" value="${g.voto}"/></label>
        <label class="vf-label">Commento<input class="vf-input vv-gruppo-commento" data-gid="${g.id}" value="${escHtml(g.commento)}"/></label>
      </div>
    </div>`).join('');

  wrap.querySelectorAll('.vv-gruppo-voto').forEach(inp => inp.addEventListener('input', () => {
    const g = vvState.pratico.gruppi.find(x => x.id === inp.dataset.gid);
    if (g) g.voto = inp.value;
  }));
  wrap.querySelectorAll('.vv-gruppo-commento').forEach(inp => inp.addEventListener('input', () => {
    const g = vvState.pratico.gruppi.find(x => x.id === inp.dataset.gid);
    if (g) g.commento = inp.value;
  }));
  wrap.querySelectorAll('.vv-gruppo-add').forEach(sel => sel.addEventListener('change', () => {
    const g = vvState.pratico.gruppi.find(x => x.id === sel.dataset.gid);
    if (g && sel.value) { g.studenti.push(sel.value); renderVVGrid(); }
  }));
  wrap.querySelectorAll('[data-rm-stu]').forEach(btn => btn.addEventListener('click', () => {
    const g = vvState.pratico.gruppi.find(x => x.id === btn.dataset.gid);
    if (g) { g.studenti = g.studenti.filter(sid => sid !== btn.dataset.rmStu); renderVVGrid(); }
  }));
  wrap.querySelectorAll('[data-rm-gruppo]').forEach(btn => btn.addEventListener('click', () => {
    vvState.pratico.gruppi = vvState.pratico.gruppi.filter(x => x.id !== btn.dataset.rmGruppo);
    renderVVGrid();
  }));
}
document.getElementById('vv-add-gruppo').addEventListener('click', () => {
  vvState.pratico.gruppi.push(mkVVGruppo());
  renderVVGrid();
});
document.getElementById('vv-tipo').addEventListener('change', () => renderVVGrid());
document.querySelectorAll('#vv-pratico-modo .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  vvState.pratico.modo = btn.dataset.pm;
  renderVVGrid();
}));

// Qui solo la sigla (PDP/PEI), senza la classificazione (es. "F81.0"): la
// colonna Alunno è stretta e a larghezza fissa, la pill con la classificazione
// per intero andrebbe a sovrapporsi alla colonna Data accanto
function vvAlunnoCell(s, showBM) {
  const profilo = s.profilo && s.profilo !== 'ND' ? s.profilo : '';
  return `<div class="vv-alunno"><span class="vv-alunno-nome" title="${escHtml(s.cognome)} ${escHtml(s.nome)}">${escHtml(s.cognome)} ${escHtml(s.nome)}</span>${profilo ? `<span class="profilo-badge pb-inline pb-${profilo.toLowerCase()}">${escHtml(profilo)}</span>` : ''}${showBM ? bmScoreChipsHtml(s) : ''}</div>`;
}

// ── Vista attiva del pannello voti (percentuali / griglia) e confronto voti ──
let vvView = 'pct';
function vvSyncView() {
  document.querySelectorAll('#vv-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.vvv === vvView));
  document.getElementById('vv-grid-wrap').classList.toggle('hidden', vvView !== 'pct');
  document.getElementById('vv-griglia-wrap').classList.toggle('hidden', vvView !== 'griglia');
  document.getElementById('btn-vv-punteggi-csv').classList.toggle('hidden', vvView !== 'pct');
  document.getElementById('btn-vv-griglia-csv').classList.toggle('hidden', vvView !== 'griglia');
  document.getElementById('vv-converti').title = vvView === 'pct'
    ? 'Converte le percentuali nei valori A/B/C e passa alla griglia'
    : 'Converte la griglia in percentuali e torna ai punteggi';
}
document.querySelectorAll('#vv-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  vvView = btn.dataset.vvv;
  renderVVGrid(); // ridisegna entrambe: il confronto voti riflette le ultime modifiche
}));
// Le due colonne voto (da percentuali e da griglia), in entrambe le viste:
// gialle quando danno un risultato diverso
const VV_VOTI_TH = '<th>Voto %</th><th>Voto griglia</th>';
function vvVotiCellsHtml(sid) {
  const vp = vvVotoPercentuali({ id: sid });
  const vg = vvVotoGriglia({ id: sid });
  const diff = vp != null && vg != null && Math.abs(vp - vg) > 0.001;
  const cell = (v, cls) => `<td class="vt-mono vt-voto ${cls} ${v != null ? gradeClass(v) : ''} ${diff ? 'vv-voto-diff' : ''}" ${diff ? 'title="Voto da percentuali e voto da griglia diversi"' : ''}>${v != null ? fmt(v) : '—'}</td>`;
  return cell(vp, 'vv-voto-pct') + cell(vg, 'vv-voto-g');
}
function vvRefreshVotiCells(row, sid) {
  const tmp = document.createElement('tr');
  tmp.innerHTML = vvVotiCellsHtml(sid);
  row.querySelector('.vv-voto-pct').replaceWith(tmp.children[0]);
  row.querySelector('.vv-voto-g').replaceWith(tmp.children[0]);
}
// Ogni esercizio ha una larghezza minima: altrimenti, con la finestra stretta o
// molti esercizi, le colonne fisse si prendono tutto lo spazio e i campi
// spariscono
function renderVVPunteggiTable(stu) {
  document.getElementById('vv-grid-wrap').innerHTML = `
  <table class="voti-table vv-punteggi-table" style="min-width:${184 + 128 + 2 * 96 + vvState.esercizi.length * 88}px">
    <thead><tr>
      <th>Alunno</th>
      <th>Data</th>
      ${vvState.esercizi.map((e, i) => `<th class="vt-mono">Es. ${i + 1}<br><span class="stat-sub">% (max ${fmt(e.max).replace(/,00$/, '')})</span></th>`).join('')}
      ${VV_VOTI_TH}
    </tr></thead>
    <tbody>
      ${stu.map(s => {
        const pcts = vvState.percentuali[s.id] || {};
        return `<tr data-sid="${s.id}">
          <td>${vvAlunnoCell(s, true)}</td>
          <td><input class="vf-input vv-data-stu" data-sid="${s.id}" type="date" value="${vvDataOf(s)}"/></td>
          ${vvState.esercizi.map((e, i) => {
            const errato = vvState.errati[`${s.id}|${e.id}`];
            return `<td><input class="vf-input vv-pct" data-sid="${s.id}" data-eid="${e.id}" type="text" autocomplete="off" value="${escHtml(errato ?? String(pcts[e.id] ?? '').replace('.', ','))}" ${errato != null ? 'aria-invalid="true"' : ''} aria-label="${escHtml(`${s.cognome} ${s.nome}, esercizio ${i + 1}, percentuale`)}" title="Percentuale o divisione: 4/5 diventa 80"/></td>`;
          }).join('')}
          ${vvVotiCellsHtml(s.id)}
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;

  document.querySelectorAll('.vv-data-stu').forEach(inp => inp.addEventListener('input', () => {
    vvState.date[inp.dataset.sid] = inp.value;
  }));
  // Il campo è di testo perché uno numerico non accetta "/". Il voto si aggiorna
  // mentre si scrive; la divisione diventa percentuale solo uscendo dal campo o
  // con Invio, altrimenti 4/10 si convertirebbe già a 4/1.
  document.querySelectorAll('.vv-pct').forEach(inp => {
    const { sid, eid } = inp.dataset, chiave = `${sid}|${eid}`;
    const concludi = () => {
      const v = vvLeggiPunteggio(inp.value);
      if (v == null) inp.setAttribute('aria-invalid', 'true');
      else inp.value = v.replace('.', ',');
    };
    inp.addEventListener('beforeinput', e => { if (e.data && /[^\d.,/\s]/.test(e.data)) e.preventDefault(); });
    inp.addEventListener('input', () => {
      const v = vvLeggiPunteggio(inp.value);
      if (v === '100' && !inp.value.includes('/')) inp.value = v;
      (vvState.percentuali[sid] ||= {})[eid] = v ?? '';
      if (v == null) vvState.errati[chiave] = inp.value;
      else { delete vvState.errati[chiave]; inp.removeAttribute('aria-invalid'); }
      vvGrigliaFromPct(sid, eid); // le due tabelle restano allineate
      vvRefreshVotiCells(inp.closest('tr'), sid);
    });
    inp.addEventListener('blur', concludi);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { concludi(); return; }
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      const v = vvLeggiPunteggio(inp.value);
      if (v == null) return;
      e.preventDefault();
      inp.value = String(Math.min(100, Math.max(0, (parseFloat(v) || 0) + (e.key === 'ArrowUp' ? 1 : -1)))).replace('.', ',');
      inp.dispatchEvent(new Event('input'));
    });
  });
}

// Una per esercizio: A/4, B/4, C/2, e la loro somma (già su 10) subito sotto
// Una colonna per esercizio (non 4): dentro, gli input A/B/C affiancati e
// subito sotto il totale di quell'esercizio diviso 10 (una singola riga di
// intestazione, niente colspan/rowspan — con tante colonne uguali il
// table-layout fixed le tiene della stessa dimensione anche ridimensionando).
function renderVVGrigliaTable(stu) {
  // Larghezza minima: Alunno + due colonne voto + ~176px per esercizio (tre
  // campi leggibili): sotto, .table-wrap scorre in orizzontale
  const minW = 184 + 2 * 96 + vvState.esercizi.length * 176;
  document.getElementById('vv-griglia-wrap').innerHTML = `
  <table class="voti-table vv-griglia-table" style="min-width:${minW}px">
    <thead>
      <tr>
        <th>Alunno</th>
        ${vvState.esercizi.map((e, i) => `<th class="vt-mono">Es. ${i + 1} (A/4 B/4 C/2)</th>`).join('')}
        ${VV_VOTI_TH}
      </tr>
    </thead>
    <tbody>
      ${stu.map(s => {
        return `<tr data-sid="${s.id}">
          <td>${vvAlunnoCell(s, true)}</td>
          ${vvState.esercizi.map(e => {
            const g = vvState.griglia[s.id]?.[e.id] || {};
            const somma = vvSommaGrigliaEs(s, e.id);
            return `
              <td>
                <div class="vv-abc-row">
                  <input class="vf-input vv-g" data-sid="${s.id}" data-eid="${e.id}" data-k="a" type="number" min="0" max="4" step="0.5" value="${g.a ?? ''}"/>
                  <input class="vf-input vv-g" data-sid="${s.id}" data-eid="${e.id}" data-k="b" type="number" min="0" max="4" step="0.5" value="${g.b ?? ''}"/>
                  <input class="vf-input vv-g" data-sid="${s.id}" data-eid="${e.id}" data-k="c" type="number" min="0" max="2" step="0.25" value="${g.c ?? ''}"/>
                </div>
                <div class="vv-somma-es" data-sid="${s.id}" data-eid="${e.id}">${vvSommaEsHtml(somma, e.max)}</div>
              </td>`;
          }).join('')}
          ${vvVotiCellsHtml(s.id)}
        </tr>`;
      }).join('')}
    </tbody>
  </table>`;

  document.querySelectorAll('.vv-g').forEach(inp => inp.addEventListener('input', () => {
    const { sid, eid, k } = inp.dataset;
    ((vvState.griglia[sid] ||= {})[eid] ||= {})[k] = inp.value;
    vvPctFromGriglia(sid, eid); // le due tabelle restano allineate
    const row = inp.closest('tr');
    const somma = vvSommaGrigliaEs({ id: sid }, eid);
    const esMax = vvState.esercizi.find(e => e.id === eid)?.max || 0;
    row.querySelector(`.vv-somma-es[data-eid="${eid}"]`).innerHTML = vvSommaEsHtml(somma, esMax);
    vvRefreshVotiCells(row, sid);
  }));
}

// Alunni della griglia attualmente in modifica (stessa logica di
// renderVVGrid: solo con Anno/Classe specifici nei filtri in alto)
function vvStudentiCorrenti() {
  const target = classeDetailTarget();
  if (target.mode !== 'single') return null;
  const { anno, classe } = target;
  const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe)
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  return { anno, classe, stu };
}
function vvCsvFilename(base, classe) {
  const titolo = document.getElementById('vv-titolo').value.trim() || base;
  return `${titolo}-${classe}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv';
}
// Scarica il draft "Punteggi esercizi": una colonna per esercizio (stessa
// struttura della tabella a video), oltre ad Alunno/Data/Voto
document.getElementById('btn-vv-punteggi-csv').addEventListener('click', () => {
  const ctx = vvStudentiCorrenti();
  if (!ctx || !ctx.stu.length || !vvState.esercizi.length || vvPunteggioErrato()) return;
  const esHeaders = vvState.esercizi.map((_, i) => `Es. ${i + 1} %`);
  const righe = [['Alunno', 'Data', ...esHeaders, 'Voto %', 'Voto griglia'].join(';')];
  ctx.stu.forEach(s => {
    const pcts = vvState.percentuali[s.id] || {};
    const voto = vvVotoPercentuali(s);
    righe.push([
      `${s.cognome} ${s.nome}`, fmtData(vvDataOf(s)),
      ...vvState.esercizi.map(e => pcts[e.id] ?? ''),
      voto != null ? fmt(voto) : '',
      (v => v != null ? fmt(v) : '')(vvVotoGriglia(s)),
    ].join(';'));
  });
  downloadBlob('﻿' + righe.join('\r\n'), vvCsvFilename('punteggi-esercizi', ctx.classe), 'text/csv;charset=utf-8');
});
// Scarica il draft "Griglia di valutazione": tante colonne quante sono gli
// input di ciascuna cella (A, B, C) più una colonna Totale per esercizio
// (lo stesso totale mostrato sotto gli input A/B/C nella tabella a video)
document.getElementById('btn-vv-griglia-csv').addEventListener('click', () => {
  const ctx = vvStudentiCorrenti();
  if (!ctx || !ctx.stu.length || !vvState.esercizi.length) return;
  const esHeaders = vvState.esercizi.flatMap((_, i) => [`Es. ${i + 1} A`, `Es. ${i + 1} B`, `Es. ${i + 1} C`, `Es. ${i + 1} Totale`]);
  const righe = [['Alunno', ...esHeaders, 'Voto %', 'Voto griglia'].join(';')];
  ctx.stu.forEach(s => {
    const voto = vvVotoGriglia(s);
    const cols = vvState.esercizi.flatMap(e => {
      const g = vvState.griglia[s.id]?.[e.id] || {};
      const somma = vvSommaGrigliaEs(s, e.id);
      return [g.a ?? '', g.b ?? '', g.c ?? '', somma != null ? fmt(vvSommaEsPunti(somma, e.max)) : ''];
    });
    const vp = vvVotoPercentuali(s);
    righe.push([`${s.cognome} ${s.nome}`, ...cols, vp != null ? fmt(vp) : '', voto != null ? fmt(voto) : ''].join(';'));
  });
  downloadBlob('﻿' + righe.join('\r\n'), vvCsvFilename('griglia-valutazione', ctx.classe), 'text/csv;charset=utf-8');
});

// Converti: dalla vista attiva all'altra (percentuali → griglia oppure
// griglia → percentuali), ricalcolando tutti gli alunni in quella direzione
document.getElementById('vv-converti').addEventListener('click', () => {
  const ctx = vvStudentiCorrenti();
  if (!ctx) return;
  const daPct = vvView === 'pct';
  if (daPct && vvPunteggioErrato()) return;
  let n = 0;
  ctx.stu.forEach(s => vvState.esercizi.forEach(e => {
    const src = daPct ? vvState.percentuali[s.id]?.[e.id] : vvSommaGrigliaEs(s, e.id);
    if (src === '' || src == null) return; // esercizio non valutato: lascialo com'è
    if (daPct) vvGrigliaFromPct(s.id, e.id); else vvPctFromGriglia(s.id, e.id);
    n++;
  }));
  if (!n) { uiAlert(daPct ? 'Inserisci prima almeno una percentuale.' : 'Inserisci prima almeno un valore nella griglia.'); return; }
  vvView = daPct ? 'griglia' : 'pct';
  renderVVGrid();
});

async function saveVerifica() {
  const target = classeDetailTarget();
  if (target.mode !== 'single') return;
  const titolo = document.getElementById('vv-titolo').value.trim();
  const materia = document.getElementById('vv-materia').value.trim();
  const tipo = document.getElementById('vv-tipo').value;
  if (!materia) { uiAlert('Inserisci la materia.'); return; }
  if (!titolo) { uiAlert('Inserisci un titolo per la verifica (diventa la descrizione del voto).'); return; }

  const { anno, classe } = target;
  const stu = state.students.filter(s => s.anni?.[anno]?.classe === classe);
  // Se si sta modificando una verifica già salvata, i voti degli alunni già
  // presenti vengono aggiornati (non duplicati); un alunno nuovo (es. era
  // assente ed è stato aggiunto ora) diventa comunque un voto nuovo.
  const editingGroup = state.vfSelectedKey ? verificaGroups().find(g => g.key === state.vfSelectedKey) : null;
  const changed = [];

  if (tipo === 'pratico') {
    // Niente esercizi/griglia: voto diretto, individuale o "di gruppo" (uno o
    // più gruppi, ciascuno col proprio voto/commento per i propri membri)
    const salva = (s, voto, commento) => {
      const attrs = { voto, tipo, data: vvDataOf(s), desc: titolo, commento, griglia: null, verificaEsercizi: null, verificaPercentuali: null };
      const existing = verificaVotoEsistente(editingGroup, s);
      if (existing) DB.editGrade(s, existing.anno, existing.materia, existing.id, anno, materia, attrs);
      else DB.addGrade(s, anno, materia, attrs);
      changed.push(s);
    };
    if (vvState.pratico.modo === 'gruppo') {
      vvState.pratico.gruppi.forEach(g => {
        const voto = parseFloat(g.voto);
        if (!Number.isFinite(voto) || !g.studenti.length) return; // gruppo incompleto: salta
        const commento = g.commento.trim();
        stu.filter(s => g.studenti.includes(s.id)).forEach(s => salva(s, voto, commento));
      });
    } else {
      stu.forEach(s => {
        const voto = parseFloat(vvState.pratico.voti[s.id]);
        if (!Number.isFinite(voto)) return; // nessun voto per questo alunno: salta
        salva(s, voto, (vvState.pratico.commenti[s.id] || '').trim());
      });
    }
    if (!changed.length) { uiAlert('Inserisci almeno un voto.'); return; }
  } else {
    if (vvPunteggioErrato()) return;
    if (!vvSommaMax()) { uiAlert('Imposta un punteggio massimo maggiore di zero per almeno un esercizio.'); return; }
    stu.forEach(s => {
      const voto = vvVotoFinale(s);
      if (voto == null) return; // né percentuali né griglia per questo alunno: salta
      const parti = [];
      if (vvHasPercentuali(s)) {
        const pcts = vvState.percentuali[s.id];
        parti.push(vvState.esercizi.map((e, i) => `Es.${i + 1}: ${parseFloat(pcts[e.id]) || 0}%`).join(', '));
      }
      let griglia = null;
      if (vvHasGriglia(s)) {
        const dettaglioGriglia = vvState.esercizi
          .map((e, i) => ({ e, i }))
          .filter(({ e }) => vvHasGrigliaEs(s, e.id))
          .map(({ e, i }) => { const g = vvState.griglia[s.id][e.id]; return `Es.${i + 1} A=${g.a || 0} B=${g.b || 0} C=${g.c || 0}`; })
          .join(', ');
        parti.push(`Griglia: ${dettaglioGriglia}`);
        griglia = vvState.esercizi.map(e => vvState.griglia[s.id]?.[e.id] || { a: '', b: '', c: '' });
      }
      const verificaEsercizi = vvState.esercizi.map(e => ({ max: e.max }));
      const verificaPercentuali = vvHasPercentuali(s) ? vvState.esercizi.map(e => vvState.percentuali[s.id]?.[e.id] ?? '') : null;
      const attrs = { voto, tipo, data: vvDataOf(s), desc: titolo, commento: parti.join(' · '), griglia, verificaEsercizi, verificaPercentuali };

      const existing = verificaVotoEsistente(editingGroup, s);
      if (existing) DB.editGrade(s, existing.anno, existing.materia, existing.id, anno, materia, attrs);
      else DB.addGrade(s, anno, materia, attrs);
      changed.push(s);
    });
    if (!changed.length) { uiAlert('Inserisci almeno un punteggio (percentuale o griglia).'); return; }
  }

  try {
    await DB.putMany(changed);
    // Resta sulla verifica appena salvata, ricaricata dai voti salvati: la
    // griglia mostra quello che c'è davvero, e un nuovo salvataggio aggiorna
    // gli stessi voti
    state.vfSelectedKey = verificaKeyOf({ anno, materia, desc: titolo }, classe);
    const salvata = verificaGroups().find(g => g.key === state.vfSelectedKey);
    if (salvata) loadVerificaIntoVV(salvata);
    else { vvState = newVVState(); document.getElementById('vv-titolo').value = ''; }
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
}
onSave('vv-save', saveVerifica);
onSave('vv-save-pratico', saveVerifica);

// ── Rubriche valutative: libreria di griglie di valutazione riusabili ──
// Ogni indicatore ha un proprio min/max/step: alcuni indicatori (es. A e B
// della griglia di Matematica/Fisica/Informatica) non possono mai valere 0,
// altri (es. l'indicatore C della stessa griglia) sì — min riflette questo
// vincolo indicatore per indicatore, non è un limite unico per la rubrica.
// I "livelli" sono descrittori di riferimento (facoltativi) che aiutano a
// scegliere il punteggio da assegnare, non un elenco chiuso di valori.
function mkLivello(numero, descrizione, label) {
  return { id: DB.uid(), numero, label: label || '', descrizione: descrizione || '' };
}
function mkIndicatore(nome, min, max, step, livelli) {
  return { id: DB.uid(), nome, min, max, step, livelli: livelli || [] };
}
function mkRubrica(nome, indicatori) {
  return { id: DB.uid(), nome, indicatori };
}

// Le due rubriche di partenza allegate dall'utente: la griglia A/B/C di
// Matematica/Fisica/Informatica (PDF) e "Verifica semplificato" a 4
// dimensioni (CSV) — seminate una sola volta se la libreria è vuota.
function defaultRubriche() {
  return [
    mkRubrica('Griglia di valutazione di Matematica, Fisica e Informatica', [
      mkIndicatore('Indicatore A: Padronanza dei contenuti', 1, 4, 0.5, [
        mkLivello(1, 'Non ha alcuna padronanza dei contenuti disciplinari.', 'L1'),
        mkLivello(1.5, 'Ha scarsa padronanza dei contenuti disciplinari.', 'L2'),
        mkLivello(2, 'Padroneggia in modo superficiale i contenuti disciplinari.', 'L2'),
        mkLivello(2.5, 'Padroneggia in modo adeguato i contenuti disciplinari.', 'L3'),
        mkLivello(3, 'Padroneggia in modo completo i contenuti disciplinari.', 'L3'),
        mkLivello(3.5, 'Padroneggia in modo accurato e approfondito i contenuti disciplinari.', 'L4'),
        mkLivello(4, 'Padroneggia in modo ampio e molto approfondito i contenuti disciplinari.', 'L4'),
      ]),
      mkIndicatore('Indicatore B: Sviluppo ed elaborazione dei contenuti', 1, 4, 0.5, [
        mkLivello(1, 'Mostra capacità di sintesi e di rielaborazione nulle; non applica procedure e strategie corrette e pertinenti.', 'L1'),
        mkLivello(1.5, 'Mostra capacità di sintesi e di rielaborazione scarse; applica procedure e strategie non corrette né pertinenti.', 'L2'),
        mkLivello(2, 'Mostra capacità di sintesi e di rielaborazione parziali; applica procedure e strategie non sempre corrette e/o pertinenti.', 'L2'),
        mkLivello(2.5, 'Mostra capacità di sintesi e di rielaborazione quasi complete; applica procedure e strategie in modo quasi corretto.', 'L3'),
        mkLivello(3, 'Mostra complete capacità di sintesi e di rielaborazione; applica procedure e strategie in modo generalmente corretto.', 'L3'),
        mkLivello(3.5, 'Mostra capacità di sintesi e di rielaborazione complete; applica procedure e strategie corrette per la risoluzione.', 'L4'),
        mkLivello(4, 'Mostra capacità di sintesi e di rielaborazione complete ed esaurienti; applica procedure e strategie corrette e ottimali per la risoluzione.', 'L4'),
      ]),
      mkIndicatore('Indicatore C: Comunicazione dei contenuti', 0, 2, 0.25, [
        mkLivello(0, 'Non argomenta; non sviluppa il ragionamento in maniera comprensibile; comunica con linguaggio e simbolismo specifico assente o quasi, elaborazione scritta e grafica oscura o estremamente disordinata.', 'L1'),
        mkLivello(0.25, 'Argomenta in modo scarso; sviluppa il ragionamento in maniera molto confusa o molto superficiale; comunica con linguaggio e simbolismo specifico non adeguato, elaborazione e grafica scritta poco chiara e molto disordinata.', 'L1'),
        mkLivello(0.5, 'Argomenta in modo superficiale; sviluppa il ragionamento in maniera confusa o superficiale; comunica con linguaggio e simbolismo specifico non sempre adeguato e corretto, elaborazione scritta e grafica non sempre chiara e non molto ordinata.', 'L2'),
        mkLivello(0.75, 'Argomenta in modo parziale; sviluppa il ragionamento in maniera non sempre corretta; comunica con linguaggio e simbolismo specifico non sempre adeguato o corretto, elaborazione scritta e grafica non del tutto chiara e poco ordinata.', 'L2'),
        mkLivello(1, 'Argomenta in modo adeguato; sviluppa il ragionamento in maniera sostanzialmente corretta; comunica con linguaggio e simbolismo specifico adeguato pur con qualche incertezza, elaborazione scritta e grafica adeguatamente chiara e ordinata.', 'L3'),
        mkLivello(1.25, 'Argomenta in modo completo; sviluppa il ragionamento in maniera corretta; comunica con linguaggio e simbolismo specifico adeguato, elaborazione scritta e grafica chiara e ordinata.', 'L3'),
        mkLivello(1.5, 'Argomenta con padronanza; sviluppa il ragionamento in maniera quasi sempre completa ed esauriente; comunica con linguaggio e simbolismo specifico quasi sempre pertinente e corretto, elaborazione scritta e grafica molto chiara e ordinata.', 'L4'),
        mkLivello(2, 'Argomenta con padronanza; sviluppa il ragionamento in maniera completa ed esauriente; comunica con linguaggio e simbolismo specifico pertinente e corretto, elaborazione scritta e grafica estremamente chiara e ordinata.', 'L4'),
      ]),
    ]),
    mkRubrica('Verifica semplificato (4 dimensioni)', [
      mkIndicatore('Conoscenza dei contenuti', 1, 4, 1, [
        mkLivello(1, "L'alunno presenta gravi lacune nella conoscenza dei contenuti proposti", 'Insufficiente'),
        mkLivello(2, 'Conosce in maniera non solo mnemonica i contenuti proposti', 'Sufficiente'),
        mkLivello(3, 'Mostra una buona conoscenza dei contenuti proposti', 'Buono'),
        mkLivello(4, 'Mostra una conoscenza approfondita dei contenuti proposti', 'Avanzato'),
      ]),
      mkIndicatore('Comprensione del problema', 1, 4, 1, [
        mkLivello(1, 'Mostra gravi difficoltà a cogliere il nesso fra la teoria e il problema', 'Insufficiente'),
        mkLivello(2, 'Coglie il nesso tra la teoria studiata e il problema', 'Sufficiente'),
        mkLivello(3, "L'alunno conosce i concetti utili alla risoluzione del problema e utilizza una buona strategia per la risoluzione", 'Buono'),
        mkLivello(4, "L'alunno mostra una conoscenza perfetta della teoria e utilizza una strategia efficace per la risoluzione del problema", 'Avanzato'),
      ]),
      mkIndicatore('Correttezza degli svolgimenti', 1, 4, 1, [
        mkLivello(1, 'Svolgimento del problema approssimato e non chiaro, carente il lessico specifico', 'Insufficiente'),
        mkLivello(2, 'Corretta dal punto di vista formale nella risoluzione del problema, uso del lessico specifico non sempre corretto', 'Sufficiente'),
        mkLivello(3, 'Chiarezza e correttezza nella risoluzione del problema, buono uso del lessico specifico', 'Buono'),
        mkLivello(4, 'Risoluzione del problema appropriata, puntuale in ogni fase, uso di un lessico ricco e appropriato', 'Avanzato'),
      ]),
      mkIndicatore('Completezza', 1, 4, 1, [
        mkLivello(1, "L'alunno propone una risoluzione disorganizzata o errata", 'Insufficiente'),
        mkLivello(2, "L'alunno imposta in maniera un po' imprecisa la risoluzione del problema", 'Sufficiente'),
        mkLivello(3, "L'alunno presenta in maniera chiara e consequenziale la risoluzione del problema", 'Buono'),
        mkLivello(4, "L'alunno mostra completezza nella strategia risolutiva evidenziando contributi di riflessione personale", 'Avanzato'),
      ]),
    ]),
  ];
}
async function seedRubricheIfEmpty() {
  if (DB.getRubriche().length) return;
  await DB.saveRubriche(defaultRubriche());
}

// CSV quote-aware (gestisce virgole e "a capo" dentro campi tra virgolette,
// necessario per i descrittori multi-riga dei file di rubrica)
function parseCsvRows(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\r') { /* ignora: il \n che segue chiude comunque la riga */ }
    else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

// Formato "Dimensione/Livello" (come nei file allegati): prima colonna =
// nome indicatore, colonne successive = un livello ciascuna con intestazione
// "numero + etichetta" (es. "1 Insufficiente"), celle = descrittore
// testuale. I punti di ogni livello sono il numero in intestazione: se il
// più basso non è 0, quell'indicatore non potrà mai valere 0 nella griglia.
function parseRubricaCSV(text, nomeDefault) {
  const rows = parseCsvRows(text).map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
  const headerIdx = rows.findIndex(r => (r[0] || '').toLowerCase() === 'dimensione');
  if (headerIdx < 0) throw new Error('Intestazione "Dimensione" non trovata nel CSV.');
  const headerCells = rows[headerIdx].slice(1).filter(c => c !== '');
  const livelliHead = headerCells.map(cell => {
    const m = cell.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/s);
    return m ? { numero: parseFloat(m[1].replace(',', '.')), label: m[2].trim() } : { numero: 0, label: cell };
  });
  if (!livelliHead.length) throw new Error('Nessun livello trovato nell\'intestazione.');

  const indicatori = [];
  for (let i = headerIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    const nome = (r[0] || '').trim();
    if (!nome || nome.toLowerCase() === 'tot') continue;
    const livelli = livelliHead.map((lh, li) => mkLivello(lh.numero, (r[li + 1] || '').replace(/\s+/g, ' ').trim(), lh.label));
    const numeri = livelli.map(l => l.numero);
    const min = Math.min(...numeri), max = Math.max(...numeri);
    const diffs = numeri.slice(1).map((n, idx) => n - numeri[idx]).filter(d => d > 0);
    const step = diffs.length ? Math.min(...diffs) : 1;
    indicatori.push(mkIndicatore(nome, min, max, step, livelli));
  }
  if (!indicatori.length) throw new Error('Nessun indicatore trovato nel CSV.');
  return mkRubrica(nomeDefault, indicatori);
}

function renderRubricheToggle() {
  document.getElementById('rub-schede-view').classList.toggle('hidden', state.rubricheView !== 'schede');
  document.getElementById('rub-elenco-view').classList.toggle('hidden', state.rubricheView !== 'elenco');
  document.querySelectorAll('#rubriche-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.rv === state.rubricheView));
}
document.querySelectorAll('#rubriche-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  state.rubricheView = btn.dataset.rv;
  renderRubriche();
}));
function rubricaRowHtml(r) {
  return `<tr class="row-selectable ${state.rubricheSelected.has(r.id) ? 'selected' : ''}" data-id="${r.id}">
      <td>${escHtml(r.nome)}</td>
      <td>${r.indicatori.length} indicator${r.indicatori.length === 1 ? 'e' : 'i'}</td>
      <td class="vt-actions">
        <button class="grade-meet" data-pdf-rub="${r.id}" title="Scarica PDF">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>
      </td>
    </tr>`;
}
function updateRubricheBulkBar() {
  const bar = document.getElementById('rubriche-bulk-bar');
  const n = state.rubricheSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('rubriche-sel-count').textContent = `${n} rubrich${n === 1 ? 'a' : 'e'} selezionat${n === 1 ? 'a' : 'e'}`;
}
function renderRubricheElenco(unsortedList) {
  const wrap = document.getElementById('rubriche-elenco-wrap');
  const visibleIds = new Set(unsortedList.map(r => r.id));
  [...state.rubricheSelected].forEach(id => { if (!visibleIds.has(id)) state.rubricheSelected.delete(id); });
  updateRubricheBulkBar();
  const allSel = unsortedList.length > 0 && unsortedList.every(r => state.rubricheSelected.has(r.id));
  const selAllBtn = document.getElementById('btn-rubriche-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  const list = sortRows('rubriche', unsortedList, {
    nome: r => r.nome, indicatori: r => r.indicatori.length,
  });
  wrap.innerHTML = `<table class="voti-table">
    <thead><tr>
      <th class="sortable" data-sort="nome">Nome${sortIcon('rubriche', 'nome')}</th>
      <th class="sortable" data-sort="indicatori">Indicatori${sortIcon('rubriche', 'indicatori')}</th>
      <th></th>
    </tr></thead>
    <tbody>${list.map(rubricaRowHtml).join('')}</tbody>
  </table>`;

  wrap.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('[data-pdf-rub]')) return;
    const id = row.dataset.id;
    if (state.rubricheSelected.has(id)) state.rubricheSelected.delete(id);
    else state.rubricheSelected.add(id);
    row.classList.toggle('selected');
    updateRubricheBulkBar();
    const stillAll = unsortedList.length > 0 && unsortedList.every(r => state.rubricheSelected.has(r.id));
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(wrap, 'rubriche', renderRubriche);
}
document.getElementById('btn-rubriche-select-all').addEventListener('click', () => {
  const ids = DB.getRubriche().map(r => r.id);
  const allSel = ids.length > 0 && ids.every(id => state.rubricheSelected.has(id));
  if (allSel) ids.forEach(id => state.rubricheSelected.delete(id));
  else ids.forEach(id => state.rubricheSelected.add(id));
  renderRubriche();
});
document.getElementById('btn-rubriche-duplica-bulk').addEventListener('click', async () => {
  const ids = [...state.rubricheSelected];
  if (!ids.length) return;
  const list = DB.getRubriche();
  const copie = ids.map(id => {
    const r = list.find(x => x.id === id);
    if (!r) return null;
    return {
      ...JSON.parse(JSON.stringify(r)),
      id: DB.uid(),
      nome: r.nome + ' (copia)',
      indicatori: r.indicatori.map(ind => ({ ...ind, id: DB.uid() })),
    };
  }).filter(Boolean);
  try {
    await DB.saveRubriche([...list, ...copie]);
    state.rubricheSelected.clear();
    renderRubriche();
  } catch (err) { uiAlert('Errore durante la duplicazione: ' + err.message); }
});
document.getElementById('btn-rubriche-elimina-bulk').addEventListener('click', async () => {
  const ids = [...state.rubricheSelected];
  if (!ids.length) return;
  const list = DB.getRubriche();
  const nomi = ids.map(id => list.find(r => r.id === id)).filter(Boolean).map(r => r.nome).join(', ');
  if (!await uiConfirm(`Eliminare ${ids.length} rubrich${ids.length === 1 ? 'a' : 'e'} (${nomi})?`)) return;
  try {
    await DB.saveRubriche(list.filter(r => !ids.includes(r.id)));
    state.rubricheSelected.clear();
    renderRubriche();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});
function renderRubriche() {
  const list = DB.getRubriche();
  document.getElementById('rubriche-count').textContent = `${list.length} rubrich${list.length === 1 ? 'a' : 'e'}`;
  document.getElementById('rubriche-empty').classList.toggle('hidden', !!list.length);
  renderRubricheToggle();
  renderRubricheElenco(list);
  document.getElementById('rubriche-list').innerHTML = list.map(r => `
    <div class="rub-card" data-id="${r.id}">
      <div class="rub-card-head">
        <h3>${escHtml(r.nome)}</h3>
        <div class="modal-actions">
          <button type="button" class="btn-link" data-pdf-rub="${r.id}">Scarica PDF</button>
          <button type="button" class="btn-link" data-edit-rub="${r.id}">Modifica</button>
          <button type="button" class="btn-link" data-rm-rub="${r.id}">Elimina</button>
        </div>
      </div>
      <p class="rub-card-sub">${r.indicatori.length} indicator${r.indicatori.length === 1 ? 'e' : 'i'}</p>
      <div class="rub-indicatori">
        ${r.indicatori.map(ind => `
          <div class="rub-ind-chip">
            <span class="rub-ind-nome">${escHtml(ind.nome)}</span>
            <span class="stat-sub">${fmt(ind.min)}–${fmt(ind.max)}${ind.min > 0 ? ' · min non 0' : ''}</span>
          </div>`).join('')}
      </div>
    </div>`).join('');

  document.querySelectorAll('[data-pdf-rub]').forEach(b => b.addEventListener('click', () => exportRubricaPDF(list.find(r => r.id === b.dataset.pdfRub))));
  document.querySelectorAll('[data-edit-rub]').forEach(b => b.addEventListener('click', () => openRubricaModal(list.find(r => r.id === b.dataset.editRub))));
  document.querySelectorAll('[data-rm-rub]').forEach(b => b.addEventListener('click', async () => {
    const r = list.find(x => x.id === b.dataset.rmRub);
    if (!await uiConfirm(`Eliminare la rubrica "${r.nome}"?`)) return;
    try {
      await DB.saveRubriche(list.filter(x => x.id !== r.id));
      renderRubriche();
    } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
  }));
}
// Scarica una rubrica come PDF: una tabella per indicatore (Punteggio /
// Livello / Descrizione), con intestazione nome+range — mostra i livelli
// descrittivi (assenti dalla vista a card, che riporta solo il range) perché
// sono il contenuto utile da stampare/consultare durante una valutazione.
function exportRubricaPDF(r) {
  if (!r) return;
  if (!window.jspdf) { uiAlert('Libreria PDF non caricata (ricarica la pagina).'); return; }
  const doc = new jspdf.jsPDF();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(16);
  doc.text(r.nome || 'Rubrica valutativa', 14, 16);
  let y = 24;
  r.indicatori.forEach(ind => {
    if (y > pageH - 40) { doc.addPage(); y = 16; }
    doc.setFontSize(11);
    doc.setTextColor(30);
    doc.text(`${ind.nome || 'Indicatore'} (${fmt(ind.min)}–${fmt(ind.max)}${ind.min > 0 ? ', min non 0' : ''})`, 14, y);
    const livelli = [...(ind.livelli || [])].sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0));
    if (!livelli.length) {
      doc.setFontSize(9);
      doc.setTextColor(140);
      doc.text('Nessun livello descrittivo definito.', 14, y + 6);
      y += 16;
      return;
    }
    doc.autoTable({
      startY: y + 4,
      head: [['Punteggio', 'Livello', 'Descrizione']],
      body: livelli.map(l => [fmt(l.numero), l.label || '', l.descrizione || '']),
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [91, 155, 255] },
      columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 35 } },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 10;
  });
  doc.save(`rubrica-${(r.nome || 'valutativa').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
}

// ── Modal rubrica: indicatori/livelli dinamici, editati su una copia di
// lavoro (rubricaDraft) finché non si salva ─────────────────────────
let rubricaDraft = null;
let rubricaEditingId = null;

function openRubricaModal(rubrica) {
  rubricaEditingId = rubrica ? rubrica.id : null;
  rubricaDraft = rubrica ? JSON.parse(JSON.stringify(rubrica)) : mkRubrica('', [mkIndicatore('', 0, 10, 1, [])]);
  document.getElementById('rubrica-title').textContent = rubrica ? 'Modifica rubrica' : 'Nuova rubrica';
  document.getElementById('rubrica-delete').classList.toggle('hidden', !rubrica);
  renderRubricaBody();
  document.getElementById('rubrica-overlay').classList.remove('hidden');
}
function closeRubricaModal() {
  document.getElementById('rubrica-overlay').classList.add('hidden');
  rubricaDraft = null; rubricaEditingId = null;
}
document.getElementById('btn-add-rubrica').addEventListener('click', () => openRubricaModal(null));
document.getElementById('rubrica-close').addEventListener('click', closeRubricaModal);
document.getElementById('rubrica-cancel').addEventListener('click', closeRubricaModal);

function renderIndicatoreBlock(ind, i) {
  return `
  <div class="rub-ind-block" data-i="${i}">
    <div class="vf-row">
      <label class="vf-label">Nome indicatore
        <input class="vf-input rub-ind-nome" data-i="${i}" value="${escHtml(ind.nome)}" placeholder="es. Indicatore A: Padronanza dei contenuti"/>
      </label>
      <button class="btn-icon" type="button" data-rm-ind="${i}" title="Rimuovi indicatore">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="rub-ind-mms">
      <label class="vf-label">Min<input class="vf-input rub-ind-min" data-i="${i}" type="number" step="0.25" value="${ind.min}"/></label>
      <label class="vf-label">Max<input class="vf-input rub-ind-max" data-i="${i}" type="number" step="0.25" value="${ind.max}"/></label>
      <label class="vf-label">Step<input class="vf-input rub-ind-step" data-i="${i}" type="number" step="0.05" value="${ind.step}"/></label>
    </div>
    ${ind.min > 0 ? `<p class="stat-sub">Punteggio minimo ${fmt(ind.min)}: questo indicatore non può mai valere 0.</p>` : ''}
    <div class="rub-livelli-list">
      ${ind.livelli.map((l, li) => `
        <div class="rub-liv-row">
          <input class="vf-input rub-liv-numero" data-i="${i}" data-li="${li}" type="number" step="0.25" value="${l.numero}" title="Punti"/>
          <input class="vf-input rub-liv-label" data-i="${i}" data-li="${li}" value="${escHtml(l.label)}" placeholder="Etichetta (es. Sufficiente)"/>
          <input class="vf-input rub-liv-desc" data-i="${i}" data-li="${li}" value="${escHtml(l.descrizione)}" placeholder="Descrittore"/>
          <button class="btn-icon" type="button" data-rm-liv="${i}|${li}" title="Rimuovi livello">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>`).join('')}
    </div>
    <button class="btn-ghost" type="button" data-add-liv="${i}" style="margin-top:4px">+ Livello</button>
  </div>`;
}

function renderRubricaBody() {
  const body = document.getElementById('rubrica-body');
  body.innerHTML = `
    <label class="vf-label">Nome rubrica
      <input class="vf-input" id="rub-nome" value="${escHtml(rubricaDraft.nome)}" placeholder="es. Griglia di valutazione di..."/>
    </label>
    <div id="rub-indicatori-list">
      ${rubricaDraft.indicatori.map((ind, i) => renderIndicatoreBlock(ind, i)).join('')}
    </div>
    <button class="btn-ghost" type="button" id="rub-add-indicatore" style="margin-top:8px">+ Indicatore</button>
  `;
  document.getElementById('rub-nome').addEventListener('input', e => { rubricaDraft.nome = e.target.value; });
  document.getElementById('rub-add-indicatore').addEventListener('click', () => {
    rubricaDraft.indicatori.push(mkIndicatore('', 0, 10, 1, []));
    renderRubricaBody();
  });
  wireRubricaBodyEvents();
}

function wireRubricaBodyEvents() {
  document.querySelectorAll('.rub-ind-nome').forEach(inp => inp.addEventListener('input', () => {
    rubricaDraft.indicatori[+inp.dataset.i].nome = inp.value;
  }));
  document.querySelectorAll('.rub-ind-min').forEach(inp => inp.addEventListener('change', () => {
    rubricaDraft.indicatori[+inp.dataset.i].min = parseFloat(inp.value) || 0;
    renderRubricaBody();
  }));
  document.querySelectorAll('.rub-ind-max').forEach(inp => inp.addEventListener('change', () => {
    rubricaDraft.indicatori[+inp.dataset.i].max = parseFloat(inp.value) || 0;
  }));
  document.querySelectorAll('.rub-ind-step').forEach(inp => inp.addEventListener('change', () => {
    rubricaDraft.indicatori[+inp.dataset.i].step = parseFloat(inp.value) || 1;
  }));
  document.querySelectorAll('[data-rm-ind]').forEach(btn => btn.addEventListener('click', () => {
    rubricaDraft.indicatori.splice(+btn.dataset.rmInd, 1);
    renderRubricaBody();
  }));
  document.querySelectorAll('[data-add-liv]').forEach(btn => btn.addEventListener('click', () => {
    rubricaDraft.indicatori[+btn.dataset.addLiv].livelli.push(mkLivello(0, '', ''));
    renderRubricaBody();
  }));
  document.querySelectorAll('.rub-liv-numero').forEach(inp => inp.addEventListener('input', () => {
    rubricaDraft.indicatori[+inp.dataset.i].livelli[+inp.dataset.li].numero = parseFloat(inp.value) || 0;
  }));
  document.querySelectorAll('.rub-liv-label').forEach(inp => inp.addEventListener('input', () => {
    rubricaDraft.indicatori[+inp.dataset.i].livelli[+inp.dataset.li].label = inp.value;
  }));
  document.querySelectorAll('.rub-liv-desc').forEach(inp => inp.addEventListener('input', () => {
    rubricaDraft.indicatori[+inp.dataset.i].livelli[+inp.dataset.li].descrizione = inp.value;
  }));
  document.querySelectorAll('[data-rm-liv]').forEach(btn => btn.addEventListener('click', () => {
    const [i, li] = btn.dataset.rmLiv.split('|').map(Number);
    rubricaDraft.indicatori[i].livelli.splice(li, 1);
    renderRubricaBody();
  }));
}

onSave('rubrica-save', async () => {
  const nome = document.getElementById('rub-nome').value.trim();
  if (!nome) { uiAlert('Inserisci un nome per la rubrica.'); return; }
  rubricaDraft.nome = nome;
  rubricaDraft.indicatori = rubricaDraft.indicatori.filter(ind => ind.nome.trim());
  if (!rubricaDraft.indicatori.length) { uiAlert('Aggiungi almeno un indicatore con un nome.'); return; }
  const list = DB.getRubriche();
  const next = rubricaEditingId ? list.map(r => r.id === rubricaEditingId ? rubricaDraft : r) : [...list, rubricaDraft];
  try {
    await DB.saveRubriche(next);
    closeRubricaModal();
    renderRubriche();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('rubrica-delete').addEventListener('click', async () => {
  if (!rubricaEditingId) return;
  if (!await uiConfirm('Eliminare questa rubrica?')) return;
  try {
    await DB.saveRubriche(DB.getRubriche().filter(r => r.id !== rubricaEditingId));
    closeRubricaModal();
    renderRubriche();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Import rubrica da CSV (formato Dimensione/Livello) ───────────────
document.getElementById('btn-import-rubrica').addEventListener('click', () => document.getElementById('rubrica-csv-overlay').classList.remove('hidden'));
document.getElementById('rubrica-csv-close').addEventListener('click', () => document.getElementById('rubrica-csv-overlay').classList.add('hidden'));
document.getElementById('rubrica-csv-cancel').addEventListener('click', () => document.getElementById('rubrica-csv-overlay').classList.add('hidden'));
document.getElementById('rubrica-csv-choose').addEventListener('click', () => document.getElementById('rubrica-csv-file').click());
document.getElementById('rubrica-csv-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const nomeDefault = file.name.replace(/\.csv$/i, '');
    rubricaDraft = parseRubricaCSV(text, nomeDefault);
    rubricaEditingId = null;
    document.getElementById('rubrica-csv-overlay').classList.add('hidden');
    document.getElementById('rubrica-title').textContent = 'Nuova rubrica (da CSV)';
    document.getElementById('rubrica-delete').classList.add('hidden');
    renderRubricaBody();
    document.getElementById('rubrica-overlay').classList.remove('hidden');
  } catch (err) {
    uiAlert('File non valido: ' + err.message);
  }
});

// ── BES: alunni con PDP/PEI, classificazioni + piano (strumenti/obiettivi) ──
function tipoLabel(profilo, code) {
  return (PROFILO_TIPI[profilo] || []).find(t => t.c === code)?.l || code;
}
// Rispetta gli stessi filtri Anno/Istituto/Classe delle altre viste (prima
// ignorava del tutto state.klass: il filtro Classe sembrava "non funzionare")
function besStudents() {
  return filteredNoSearch().filter(s => s.profilo === 'PDP' || s.profilo === 'PEI')
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
}
// Classe coerente col filtro Anno attivo (se specifico), altrimenti l'ultima nota
function besClasseOf(s) {
  return state.year !== 'all' ? (classeOf(s, state.year) || '') : DB.classeCorrente(s);
}
function besFieldPreview(text) {
  return text ? escHtml(text) : '<span class="stat-sub">—</span>';
}
function renderBesToggle() {
  document.getElementById('bes-schede-view').classList.toggle('hidden', state.besView !== 'schede');
  document.getElementById('bes-elenco-view').classList.toggle('hidden', state.besView !== 'elenco');
  document.querySelectorAll('#bes-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.bv === state.besView));
}
document.querySelectorAll('#bes-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  state.besView = btn.dataset.bv;
  renderBes();
}));
function besCardHtml(s) {
  const classe = besClasseOf(s);
  const tipi = toTipiArray(s.profiloTipo);
  const piano = s.besPiano || {};
  return `
    <div class="bes-card" data-id="${s.id}">
      <div class="bes-card-head">
        <div>
          <h3>${escHtml(s.cognome)} ${escHtml(s.nome)}</h3>
          ${classeChipHtml(classe)}
          <div class="bes-chips">
            <span class="profilo-badge pb-${s.profilo.toLowerCase()}">${escHtml(s.profilo)}</span>
            ${tipi.map(c => `<span class="tipo-badge">${escHtml(tipoLabel(s.profilo, c))}</span>`).join('')}
          </div>
        </div>
        <button class="btn-ghost" data-edit-bes="${s.id}">Modifica piano</button>
      </div>
      <div class="bes-grid">
        <div class="bes-field"><span class="bes-field-label">Diagnosi</span><p>${besFieldPreview(piano.diagnosi)}</p></div>
        <div class="bes-field"><span class="bes-field-label">Redattore</span><p>${besFieldPreview(piano.redattore)}</p></div>
        <div class="bes-field"><span class="bes-field-label">Istituzione d'origine</span><p>${besFieldPreview(piano.istituzione)}</p></div>
        <div class="bes-field"><span class="bes-field-label">Data redazione certificazione</span><p>${besFieldPreview(piano.dataRedazione && fmtData(piano.dataRedazione))}</p></div>
        <div class="bes-field"><span class="bes-field-label">Data aggiornamento certificazione</span><p>${besFieldPreview(piano.dataAggiornamento && fmtData(piano.dataAggiornamento))}</p></div>
        <div class="bes-field bes-field-full"><span class="bes-field-label">Note</span><p>${besFieldPreview(piano.note)}</p></div>
      </div>
    </div>`;
}
function renderBesSchede(list) {
  document.getElementById('bes-list').innerHTML = state.raggruppa.bes
    ? groupedCardPanels(list, besClasseOf, besCardHtml)
    : list.map(besCardHtml).join('');
  document.querySelectorAll('#bes-list [data-edit-bes]').forEach(b => b.addEventListener('click', () => openBesModal(list.find(s => s.id === b.dataset.editBes))));
}
function besRowHtml(s) {
  const classe = besClasseOf(s);
  const tipi = toTipiArray(s.profiloTipo);
  return `<tr class="row-selectable ${state.besSelected.has(s.id) ? 'selected' : ''}" data-id="${s.id}">
          <td>${escHtml(s.cognome)} ${escHtml(s.nome)}</td>
          <td>${escHtml(classe || '—')}</td>
          <td><span class="profilo-badge pb-${s.profilo.toLowerCase()}">${escHtml(s.profilo)}</span></td>
          <td>${tipi.map(c => `<span class="tipo-badge">${escHtml(tipoLabel(s.profilo, c))}</span>`).join(' ') || '<span class="stat-sub">—</span>'}</td>
        </tr>`;
}
function updateBesBulkBar() {
  const bar = document.getElementById('bes-bulk-bar');
  const n = state.besSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('bes-sel-count').textContent = `${n} alunn${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
}
function renderBesElenco(list) {
  const wrap = document.getElementById('bes-elenco-wrap');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('bes-elenco-groups');
  const visibleIds = new Set(list.map(s => s.id));
  [...state.besSelected].forEach(id => { if (!visibleIds.has(id)) state.besSelected.delete(id); });
  updateBesBulkBar();
  const besAllSel = list.length > 0 && list.every(s => state.besSelected.has(s.id));
  const besSelAllBtn = document.getElementById('btn-bes-select-all');
  besSelAllBtn.classList.toggle('active', besAllSel);
  besSelAllBtn.title = besAllSel ? 'Deseleziona tutto' : 'Seleziona tutto';
  const besThead = `<th>Alunno</th><th>Classe</th><th>Profilo</th><th>Classificazione</th>`;
  let activeContainer;
  if (state.raggruppa.bes) {
    panel.classList.add('hidden');
    groupsWrap.classList.remove('hidden');
    groupsWrap.innerHTML = groupedTablePanels(list, besClasseOf, besThead, besRowHtml);
    activeContainer = groupsWrap;
  } else {
    panel.classList.remove('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    wrap.innerHTML = `<table class="voti-table"><thead><tr>${besThead}</tr></thead><tbody>${list.map(besRowHtml).join('')}</tbody></table>`;
    activeContainer = wrap;
  }
  activeContainer.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('[data-edit-bes]')) return;
    const id = row.dataset.id;
    if (state.besSelected.has(id)) state.besSelected.delete(id);
    else state.besSelected.add(id);
    row.classList.toggle('selected');
    updateBesBulkBar();
    const stillAll = list.length > 0 && list.every(s => state.besSelected.has(s.id));
    const selAllBtn = document.getElementById('btn-bes-select-all');
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
}
document.getElementById('btn-bes-rimuovi-bulk').addEventListener('click', async () => {
  const ids = [...state.besSelected];
  if (!ids.length) return;
  if (!await uiConfirm(`Rimuovere PDP/PEI da ${ids.length} alunn${ids.length === 1 ? 'o' : 'i'}? Il piano personalizzato resta salvato ma l'alunno non risulterà più BES.`)) return;
  try {
    for (const id of ids) {
      const s = state.students.find(x => x.id === id);
      if (!s) continue;
      s.profilo = 'ND';
      s.profiloTipo = [];
      s.peiProgrammazione = '';
      await DB.put(s);
    }
    state.besSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante la rimozione: ' + err.message); }
});
document.getElementById('btn-bes-select-all').addEventListener('click', () => {
  const ids = besStudents().map(s => s.id);
  const allSel = ids.length > 0 && ids.every(id => state.besSelected.has(id));
  if (allSel) ids.forEach(id => state.besSelected.delete(id));
  else ids.forEach(id => state.besSelected.add(id));
  renderBes();
});
function renderBes() {
  const list = besStudents();
  document.getElementById('bes-count').textContent = `${list.length} alunn${list.length === 1 ? 'o' : 'i'} con PDP/PEI`;
  document.getElementById('bes-empty').classList.toggle('hidden', !!list.length);
  syncRaggruppaBtn('bes');
  renderBesToggle();
  renderBesSchede(list);
  renderBesElenco(list);
}

// Clic sulla pill PDP/PEI (Scheda alunno, Elenco alunni) → apre il piano
// BES di quell'alunno, indipendentemente dai filtri Anno/Istituto/Classe
// attivi (besStudents() li applicherebbe, ma qui apriamo il modale
// direttamente sullo studente, non passando dalla lista filtrata)
function goToBes(s) {
  if (!s || s.profilo === 'ND') return;
  setView('bes');
  openBesModal(s);
}

let besEditingId = null;
// Tendina multi-selezione tipologie dipendente dal profilo scelto (stesso
// pattern del form Alunno): i codici sono specifici di PDP/PEI, non
// condivisi fra i due — più "Tipo di programmazione", visibile solo per PEI
function besSyncTipo(selectedTipi) {
  const selP = document.getElementById('bes-profilo');
  const wrapT = document.getElementById('bes-ptipo-wrap');
  const ptipiWrap = document.getElementById('bes-ptipi-wrap');
  const tipi = PROFILO_TIPI[selP.value];
  wrapT.classList.toggle('hidden', !tipi);
  document.getElementById('bes-pei-prog-wrap').classList.toggle('hidden', selP.value !== 'PEI');
  ptipiWrap.innerHTML = tipi ? msDropdownHtml('bes-ptipi', tipi, selectedTipi) : '';
  if (tipi) wireMsDropdown('bes-ptipi');
}
function openBesModal(s) {
  if (!s) return;
  besEditingId = s.id;
  const piano = s.besPiano || {};
  document.getElementById('bes-title').textContent = `Piano BES — ${s.cognome} ${s.nome}`;
  const selP = document.getElementById('bes-profilo');
  selP.innerHTML = Object.entries(PROFILI).map(([c, l]) => `<option value="${c}" ${(s.profilo || 'ND') === c ? 'selected' : ''}>${l}</option>`).join('');
  const selPeiProg = document.getElementById('bes-pei-prog');
  selPeiProg.innerHTML = Object.entries(PEI_PROGRAMMAZIONE).map(([c, l]) => `<option value="${c}" ${s.peiProgrammazione === c ? 'selected' : ''}>${escHtml(l)}</option>`).join('');
  besSyncTipo(toTipiArray(s.profiloTipo));
  selP.onchange = () => besSyncTipo([]); // profilo cambiato: i codici del profilo precedente non hanno senso, si riparte da zero
  document.getElementById('bes-diagnosi-list').innerHTML = PROFILO_TIPI.PDP.map(t => `<option value="${escHtml(t.l)}">`).join('');
  document.getElementById('bes-diagnosi').value = piano.diagnosi || '';
  document.getElementById('bes-redattore').value = piano.redattore || '';
  document.getElementById('bes-istituzione').value = piano.istituzione || '';
  document.getElementById('bes-data-redazione').value = piano.dataRedazione || '';
  document.getElementById('bes-data-aggiornamento').value = piano.dataAggiornamento || '';
  document.getElementById('bes-note').value = piano.note || '';
  document.getElementById('bes-overlay').classList.remove('hidden');
}
function closeBesModal() { document.getElementById('bes-overlay').classList.add('hidden'); besEditingId = null; }
document.getElementById('bes-close').addEventListener('click', closeBesModal);
document.getElementById('bes-cancel').addEventListener('click', closeBesModal);
onSave('bes-save', async () => {
  const s = state.students.find(x => x.id === besEditingId);
  if (!s) return;
  const profilo = document.getElementById('bes-profilo').value || 'ND';
  s.profilo = profilo;
  s.profiloTipo = profilo === 'ND' ? [] : msDropdownSelected('bes-ptipi');
  s.peiProgrammazione = profilo === 'PEI' ? document.getElementById('bes-pei-prog').value : '';
  s.besPiano = {
    diagnosi: document.getElementById('bes-diagnosi').value.trim(),
    redattore: document.getElementById('bes-redattore').value.trim(),
    istituzione: document.getElementById('bes-istituzione').value.trim(),
    dataRedazione: document.getElementById('bes-data-redazione').value,
    dataAggiornamento: document.getElementById('bes-data-aggiornamento').value,
    note: document.getElementById('bes-note').value.trim(),
  };
  try {
    await DB.put(s);
    closeBesModal();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});

// ── Bonus/Malus: piccoli riconoscimenti/note comportamentali per alunno,
// svincolati dai voti (stelline/teschietti/quadernetti). Il dato vive su
// s.bonusMalus (vedi db.js), quindi si salva con DB.put(s) come profilo/note.
const BM_TIPI = {
  stella: {
    label: 'Stellina', plural: 'stelline',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  },
  teschio: {
    label: 'Teschietto', plural: 'teschietti',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C7 2 4 5.5 4 10c0 2.8 1.3 5 3 6.3V19a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2.7c1.7-1.3 3-3.5 3-6.3 0-4.5-3-8-8-8z"/><circle cx="9" cy="10.5" r="1.7" fill="currentColor" stroke="none"/><circle cx="15" cy="10.5" r="1.7" fill="currentColor" stroke="none"/></svg>',
  },
  quaderno: {
    label: 'Quadernetto', plural: 'quadernetti',
    icon: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="3" x2="8" y2="21"/><line x1="11" y1="8" x2="17" y2="8"/><line x1="11" y1="12" x2="17" y2="12"/><line x1="11" y1="16" x2="17" y2="16"/></svg>',
  },
};

function bmCounts(s) {
  const arr = s.bonusMalus || [];
  return {
    stella: arr.filter(b => b.tipo === 'stella').length,
    teschio: arr.filter(b => b.tipo === 'teschio').length,
    quaderno: arr.filter(b => b.tipo === 'quaderno').length,
  };
}

function renderBonusMalus() {
  const list = filtered().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  document.getElementById('bm-count').textContent = `${list.length} alunn${list.length === 1 ? 'o' : 'i'}`;
  const visibleIds = new Set(list.map(s => s.id));
  [...state.bmSelected].forEach(id => { if (!visibleIds.has(id)) state.bmSelected.delete(id); });
  updateBmBulkBar(list);
  const wrap = document.getElementById('bm-wrap');
  const empty = document.getElementById('bm-empty');
  wrap.closest('.table-panel').classList.toggle('hidden', !list.length);
  if (!list.length) { wrap.innerHTML = ''; empty.classList.remove('hidden'); return; }
  empty.classList.add('hidden');
  wrap.innerHTML = groupedTablePanels(list, s => classeOf(s, state.year), '<th>Alunno</th><th>Stelline</th><th>Teschietti</th><th>Quadernetti</th>', bmRowHtml, 'bm-table');
  wireBonusMalusRows();
}
function updateBmBulkBar(list) {
  const n = state.bmSelected.size;
  document.getElementById('bm-bulk-bar').classList.toggle('hidden', n === 0);
  document.getElementById('bm-sel-count').textContent = `${n} alunn${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
  const ids = (list || filtered()).map(s => s.id);
  const allSel = ids.length > 0 && ids.every(id => state.bmSelected.has(id));
  const selAllBtn = document.getElementById('btn-bm-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';
}
// Pulsanti "aggiungi" della barra di gruppo: l'icona del tipo stessa, colorata
document.getElementById('bm-bulk-add').outerHTML = ['stella', 'teschio', 'quaderno'].map(t =>
  `<button class="btn-icon has-label bm-bulk-add-btn" data-bulk-add="${t}" title="Aggiungi ${BM_TIPI[t].label.toLowerCase()} ai selezionati">${BM_TIPI[t].icon}<span class="btn-lbl">${BM_TIPI[t].label}</span></button>`).join('');
document.querySelectorAll('#bm-bulk-bar [data-bulk-add]').forEach(btn => btn.addEventListener('click', async () => {
  const studenti = state.students.filter(s => state.bmSelected.has(s.id));
  if (!studenti.length) return;
  btn.disabled = true;
  try {
    studenti.forEach(s => DB.addBonusMalus(s, btn.dataset.bulkAdd));
    await DB.putMany(studenti);
    studenti.forEach(s => bmRefreshRow(s.id));
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
  finally { btn.disabled = false; }
}));
document.getElementById('btn-bm-select-all').addEventListener('click', () => {
  const ids = filtered().map(s => s.id);
  const allSel = ids.length > 0 && ids.every(id => state.bmSelected.has(id));
  if (allSel) ids.forEach(id => state.bmSelected.delete(id));
  else ids.forEach(id => state.bmSelected.add(id));
  renderBonusMalus();
});

// Riga selezionabile come nelle altre tabelle (le aggiunte si fanno dalla
// barra di gruppo); in cella solo le icone, una per elemento
function bmRowHtml(s) {
  return `
  <tr class="row-selectable ${state.bmSelected.has(s.id) ? 'selected' : ''}" data-sid="${s.id}">
    <td>${escHtml(s.cognome)} ${escHtml(s.nome)}</td>
    <td><div class="bm-icons-cell">${bmIconsCellHtml(s, 'stella')}</div></td>
    <td><div class="bm-icons-cell">${bmIconsCellHtml(s, 'teschio')}</div></td>
    <td><div class="bm-icons-cell">${bmIconsCellHtml(s, 'quaderno')}</div></td>
  </tr>`;
}

// Un'icona per elemento (non un numero): cliccandola la si elimina subito
// (la data resta nel tooltip).
function bmIconsCellHtml(s, tipo) {
  const arr = (s.bonusMalus || []).filter(b => b.tipo === tipo).sort((a, b) => (a.data || '').localeCompare(b.data || ''));
  const t = BM_TIPI[tipo];
  if (!arr.length) return '<span class="stat-sub">—</span>';
  const icons = arr.map(b => `<span class="bm-icon-item" data-id="${b.id}" data-sid="${s.id}" data-date="${escHtml(b.data)}" title="${escHtml(fmtData(b.data))} — clic per eliminare">${t.icon}</span>`).join('');
  return `<div class="bm-icons-row">${icons}</div>`;
}

// Aggiorna in-place le tre celle a icone di un solo alunno dopo
// aggiunta/rimozione: evita di ridisegnare l'intera tabella (e quindi il
// contatore/l'ordinamento) per un singolo click.
function bmRefreshRow(sid) {
  const s = state.students.find(x => x.id === sid);
  if (!s) return;
  const row = document.querySelector(`#bm-wrap tr[data-sid="${sid}"]`);
  if (row) {
    const cells = row.querySelectorAll('.bm-icons-cell');
    ['stella', 'teschio', 'quaderno'].forEach((t, i) => { if (cells[i]) cells[i].innerHTML = bmIconsCellHtml(s, t); });
  }
  if (state.openId === sid) renderAdBmSummary(s); // riepilogo nell'header Scheda alunno, se è l'alunno aperto
}

// Delegazione sull'intero #bm-wrap: la tabella viene ricreata ad ogni
// render (innerHTML), ma il contenitore resta lo stesso, quindi il
// listener va agganciato una volta sola (altrimenti si accumulerebbe ad
// ogni renderBonusMalus() e ogni click scatterebbe più volte).
function wireBonusMalusRows() {
  const wrap = document.getElementById('bm-wrap');
  if (wrap.dataset.bmWired) return;
  wrap.dataset.bmWired = '1';
  wrap.addEventListener('click', async e => {
    // Clic su un'icona: la elimina subito (nessuna conferma né popover)
    const item = e.target.closest('.bm-icon-item');
    if (item) {
      const s = state.students.find(x => x.id === item.dataset.sid);
      if (!s) return;
      const removed = (s.bonusMalus || []).find(b => b.id === item.dataset.id);
      if (!removed) return;
      DB.removeBonusMalus(s, removed.id);
      try { await DB.put(s); } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); return; }
      bmRefreshRow(s.id);
      const t = BM_TIPI[removed.tipo];
      showUndoToast(`${t ? t.label : 'Elemento'} eliminat${removed.tipo === 'stella' ? 'a' : 'o'} · ${s.cognome} ${s.nome}`, async () => {
        (s.bonusMalus ||= []).push(removed); // stesso id e data originale
        await DB.put(s);
        bmRefreshRow(s.id);
      });
      return;
    }
    const row = e.target.closest('tr[data-sid]');
    if (!row) return;
    const sid = row.dataset.sid;
    if (state.bmSelected.has(sid)) state.bmSelected.delete(sid);
    else state.bmSelected.add(sid);
    row.classList.toggle('selected');
    updateBmBulkBar();
  });
}

// Riepilogo (icona+conteggio colorati) centrato fra i tab anno e i
// pulsanti, e pulsanti di aggiunta a icona intera incollati a "+ Voto" —
// due gruppi separati nella riga, non uno solo. La rimozione puntuale di
// un elemento resta nella sezione Bonus/Malus dedicata.
function renderAdBmSummary(s) {
  const el = document.getElementById('ad-bm-summary');
  const actionsEl = document.getElementById('ad-bm-actions');
  if (!el || !actionsEl) return;
  wireAdBmSummary();
  const c = bmCounts(s);
  el.innerHTML = ['stella', 'teschio', 'quaderno'].map(t => {
    const t2 = BM_TIPI[t];
    return `<span class="bm-summary-item" title="${t2.label}">${t2.icon}${c[t]}</span>`;
  }).join('');
  // Pulsanti di aggiunta: l'icona del tipo stesso è il pulsante (come
  // l'originale colonna Azioni della tabella, da cui sono stati spostati
  // qui), non un generico "+" accanto al conteggio.
  actionsEl.innerHTML = ['stella', 'teschio', 'quaderno'].map(t => {
    const t2 = BM_TIPI[t];
    return `<button class="btn-icon has-label" data-add="${t}" data-sid="${s.id}" title="Aggiungi ${t2.label.toLowerCase()}">${t2.icon}<span class="btn-lbl">${t2.label}</span></button>`;
  }).join('');
}
function wireAdBmSummary() {
  const el = document.getElementById('ad-bm-actions');
  if (!el || el.dataset.bmWired) return;
  el.dataset.bmWired = '1';
  el.addEventListener('click', async e => {
    const add = e.target.closest('[data-add]');
    if (!add) return;
    const s = state.students.find(x => x.id === add.dataset.sid);
    if (!s) return;
    DB.addBonusMalus(s, add.dataset.add);
    await DB.put(s);
    renderAdBmSummary(s);
  });
}

// Accanto al nome in Verifiche: quante stelline e quanti quadernetti ha
// l'alunno (icona + numero, solo i tipi con almeno un elemento) — utile
// per tenerne conto mentre si valuta
function bmScoreChipsHtml(s) {
  const c = bmCounts(s);
  return ['stella', 'quaderno'].map(t => {
    if (!c[t]) return '';
    const t2 = BM_TIPI[t];
    return `<span class="bm-score-chip" title="${c[t]} ${c[t] === 1 ? t2.label.toLowerCase() : t2.plural}">${t2.icon}${c[t]}</span>`;
  }).join('');
}

// ── Colloqui: orario di ricevimento (in Orario) + elenco appuntamenti ───
// L'orario ricorrente vive dentro l'orario del docente (uno slot con
// materia "Colloqui", classe vuota): niente schema a parte, e resta visibile
// anche nella vista Orario. I singoli appuntamenti (data specifica, alunno,
// partecipanti, note) sono invece un pacchetto per anno scolastico a sé.
function renderColloquioSlots() {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const config = orarioConfigForDate(anno, todayISO());
  const slots = config?.slots || [];
  const collSlots = slots.filter(sl => sl.materia === 'Colloqui');
  const list = document.getElementById('coll-slots-list');
  list.innerHTML = collSlots.length ? collSlots.map(sl => `
    <div class="coll-slot-row" data-id="${sl.id}">
      <span>${escHtml(GIORNI_ORARIO[sl.giorno - 1] || '?')} · ${sl.ora}ª ora</span>
      <button class="btn-icon" type="button" data-rm-slot="${sl.id}" title="Rimuovi orario di ricevimento">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>`).join('') : '<p class="stat-sub">Nessun orario di ricevimento impostato.</p>';

  const giorni = giorniAttivi(anno);
  document.getElementById('coll-slot-giorno').innerHTML = giorni.map((g, i) => `<option value="${i + 1}">${g}</option>`).join('');
  document.getElementById('coll-slot-ora').innerHTML = [...Array(ORE_MAX)].map((_, i) => `<option value="${i + 1}">${i + 1}ª</option>`).join('');
  const daEl = document.getElementById('coll-slot-da');
  if (!daEl.value) daEl.value = todayISO();

  list.querySelectorAll('[data-rm-slot]').forEach(btn => btn.addEventListener('click', async () => {
    try { await DB.setOrarioConfigSlots(anno, config.id, slots.filter(sl => sl.id !== btn.dataset.rmSlot)); renderAll(); }
    catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
  }));
}
// Tutte le date fra da/a (incluse) che cadono nel giorno della settimana dato
function datesInRangeForGiorno(daISO, aISO, giorno) {
  const out = [];
  let d = new Date(daISO + 'T00:00:00');
  const end = new Date(aISO + 'T00:00:00');
  if (isNaN(d) || isNaN(end)) return out;
  while (d <= end) {
    const iso = toISO(d);
    if (isoDayGiorno(iso) === giorno) out.push(iso);
    d = addDays(d, 1);
  }
  return out;
}
document.getElementById('coll-slot-add').addEventListener('click', async () => {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const giorno = +document.getElementById('coll-slot-giorno').value;
  const ora = +document.getElementById('coll-slot-ora').value;
  const da = document.getElementById('coll-slot-da').value;
  const a = document.getElementById('coll-slot-a').value;
  if (!da || !a) { uiAlert('Imposta il periodo (dal / al) per generare gli appuntamenti.'); return; }
  if (da > a) { uiAlert('"Dal" deve precedere "al".'); return; }
  try {
    // Nessun orario ancora definito per l'anno: se ne crea uno di default al
    // volo, così l'orario di ricevimento resta impostabile subito
    let config = orarioConfigForDate(anno, todayISO());
    if (!config) config = await DB.addOrarioConfig(anno, { titolo: 'Orario' });
    const { slots, periodi } = config;
    const existing = slots.find(sl => sl.giorno === giorno && sl.ora === ora);
    if (existing && existing.materia !== 'Colloqui') {
      uiAlert('In quell\'ora c\'è già una lezione in orario: liberala prima da Orario.');
      return;
    }
    if (!existing) await DB.setOrarioConfigSlots(anno, config.id, [...slots, { id: DB.uid(), giorno, ora, materia: 'Colloqui', classe: '' }]);

    const dates = datesInRangeForGiorno(da, a, giorno);
    if (!dates.length) { uiAlert('Nessuna data trovata in quel periodo per il giorno selezionato.'); renderAll(); return; }
    const oraLabel = periodi[ora]?.inizio || '';
    const perAnno = {};
    dates.forEach(iso => {
      const dAnno = annoFromData(iso);
      if (DB.getColloqui(dAnno).some(c => c.data === iso && c.ora === oraLabel)) return; // già generato
      (perAnno[dAnno] ||= []).push({ data: iso, ora: oraLabel, studenteId: '', partecipanti: '', note: '' });
    });
    const nuovi = Object.values(perAnno).reduce((n, arr) => n + arr.length, 0);
    if (nuovi) await DB.addColloquiBulk(perAnno);
    renderAll();
    uiAlert(nuovi ? `Creati ${nuovi} appuntamenti disponibili tra ${fmtData(da)} e ${fmtData(a)}.` : 'Gli appuntamenti per quel periodo erano già stati generati.');
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});

// Un colloquio è "compilato" quando ha un alunno (o almeno i partecipanti):
// gli slot di ricevimento generati in blocco nascono vuoti e non vanno
// mostrati in Calendario/dashboard finché nessuno li prenota
function colloquioCompilato(c) { return !!(c.studenteId || (c.partecipanti || '').trim()); }
function colloquiRows() {
  const anni = state.year !== 'all' ? [state.year] : [...new Set([...allYears(), ...DB.getColloquiAnni()])];
  const rows = [];
  anni.forEach(anno => DB.getColloqui(anno).forEach(c => rows.push({ anno, c })));
  return rows.sort((a, b) => (a.c.data + (a.c.ora || '')).localeCompare(b.c.data + (b.c.ora || '')));
}
// ── Editor di testo ricco (Colloqui/Appuntamenti): titolo, elenchi puntati/
//    numerati, checkbox — stile Notion. Usa document.execCommand: deprecato
//    ma pienamente supportato nei browser Chromium (unico target di
//    quest'app). Il campo "note" passa da testo semplice a frammento HTML:
//    plainNoteToHtml() converte le note vecchie al primo utilizzo,
//    sanitizeRichHtml() filtra l'HTML prodotto dall'editor prima di salvarlo
//    (solo i tag/attributi in whitelist sopravvivono).
const RICH_ALLOWED_TAGS = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'UL', 'OL', 'LI', 'H3', 'DIV', 'INPUT']);
function sanitizeRichHtml(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  (function walk(node) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 1) {
        if (!RICH_ALLOWED_TAGS.has(child.tagName)) {
          while (child.firstChild) child.parentNode.insertBefore(child.firstChild, child);
          child.remove();
        } else {
          [...child.attributes].forEach(attr => {
            const keep = child.tagName === 'INPUT' && (attr.name === 'type' || attr.name === 'checked');
            if (!keep) child.removeAttribute(attr.name);
          });
          if (child.tagName === 'UL' && child.querySelector(':scope > li > input[type="checkbox"]')) child.className = 'chk-list';
          if (child.tagName === 'INPUT') child.setAttribute('contenteditable', 'false');
          walk(child);
        }
      } else if (child.nodeType !== 3) {
        child.remove();
      }
    });
  })(tmp);
  return tmp.innerHTML;
}
// Le note salvate prima dell'editor ricco erano testo semplice: le converte
// in HTML equivalente la prima volta che vengono riaperte (idempotente: se è
// già HTML — riconoscibile da un tag — la restituisce invariata)
function plainNoteToHtml(text) {
  if (!text) return '';
  if (/<[a-z][\s\S]*>/i.test(text)) return text;
  return text.split(/\n{2,}/).map(par => `<p>${escHtml(par).replace(/\n/g, '<br>')}</p>`).join('');
}
function richToolbarHtml(idPrefix) {
  return `
    <div class="rt-toolbar" data-target="${idPrefix}-editor">
      <button type="button" class="rt-btn" data-cmd="bold" title="Grassetto"><b>B</b></button>
      <button type="button" class="rt-btn" data-cmd="italic" title="Corsivo"><i>I</i></button>
      <button type="button" class="rt-btn" data-cmd="heading" title="Titolo">H</button>
      <button type="button" class="rt-btn" data-cmd="ul" title="Elenco puntato">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="9" y1="6" x2="20" y2="6"/><line x1="9" y1="12" x2="20" y2="12"/><line x1="9" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="4" cy="18" r="1.3" fill="currentColor" stroke="none"/></svg>
      </button>
      <button type="button" class="rt-btn" data-cmd="ol" title="Elenco numerato">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="10" y1="6" x2="20" y2="6"/><line x1="10" y1="12" x2="20" y2="12"/><line x1="10" y1="18" x2="20" y2="18"/><text x="1" y="8" font-size="7" fill="currentColor" stroke="none">1</text><text x="1" y="14" font-size="7" fill="currentColor" stroke="none">2</text><text x="1" y="20" font-size="7" fill="currentColor" stroke="none">3</text></svg>
      </button>
      <button type="button" class="rt-btn" data-cmd="checklist" title="Checkbox">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><polyline points="8 12 11 15 16 9"/></svg>
      </button>
    </div>
    <div class="rt-editor" id="${idPrefix}-editor" contenteditable="true" data-placeholder="Scrivi qui…"></div>`;
}
function wireRichToolbar(idPrefix) {
  const editor = document.getElementById(idPrefix + '-editor');
  document.querySelectorAll(`.rt-toolbar[data-target="${idPrefix}-editor"] .rt-btn`).forEach(btn => {
    btn.addEventListener('click', () => {
      editor.focus();
      const cmd = btn.dataset.cmd;
      if (cmd === 'bold') document.execCommand('bold');
      else if (cmd === 'italic') document.execCommand('italic');
      else if (cmd === 'heading') document.execCommand('formatBlock', false, 'H3');
      else if (cmd === 'ul') document.execCommand('insertUnorderedList');
      else if (cmd === 'ol') document.execCommand('insertOrderedList');
      else if (cmd === 'checklist') document.execCommand('insertHTML', false,
        '<ul class="chk-list"><li><input type="checkbox" contenteditable="false"> nuovo elemento</li></ul><p></p>');
    });
  });
}
function setRichValue(idPrefix, note) { document.getElementById(idPrefix + '-editor').innerHTML = plainNoteToHtml(note); }
function getRichValue(idPrefix) { return sanitizeRichHtml(document.getElementById(idPrefix + '-editor').innerHTML); }
// Estrae il testo semplice da una nota HTML: per l'anteprima in tabella e
// per la descrizione dell'evento sincronizzato su Google Calendar (che non
// interpreta l'HTML) — una riga per blocco, gli elementi di lista diventano
// righe con un trattino. (.textContent ignora i confini tra elementi, quindi
// le "righe" vanno ricostruite scorrendo i blocchi di primo livello, non
// inserendo <br> nel DOM: non produrrebbero comunque newline in .textContent)
function richToPlainText(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  const lines = [];
  tmp.childNodes.forEach(node => {
    if (node.nodeType === 1 && (node.tagName === 'UL' || node.tagName === 'OL')) {
      node.querySelectorAll(':scope > li').forEach(li => {
        const t = li.textContent.trim();
        if (t) lines.push('- ' + t);
      });
    } else {
      const t = node.textContent.trim();
      if (t) lines.push(t);
    }
  });
  return lines.join('\n');
}

function colloquioFormBody(c) {
  const studentiOrdinati = state.students.slice().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  return `
    <fieldset class="ev-group"><legend>Quando</legend>
      <div class="vf-row">
        <label class="vf-label">Data<input type="date" class="vf-input" id="cl-data" value="${escHtml(c.data || todayISO())}"/></label>
        <label class="vf-label">Ora<input type="time" class="vf-input" id="cl-ora" value="${escHtml(c.ora || '')}"/></label>
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Con chi</legend>
      <label class="vf-label">Alunno
        <select class="vf-input" id="cl-studente">
          <option value="">Scegli un alunno</option>
          ${studentiOrdinati.map(s => `<option value="${s.id}" ${c.studenteId === s.id ? 'selected' : ''}>${escHtml(s.cognome)} ${escHtml(s.nome)}${DB.classeCorrente(s) ? ` (${escHtml(DB.classeCorrente(s))})` : ''}</option>`).join('')}
        </select>
      </label>
      <label class="vf-label">Partecipanti<input class="vf-input" id="cl-partecipanti" placeholder="es. Madre, Padre" value="${escHtml(c.partecipanti || '')}"/></label>
    </fieldset>
    <fieldset class="ev-group"><legend>Dove</legend>
      <label class="vf-label">Link Meet (se è online)<input type="url" class="vf-input" id="cl-meet" placeholder="https://meet.google.com/…" value="${escHtml(c.meetLink || '')}"/></label>
    </fieldset>`;
}
let colloquioCtx = null;
function openColloquio(anno, id) {
  const c = DB.getColloqui(anno).find(x => x.id === id);
  if (!c) return;
  colloquioCtx = { anno, id };
  document.getElementById('colloquio-title').textContent = 'Modifica colloquio';
  document.getElementById('colloquio-body').innerHTML = newEventKindPickerHtml(null, c.data) + colloquioFormBody(c);
  wireEventHead('colloquio');
  document.getElementById('colloquio-delete').classList.remove('hidden');
  document.getElementById('colloquio-overlay').classList.remove('hidden');
}
function openColloquioNew(defaults = {}) {
  colloquioCtx = null;
  document.getElementById('colloquio-title').textContent = 'Nuovo evento';
  document.getElementById('colloquio-body').innerHTML = newEventKindPickerHtml('colloquio', defaults.data) + colloquioFormBody({ data: defaults.data || todayISO() });
  wireNewEventKindPicker('colloquio');
  document.getElementById('colloquio-delete').classList.add('hidden');
  document.getElementById('colloquio-overlay').classList.remove('hidden');
}
function closeColloquio() { document.getElementById('colloquio-overlay').classList.add('hidden'); colloquioCtx = null; }
document.getElementById('colloquio-close').addEventListener('click', closeColloquio);
document.getElementById('colloquio-cancel').addEventListener('click', closeColloquio);
// Sincronizza (in background, senza bloccare né condizionare il salvataggio
// locale già avvenuto) un colloquio con Google Calendar: crea/aggiorna
// l'evento gemello e, se cambia l'id, lo riporta sul record Firestore.
async function syncColloquioToGCal(anno, id, attrs, prevGcalEventId) {
  if (!GCal.hasToken()) return;
  const s = state.students.find(x => x.id === attrs.studenteId);
  const gcalEventId = await GCal.upsertEvent({
    gcalEventId: prevGcalEventId,
    title: 'Colloquio' + (s ? ' · ' + s.cognome + ' ' + s.nome : ''),
    dateISO: attrs.data, startTime: attrs.ora,
    description: [attrs.partecipanti && `Partecipanti: ${attrs.partecipanti}`, richToPlainText(attrs.note)].filter(Boolean).join('\n'),
    location: attrs.meetLink,
  });
  if (gcalEventId && gcalEventId !== prevGcalEventId) {
    await DB.updateColloquio(anno, id, { gcalEventId });
    if (state.view === 'colloqui' || state.view === 'calendario') renderView();
  }
}
onSave('colloquio-save', async () => {
  const val = id => document.getElementById(id)?.value.trim() ?? '';
  const data = val('cl-data');
  if (!data) { uiAlert('La data è obbligatoria.'); return; }
  const attrs = { data, ora: val('cl-ora'), studenteId: val('cl-studente'), partecipanti: val('cl-partecipanti'), meetLink: val('cl-meet') };
  const anno = annoFromData(data);
  try {
    // La nota si scrive dalla pagina dedicata (non da questo modale): va
    // preservata esplicitamente solo nel caso "cambio di A.S." (rimuovi +
    // ricrea), perché altrimenti "note" non specificata verrebbe azzerata da
    // _newColloquio. Nel caso "stesso A.S." l'update non tocca affatto "note"
    // (Object.assign aggiorna solo le chiavi presenti in attrs).
    const existing = colloquioCtx ? DB.getColloqui(colloquioCtx.anno).find(x => x.id === colloquioCtx.id) : null;
    const prevGcalEventId = existing?.gcalEventId || '';
    let targetId;
    if (colloquioCtx) {
      if (anno !== colloquioCtx.anno) {
        await DB.removeColloquio(colloquioCtx.anno, colloquioCtx.id);
        targetId = (await DB.addColloquio(anno, { ...attrs, note: existing?.note || '' })).id;
      } else {
        await DB.updateColloquio(colloquioCtx.anno, colloquioCtx.id, attrs);
        targetId = colloquioCtx.id;
      }
    } else {
      targetId = (await DB.addColloquio(anno, attrs)).id;
    }
    closeColloquio();
    renderAll();
    syncColloquioToGCal(anno, targetId, { ...attrs, note: existing?.note || '' }, prevGcalEventId);
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('colloquio-delete').addEventListener('click', async () => {
  if (!colloquioCtx) return;
  if (!await uiConfirm('Eliminare questo colloquio?')) return;
  try {
    const prevGcalEventId = DB.getColloqui(colloquioCtx.anno).find(x => x.id === colloquioCtx.id)?.gcalEventId;
    await DB.removeColloquio(colloquioCtx.anno, colloquioCtx.id);
    closeColloquio();
    renderAll();
    if (prevGcalEventId) GCal.deleteEvent(prevGcalEventId);
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Appuntamenti: collegi docenti, consigli di classe, incontri (anche
//    pomeridiani/online) — sezione a sé, separata dai Colloqui ──────────
function appuntamentiRows() {
  const anni = state.year !== 'all' ? [state.year] : [...new Set([...allYears(), ...DB.getAppuntamentiAnni()])];
  const rows = [];
  anni.forEach(anno => DB.getAppuntamenti(anno).forEach(a => rows.push({ anno, a })));
  return rows.sort((x, y) => (x.a.data + (x.a.ora || '')).localeCompare(y.a.data + (y.a.ora || '')));
}
function appuntamentoFormBody(a) {
  return `
    <fieldset class="ev-group"><legend>Cosa</legend>
      <div class="vf-row">
        <label class="vf-label">Tipo
          <select class="vf-input" id="ap-tipo">
            ${Object.entries(TIPI_APPUNTAMENTO).map(([k, l]) => `<option value="${k}" ${a.tipo === k ? 'selected' : ''}>${escHtml(l)}</option>`).join('')}
          </select>
        </label>
        <label class="vf-label">Classe (facoltativa)
          <input class="vf-input" id="ap-classe" list="ap-classi-list" value="${escHtml(a.classe || '')}" autocomplete="off"/>
          <datalist id="ap-classi-list">${allClasses(state.students, state.year, 'all').map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
        </label>
      </div>
      <label class="vf-label">Oggetto<input class="vf-input" id="ap-oggetto" placeholder="es. Scrutini primo quadrimestre" value="${escHtml(a.oggetto || '')}"/></label>
    </fieldset>
    <fieldset class="ev-group"><legend>Quando</legend>
      <div class="vf-row vf-row-3">
        <label class="vf-label">Data<input type="date" class="vf-input" id="ap-data" value="${escHtml(a.data || todayISO())}"/></label>
        <label class="vf-label">Inizio<input type="time" class="vf-input" id="ap-ora" value="${escHtml(a.ora || '')}"/></label>
        <label class="vf-label">Fine<input type="time" class="vf-input" id="ap-ora-fine" value="${escHtml(a.oraFine || '')}"/></label>
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Dove</legend>
      <div class="vf-row">
        <label class="vf-label">Modalità
          <select class="vf-input" id="ap-modalita">
            <option value="presenza" ${a.modalita !== 'online' ? 'selected' : ''}>In presenza</option>
            <option value="online" ${a.modalita === 'online' ? 'selected' : ''}>Online</option>
          </select>
        </label>
        <label class="vf-label">Luogo<input class="vf-input" id="ap-luogo" placeholder="es. Aula magna" value="${escHtml(a.luogo || '')}"/></label>
      </div>
      <label class="vf-label">Link Meet<input type="url" class="vf-input" id="ap-meet" placeholder="https://meet.google.com/…" value="${escHtml(a.meetLink || '')}"/></label>
    </fieldset>`;
}
let appuntamentoCtx = null;
function openAppuntamento(anno, id) {
  const a = DB.getAppuntamenti(anno).find(x => x.id === id);
  if (!a) return;
  appuntamentoCtx = { anno, id };
  document.getElementById('appuntamento-title').textContent = 'Modifica appuntamento';
  document.getElementById('appuntamento-body').innerHTML = newEventKindPickerHtml(null, a.data) + appuntamentoFormBody(a);
  wireEventHead('appuntamento');
  document.getElementById('appuntamento-delete').classList.remove('hidden');
  document.getElementById('appuntamento-overlay').classList.remove('hidden');
}
function openAppuntamentoNew(defaults = {}) {
  appuntamentoCtx = null;
  document.getElementById('appuntamento-title').textContent = 'Nuovo evento';
  document.getElementById('appuntamento-body').innerHTML = newEventKindPickerHtml('appuntamento', defaults.data) +
    appuntamentoFormBody({ data: defaults.data || todayISO(), classe: defaults.classe || '', tipo: 'incontro', modalita: 'presenza' });
  wireNewEventKindPicker('appuntamento');
  document.getElementById('appuntamento-delete').classList.add('hidden');
  document.getElementById('appuntamento-overlay').classList.remove('hidden');
}
function closeAppuntamento() { document.getElementById('appuntamento-overlay').classList.add('hidden'); appuntamentoCtx = null; }
document.getElementById('appuntamento-close').addEventListener('click', closeAppuntamento);
document.getElementById('appuntamento-cancel').addEventListener('click', closeAppuntamento);
// Sincronizza (in background, senza bloccare né condizionare il salvataggio
// locale già avvenuto) un appuntamento con Google Calendar: crea/aggiorna
// l'evento gemello e, se cambia l'id, lo riporta sul record Firestore.
async function syncAppuntamentoToGCal(anno, id, attrs, prevGcalEventId) {
  if (!GCal.hasToken()) return;
  const gcalEventId = await GCal.upsertEvent({
    gcalEventId: prevGcalEventId,
    title: (TIPI_APPUNTAMENTO[attrs.tipo] || attrs.tipo) + (attrs.oggetto ? ' · ' + attrs.oggetto : ''),
    dateISO: attrs.data, startTime: attrs.ora, endTime: attrs.oraFine,
    description: [attrs.classe && `Classe: ${attrs.classe}`, attrs.modalita === 'online' ? 'Online' : 'In presenza', richToPlainText(attrs.note)].filter(Boolean).join('\n'),
    location: attrs.modalita === 'online' ? (attrs.meetLink || attrs.luogo) : (attrs.luogo || attrs.meetLink),
  });
  if (gcalEventId && gcalEventId !== prevGcalEventId) {
    await DB.updateAppuntamento(anno, id, { gcalEventId });
    if (state.view === 'appuntamenti' || state.view === 'calendario') renderView();
  }
}
onSave('appuntamento-save', async () => {
  const val = id => document.getElementById(id)?.value.trim() ?? '';
  const data = val('ap-data');
  if (!data) { uiAlert('La data è obbligatoria.'); return; }
  const attrs = {
    tipo: val('ap-tipo') || 'incontro', data, ora: val('ap-ora'), oraFine: val('ap-ora-fine'),
    modalita: val('ap-modalita') || 'presenza', classe: val('ap-classe'), oggetto: val('ap-oggetto'),
    luogo: val('ap-luogo'), meetLink: val('ap-meet'),
  };
  const anno = annoFromData(data);
  try {
    // La nota si scrive dalla pagina dedicata (non da questo modale): va
    // preservata esplicitamente solo nel caso "cambio di A.S." (rimuovi +
    // ricrea); nel caso "stesso A.S." l'update non tocca "note" (Object.assign
    // aggiorna solo le chiavi presenti in attrs).
    const existing = appuntamentoCtx ? DB.getAppuntamenti(appuntamentoCtx.anno).find(x => x.id === appuntamentoCtx.id) : null;
    const prevGcalEventId = existing?.gcalEventId || '';
    let targetId;
    if (appuntamentoCtx) {
      if (anno !== appuntamentoCtx.anno) {
        await DB.removeAppuntamento(appuntamentoCtx.anno, appuntamentoCtx.id);
        targetId = (await DB.addAppuntamento(anno, { ...attrs, note: existing?.note || '' })).id;
      } else {
        await DB.updateAppuntamento(appuntamentoCtx.anno, appuntamentoCtx.id, attrs);
        targetId = appuntamentoCtx.id;
      }
    } else {
      targetId = (await DB.addAppuntamento(anno, attrs)).id;
    }
    closeAppuntamento();
    renderAll();
    syncAppuntamentoToGCal(anno, targetId, { ...attrs, note: existing?.note || '' }, prevGcalEventId);
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('appuntamento-delete').addEventListener('click', async () => {
  if (!appuntamentoCtx) return;
  if (!await uiConfirm('Eliminare questo appuntamento?')) return;
  try {
    const prevGcalEventId = DB.getAppuntamenti(appuntamentoCtx.anno).find(x => x.id === appuntamentoCtx.id)?.gcalEventId;
    await DB.removeAppuntamento(appuntamentoCtx.anno, appuntamentoCtx.id);
    closeAppuntamento();
    renderAll();
    if (prevGcalEventId) GCal.deleteEvent(prevGcalEventId);
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Uscite didattiche: titolo, giorno, ora inizio/fine, classe. Oltre alla
//    propria sezione, compaiono in Dashboard (mese corrente), Calendario e
//    Lezioni (posizionate nella scansione oraria se ora inizio/fine sono
//    specificate — vedi periodiOverlapping più sotto) ──────────────────────
function usciteRows() {
  const anni = state.year !== 'all' ? [state.year] : [...new Set([...allYears(), ...DB.getUsciteAnni()])];
  const rows = [];
  anni.forEach(anno => DB.getUscite(anno).forEach(u => rows.push({ anno, u })));
  return rows.sort((x, y) => (x.u.data + (x.u.oraInizio || '')).localeCompare(y.u.data + (y.u.oraInizio || '')));
}
// Classi selezionate nel modale in corso (multi-selezione a chip, non un
// <select multiple>: più leggibile e coerente con lo stile a pillole già
// usato altrove, es. .cal-legend-chip) — reinizializzato a ogni apertura
let usSelectedClassi = new Set();
function uscitaFormBody(u) {
  usSelectedClassi = new Set(u.classi || []);
  return `
    <fieldset class="ev-group"><legend>Cosa</legend>
      <div class="vf-row">
        <label class="vf-label">Titolo<input class="vf-input" id="us-titolo" placeholder="es. Visita al museo" value="${escHtml(u.titolo || '')}"/></label>
        <label class="vf-label">Luogo<input class="vf-input" id="us-luogo" placeholder="es. Museo civico" value="${escHtml(u.luogo || '')}"/></label>
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Quando</legend>
      <div class="vf-row vf-row-3">
        <label class="vf-label">Giorno<input type="date" class="vf-input" id="us-data" value="${escHtml(u.data || todayISO())}"/></label>
        <label class="vf-label">Inizio<input type="time" class="vf-input" id="us-ora-inizio" value="${escHtml(u.oraInizio || '')}"/></label>
        <label class="vf-label">Fine<input type="time" class="vf-input" id="us-ora-fine" value="${escHtml(u.oraFine || '')}"/></label>
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Classi</legend>
      <div class="vf-chip-picker" id="us-classi-picker" role="group" aria-label="Classi">${allClasses(state.students, state.year, 'all').map(c => `
        <button type="button" class="vf-chip-toggle ${usSelectedClassi.has(c) ? 'active' : ''}" aria-pressed="${usSelectedClassi.has(c)}" data-classe="${escHtml(c)}" style="${clsStyle(c)}">${escHtml(c)}</button>`).join('') || '<p class="ev-hint">Nessuna classe nell\'anno selezionato.</p>'}
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Note</legend>
      <textarea class="vf-input" id="us-note" aria-label="Note" placeholder="Accompagnatori, mezzi, autorizzazioni…">${escHtml(u.note || '')}</textarea>
    </fieldset>`;
}
function wireUsClassiPicker() {
  document.querySelectorAll('#us-classi-picker .vf-chip-toggle').forEach(btn => btn.addEventListener('click', () => {
    const c = btn.dataset.classe;
    if (usSelectedClassi.has(c)) usSelectedClassi.delete(c); else usSelectedClassi.add(c);
    btn.classList.toggle('active', usSelectedClassi.has(c));
    btn.setAttribute('aria-pressed', usSelectedClassi.has(c));
  }));
}
let uscitaCtx = null;
function openUscita(anno, id) {
  const u = DB.getUscite(anno).find(x => x.id === id);
  if (!u) return;
  uscitaCtx = { anno, id };
  document.getElementById('uscita-title').textContent = 'Modifica uscita didattica';
  document.getElementById('uscita-body').innerHTML = newEventKindPickerHtml(null, u.data) + uscitaFormBody(u);
  wireUsClassiPicker();
  wireEventHead('uscita');
  document.getElementById('uscita-delete').classList.remove('hidden');
  document.getElementById('uscita-overlay').classList.remove('hidden');
}
function openUscitaNew(defaults = {}) {
  uscitaCtx = null;
  // La classe portata da un altro modale vale solo se compare fra le chip
  // selezionabili, altrimenti resterebbe selezionata ma invisibile
  const classi = defaults.classe && allClasses(state.students, state.year, 'all').includes(defaults.classe) ? [defaults.classe] : [];
  document.getElementById('uscita-title').textContent = 'Nuovo evento';
  document.getElementById('uscita-body').innerHTML = newEventKindPickerHtml('uscita', defaults.data) + uscitaFormBody({ data: defaults.data || todayISO(), classi });
  wireUsClassiPicker();
  wireNewEventKindPicker('uscita');
  document.getElementById('uscita-delete').classList.add('hidden');
  document.getElementById('uscita-overlay').classList.remove('hidden');
}
function closeUscita() { document.getElementById('uscita-overlay').classList.add('hidden'); uscitaCtx = null; }
document.getElementById('uscita-close').addEventListener('click', closeUscita);
document.getElementById('uscita-cancel').addEventListener('click', closeUscita);
onSave('uscita-save', async () => {
  const val = id => document.getElementById(id)?.value.trim() ?? '';
  const data = val('us-data');
  const titolo = val('us-titolo');
  if (!data) { uiAlert('Il giorno è obbligatorio.'); return; }
  if (!titolo) { uiAlert('Il titolo è obbligatorio.'); return; }
  const attrs = { titolo, data, oraInizio: val('us-ora-inizio'), oraFine: val('us-ora-fine'), luogo: val('us-luogo'), classi: [...usSelectedClassi], note: val('us-note') };
  const anno = annoFromData(data);
  try {
    if (uscitaCtx) {
      if (anno !== uscitaCtx.anno) {
        await DB.removeUscita(uscitaCtx.anno, uscitaCtx.id);
        await DB.addUscita(anno, attrs);
      } else {
        await DB.updateUscita(uscitaCtx.anno, uscitaCtx.id, attrs);
      }
    } else {
      await DB.addUscita(anno, attrs);
    }
    closeUscita();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('uscita-delete').addEventListener('click', async () => {
  if (!uscitaCtx) return;
  if (!await uiConfirm('Eliminare questa uscita didattica?')) return;
  try {
    await DB.removeUscita(uscitaCtx.anno, uscitaCtx.id);
    closeUscita();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Pagina Nota (Colloquio/Appuntamento): non modale, sostituisce il main
//    come "Scheda alunno"/"Scheda classe" — solo il testo libero (titolo,
//    elenchi, checkbox). I campi data/ora/ecc. restano nel modale compatto
//    sopra (icona matita), aperto da qui con "Modifica dati" ──────────────
function itemNoteRecord(ctx) {
  if (!ctx) return null;
  return ctx.kind === 'colloquio'
    ? DB.getColloqui(ctx.anno).find(x => x.id === ctx.id)
    : DB.getAppuntamenti(ctx.anno).find(x => x.id === ctx.id);
}
function openItemNote(kind, anno, id) {
  const rec = kind === 'colloquio' ? DB.getColloqui(anno).find(x => x.id === id) : DB.getAppuntamenti(anno).find(x => x.id === id);
  if (!rec) return;
  state.previousView = state.view === 'item-note' ? state.previousView : state.view;
  state.noteCtx = { kind, anno, id };
  setView('item-note');
}
function backFromItemNote() {
  state.noteCtx = null;
  state.view = state.previousView || 'calendario';
  renderView();
}
document.getElementById('note-back').addEventListener('click', backFromItemNote);
document.getElementById('note-edit-props').addEventListener('click', () => {
  const ctx = state.noteCtx;
  if (!ctx) return;
  if (ctx.kind === 'colloquio') openColloquio(ctx.anno, ctx.id);
  else openAppuntamento(ctx.anno, ctx.id);
});
function renderItemNote() {
  const ctx = state.noteCtx;
  const rec = itemNoteRecord(ctx);
  if (!ctx || !rec) { backFromItemNote(); return; }
  let title, meta;
  if (ctx.kind === 'colloquio') {
    const s = state.students.find(x => x.id === rec.studenteId);
    title = s ? `${s.cognome} ${s.nome}` : 'Colloquio';
    meta = ['Colloquio', fmtData(rec.data), rec.ora, s ? classeOf(s, ctx.anno) : ''].filter(Boolean).join(' · ');
  } else {
    title = rec.oggetto || TIPI_APPUNTAMENTO[rec.tipo] || rec.tipo;
    meta = [TIPI_APPUNTAMENTO[rec.tipo] || rec.tipo, fmtData(rec.data), rec.oraFine ? `${rec.ora || '—'}–${rec.oraFine}` : rec.ora, rec.luogo].filter(Boolean).join(' · ');
  }
  document.getElementById('note-title').textContent = title;
  document.getElementById('note-meta').textContent = meta;
  document.getElementById('note-editor-wrap').innerHTML = richToolbarHtml('note');
  wireRichToolbar('note');
  setRichValue('note', rec.note);
}
onSave('note-save', async () => {
  const ctx = state.noteCtx;
  if (!ctx) return;
  const note = getRichValue('note');
  try {
    if (ctx.kind === 'colloquio') {
      await DB.updateColloquio(ctx.anno, ctx.id, { note });
      const rec = DB.getColloqui(ctx.anno).find(x => x.id === ctx.id);
      syncColloquioToGCal(ctx.anno, ctx.id, rec, rec.gcalEventId);
    } else {
      await DB.updateAppuntamento(ctx.anno, ctx.id, { note });
      const rec = DB.getAppuntamenti(ctx.anno).find(x => x.id === ctx.id);
      syncAppuntamentoToGCal(ctx.anno, ctx.id, rec, rec.gcalEventId);
    }
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});

// ── Data helpers condivisi da Lezioni/Orario ─────────────────────────
// NB: mai .toISOString() su una data "solo giorno" — converte in UTC e in
// Italia (UTC+1/+2) sposta indietro di un giorno vicino alla mezzanotte
// locale. toISO legge sempre i componenti in ora locale.
function toISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function todayISO() { return toISO(new Date()); }
function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
// Anno scolastico (settembre–agosto) a cui appartiene una data specifica
function annoFromData(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d)) return DB.currentAnno();
  const y = d.getMonth() + 1 >= 9 ? d.getFullYear() : d.getFullYear() - 1;
  return `${y}/${String((y + 1) % 100).padStart(2, '0')}`;
}
const DOW_LABELS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
function dowLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return isNaN(d) ? '' : DOW_LABELS[(d.getDay() + 6) % 7];
}
// Salva una modifica inline (Lezioni/Compiti): se cambia la data e questa
// ricade in un altro anno scolastico, sposta il record nel pacchetto giusto
async function inlineUpdateLezione(anno, id, patch) {
  try {
    if (patch.data) {
      const newAnno = annoFromData(patch.data);
      if (newAnno !== anno) {
        const l = DB.getLezioni(anno).find(x => x.id === id);
        if (l) {
          await DB.removeLezione(anno, id);
          await DB.addLezione(newAnno, { ...l, ...patch });
        }
        renderAll();
        return;
      }
    }
    await DB.updateLezione(anno, id, patch);
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
}
function startOfWeek(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

// ── Vista Lezioni (registro, elenco/settimana/calendario, import CSV) ──
// Le lezioni sono salvate per anno scolastico (come i voti): con "Tutti gli
// anni" nel filtro si aggregano tutti gli anni conosciuti.
function lezioniRows() {
  const anni = state.year !== 'all' ? [state.year] : allYears();
  const rows = [];
  anni.forEach(anno => DB.getLezioni(anno).forEach(l => rows.push({ anno, l })));
  return rows.filter(({ anno, l }) => {
    if (state.klass !== 'all' && l.classe !== state.klass) return false;
    if (state.istituto !== 'all' && DB.istitutoOf(anno, l.classe) !== state.istituto) return false;
    if (state.filtroDa && l.data < state.filtroDa) return false;
    if (state.filtroA && l.data > state.filtroA) return false;
    return true;
  });
}
function lezioniRowsSorted() {
  return sortRows('lezioni', lezioniRows(), {
    data: r => r.l.data, ora: r => +r.l.ora || 0, classe: r => r.l.classe,
    materia: r => r.l.materia, argomento: r => r.l.argomento,
  });
}

function renderLezioni() {
  document.getElementById('lez-elenco-view').classList.toggle('hidden', state.lezView !== 'elenco');
  document.getElementById('lez-settimana-view').classList.toggle('hidden', state.lezView !== 'settimana');
  document.getElementById('lez-calendario-view').classList.toggle('hidden', state.lezView !== 'calendario');
  document.querySelectorAll('#lez-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.lv === state.lezView));
  document.getElementById('btn-lezioni-raggruppa').classList.toggle('hidden', state.lezView !== 'elenco');
  syncRaggruppaBtn('lezioni');
  document.querySelectorAll('#view-lezioni .tb-nav').forEach(n => n.classList.toggle('hidden', n.dataset.nav !== state.lezView));

  const rows = lezioniRowsSorted();
  document.getElementById('lezioni-count').textContent = `${rows.length} lezion${rows.length === 1 ? 'e' : 'i'}`;

  if (state.lezView === 'elenco') renderLezioniElenco(rows);
  else if (state.lezView === 'settimana') renderLezioniSettimana();
  else renderLezioniCalendario();
}

function updateLezioniBulkBar() {
  const bar = document.getElementById('lezioni-bulk-bar');
  const n = state.lezioniSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('lezioni-sel-count').textContent = `${n} lezion${n === 1 ? 'e' : 'i'} selezionat${n === 1 ? 'a' : 'e'}`;
}

const DOW_ORDER_LEZ = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
// Le 4 dimensioni di raggruppamento offerte dal menu "Raggruppa" di Lezioni
const LEZ_GROUP_FIELDS = {
  classe: { get: r => r.l.classe },
  materia: { get: r => r.l.materia },
  giorno: { get: r => dowLabel(r.l.data), cmp: (a, b) => DOW_ORDER_LEZ.indexOf(a) - DOW_ORDER_LEZ.indexOf(b) },
  ora: { get: r => r.l.ora ? `${r.l.ora}ª ora` : '', cmp: (a, b) => (parseInt(a) || 0) - (parseInt(b) || 0) },
};
function renderLezioniElenco(rows) {
  const wrap = document.getElementById('lezioni-wrap');
  const empty = document.getElementById('lezioni-empty');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('lezioni-groups');

  const visibleKeys = new Set(rows.map(({ anno, l }) => anno + '|' + l.id));
  [...state.lezioniSelected].forEach(k => { if (!visibleKeys.has(k)) state.lezioniSelected.delete(k); });
  updateLezioniBulkBar();
  const selAllBtn = document.getElementById('btn-lezioni-select-all');
  const allSel = rows.length > 0 && rows.every(({ anno, l }) => state.lezioniSelected.has(anno + '|' + l.id));
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  if (!rows.length) {
    wrap.innerHTML = ''; panel.classList.add('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  const classiList = allClasses(state.students, state.year, 'all');
  const materieList = materieNamesLezioni();

  const lezioneRowHtml = ({ anno, l }) => {
    const key = anno + '|' + l.id;
    return `
      <tr class="lez-row ${state.lezioniSelected.has(key) ? 'selected' : ''}" data-anno="${escHtml(anno)}" data-id="${l.id}" data-key="${escHtml(key)}">
        <td><input type="date" class="vf-input lez-field" data-f="data" value="${escHtml(l.data)}"/></td>
        <td class="col-hide-m vt-mono">${dowLabel(l.data)}</td>
        <td class="col-hide-m"><input type="number" class="vf-input lez-field" data-f="ora" min="1" max="${ORE_MAX}" value="${escHtml(l.ora || '')}"/></td>
        <td><input class="vf-input lez-field" data-f="classe" list="lez-elenco-classi" value="${escHtml(l.classe || '')}"/></td>
        <td><input class="vf-input lez-field" data-f="materia" list="lez-elenco-materie" value="${escHtml(l.materia || '')}"/></td>
        <td class="col-hide-m"><input class="vf-input lez-field" data-f="argomento" value="${escHtml(l.argomento || '')}"/></td>
      </tr>`;
  };
  const lezioniThead = `
      <th class="sortable" data-sort="data">Data${sortIcon('lezioni', 'data')}</th>
      <th class="col-hide-m">Giorno</th>
      <th class="col-hide-m sortable" data-sort="ora">Ora${sortIcon('lezioni', 'ora')}</th>
      <th class="sortable" data-sort="classe">Classe${sortIcon('lezioni', 'classe')}</th>
      <th class="sortable" data-sort="materia">Materia${sortIcon('lezioni', 'materia')}</th>
      <th class="col-hide-m sortable" data-sort="argomento">Argomento${sortIcon('lezioni', 'argomento')}</th>`;
  const groupField = state.raggruppa.lezioni;
  const groupCfg = groupField ? LEZ_GROUP_FIELDS[groupField] : null;
  const datalistsHtml = `<datalist id="lez-elenco-classi">${classiList.map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
       <datalist id="lez-elenco-materie">${materieList.map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>`;
  let activeContainer;
  if (groupField) {
    panel.classList.add('hidden');
    wrap.innerHTML = datalistsHtml;
    groupsWrap.classList.remove('hidden');
    groupsWrap.innerHTML = groupedTablePanels(rows, groupCfg.get, lezioniThead, lezioneRowHtml, 'lez-elenco-table', { compareFn: groupCfg.cmp, pageKeyPrefix: 'lezioni-' + groupField });
    activeContainer = groupsWrap;
  } else {
    panel.classList.remove('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    wrap.innerHTML = `<table class="voti-table lez-elenco-table"><thead><tr>${lezioniThead}</tr></thead><tbody>${rows.map(lezioneRowHtml).join('')}</tbody></table>` + datalistsHtml;
    activeContainer = wrap;
  }

  activeContainer.querySelectorAll('.lez-field').forEach(inp => inp.addEventListener('change', () => {
    const { anno, id } = inp.closest('tr').dataset;
    inlineUpdateLezione(anno, id, { [inp.dataset.f]: inp.value });
  }));
  // Niente più checkbox: click sulla riga (fuori da campi/bottoni) seleziona,
  // come Alunni/Classi/Voti. In mobile espande invece di selezionare.
  activeContainer.querySelectorAll('.lez-row').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('.lez-field')) return;
    if (isMobileWidth()) { toggleRowExpand(row); return; }
    const key = row.dataset.key;
    if (state.lezioniSelected.has(key)) state.lezioniSelected.delete(key);
    else state.lezioniSelected.add(key);
    row.classList.toggle('selected');
    updateLezioniBulkBar();
    const stillAll = rows.length > 0 && rows.every(({ anno, l }) => state.lezioniSelected.has(anno + '|' + l.id));
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(activeContainer, 'lezioni', renderLezioni);
}

// Griglia come l'Orario: prima colonna sempre ora 1..ORE_MAX, colonne = giorni
// (mai la domenica; niente sabato se disattivato in Orario per quell'anno)
// La settimana sul telefono (il CSS mostra questa al posto della griglia): in
// alto i giorni, con un quadratino del colore di ogni lezione; sotto, il giorno
// scelto ora per ora. Così sta tutto nella larghezza dello schermo.
function lezGiornoHtml({ days, anno, byDate, apptByDate, usciteByDate, usciteExtraByDate, oreMostrate, periodiSett }) {
  const oggi = todayISO(), isos = days.map(toISO);
  if (!isos.includes(state.lezDay)) state.lezDay = isos.includes(oggi) ? oggi : isos[0];
  const sel = state.lezDay;
  const lezDi = iso => [...(byDate[iso] || [])].sort((x, y) => (+x.l.ora || 99) - (+y.l.ora || 99));
  const tabs = days.map((d, i) => {
    const iso = isos[i], lez = lezDi(iso);
    return `<button type="button" class="lezg-tab ${iso === oggi ? 'is-today' : ''}" data-lez-day="${iso}" aria-pressed="${iso === sel}" aria-label="${escHtml(fmtGiornoLungo(iso))}, ${lez.length} lezion${lez.length === 1 ? 'e' : 'i'}">
      <span>${DOW_LABELS[(d.getDay() + 6) % 7]}</span><b>${d.getDate()}</b>
      <span class="lezg-dots">${lez.map(({ l }) => `<i style="${clsStyle(l.classe)}"></i>`).join('')}</span>
    </button>`;
  }).join('');
  const vac = vacanzaDi(sel), lez = lezDi(sel);
  const usciteOra = (usciteByDate[sel] || []).filter(it => it.periodi.length);
  const uscitaHtml = ({ anno: a, u }) => `<div class="week-uscita-chip" data-tipo="uscita" data-anno="${escHtml(a)}" data-id="${u.id}">${escHtml(u.titolo)}</div>`;
  const extra = (apptByDate[sel] || []).map(({ anno: a, appt }) =>
    `<div class="week-appt-chip" data-tipo="appuntamento" data-anno="${escHtml(a)}" data-id="${appt.id}">${appt.ora ? escHtml(appt.ora) + ' · ' : ''}${escHtml(appt.oggetto || TIPI_APPUNTAMENTO[appt.tipo] || appt.tipo)}</div>`)
    .concat((usciteExtraByDate[sel] || []).map(uscitaHtml));
  const riga = (ora, contenuto) => `<div class="lezg-row"><div class="lezg-ora">${ora ? `<span class="ora-mark">${ora}ª</span>${periodiSett[ora]?.inizio ? `<span>${escHtml(periodiSett[ora].inizio)}</span>` : ''}` : ''}</div><div class="lezg-cell">${contenuto}</div></div>`;
  const senzaOra = lez.filter(({ l }) => !(+l.ora >= 1 && +l.ora <= oreMostrate));
  return `
  <div class="lezg">
    <div class="lezg-tabs" role="group" aria-label="Giorni della settimana" style="--week-cols:${days.length}">${tabs}</div>
    <h3 class="lezg-title">${escHtml(fmtGiornoLungo(sel))}</h3>
    ${vac ? `<p class="lezg-vac">${escHtml(vacanzaLabel(vac))}</p>` : ''}
    ${extra.length ? `<div class="lezg-extra">${extra.join('')}</div>` : ''}
    ${[...Array(oreMostrate)].map((_, i) => {
      const ora = i + 1;
      const qui = lez.filter(({ l }) => +l.ora === ora), usc = usciteOra.filter(it => it.periodi.includes(ora));
      if (!qui.length && !usc.length) return vac ? '' : riga(ora, `<button type="button" class="lezg-add" data-date="${sel}" data-ora="${ora}" aria-label="Aggiungi una lezione alla ${ora}ª ora">Aggiungi lezione</button>`);
      return riga(ora, usc.map(uscitaHtml).join('') + qui.map(({ anno: a, l }) => lezCardHtml(a, l)).join(''));
    }).join('')}
    ${senzaOra.length ? riga('', senzaOra.map(({ anno: a, l }) => lezCardHtml(a, l)).join('')) : ''}
  </div>`;
}
function renderLezioniSettimana() {
  if (!state.lezRefDate) state.lezRefDate = todayISO();
  const start = startOfWeek(state.lezRefDate);
  const anno = annoFromData(toISO(start));
  const numGiorni = giorniAttivi(anno).length;
  const days = [...Array(numGiorni)].map((_, i) => addDays(start, i));
  // Sul telefono l'anno non si mostra, per stare su una riga
  document.getElementById('lez-week-label').innerHTML =
    `${days[0].toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })} – ${days[days.length - 1].toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })}<span class="lbl-anno"> ${days[days.length - 1].getFullYear()}</span>`;

  const byDate = {};
  lezioniRows().forEach(({ anno: a, l }) => { (byDate[l.data] ||= []).push({ anno: a, l }); });
  const today = todayISO();

  // Appuntamenti (collegi/consigli di classe/incontri) della settimana mostrata:
  // non legati a un'ora di lezione, compaiono in una riga extra sopra la
  // griglia a periodi invece che in una cella (vedi sezione "Appuntamenti")
  const apptByDate = {};
  const daysSet = new Set(days.map(toISO));
  appuntamentiRows().forEach(({ anno, a: appt }) => { if (daysSet.has(appt.data)) (apptByDate[appt.data] ||= []).push({ anno, appt }); });
  const hasAppt = Object.keys(apptByDate).length > 0;

  // Uscite didattiche della settimana: se ora inizio/fine sono specificate e
  // ricadono in una o più fasce della scansione oraria, occupano quelle celle
  // (stesso trattamento delle lezioni); altrimenti finiscono in una riga extra
  // come gli appuntamenti (vedi periodiOverlapping più sopra)
  const usciteByDate = {};
  usciteRows().forEach(({ anno, u }) => {
    if (!daysSet.has(u.data)) return;
    (usciteByDate[u.data] ||= []).push({ anno, u, periodi: periodiOverlapping(anno, u.oraInizio, u.oraFine, u.data) });
  });
  const usciteExtraByDate = {};
  Object.entries(usciteByDate).forEach(([data, items]) => {
    const senzaOra = items.filter(it => !it.periodi.length);
    if (senzaOra.length) usciteExtraByDate[data] = senzaOra;
  });
  const hasUsciteExtra = Object.keys(usciteExtraByDate).length > 0;

  // Solo le ore che servono: fino all'ultima con una fascia oraria, una lezione
  // o un'uscita in questa settimana, e mai meno di 6. Le altre si aggiungono da
  // "Nuova lezione", dove si sceglie l'ora.
  const periodiSett = orarioConfigForDate(anno, toISO(start))?.periodi || {};
  const oreMostrate = Math.min(ORE_MAX, Math.max(6,
    ...Object.keys(periodiSett).filter(o => periodiSett[o]?.inizio).map(Number),
    ...days.flatMap(d => (byDate[toISO(d)] || []).map(({ l }) => +l.ora || 0)),
    ...Object.values(usciteByDate).flat().flatMap(it => it.periodi)));

  // Griglia CSS (non <table>): con table-layout anche "fixed" un contenuto
  // interno senza vincoli (testo lungo di classe/materia) può comunque forzare
  // una colonna più larga delle altre — con minmax(0,1fr) sulle colonne-giorno
  // la larghezza uguale è garantita a prescindere dal contenuto.
  document.getElementById('lez-week-wrap').innerHTML = `
  <div class="week-grid" style="--week-cols:${days.length}">
    <div class="week-grid-head"></div>
    ${days.map(d => {
      const iso = toISO(d);
      const vac = vacanzaDi(iso);
      return `<div class="week-grid-head ${iso === today ? 'week-today-head' : ''} ${vac ? 'is-vacanza' : ''}" ${vac ? `title="${escHtml(vacanzaLabel(vac))}"` : ''}>${DOW_LABELS[(d.getDay() + 6) % 7]} ${d.getDate()}${vac ? `<div class="vac-label">${escHtml(vacanzaLabel(vac))}</div>` : ''}</div>`;
    }).join('')}
    ${hasAppt ? `<div class="week-extra-label">Appunt.</div>${days.map(d => {
      const iso = toISO(d);
      const items = apptByDate[iso] || [];
      return `<div class="week-extra-cell">${items.map(({ anno: a, appt }) => `
          <div class="week-appt-chip" data-tipo="appuntamento" data-anno="${escHtml(a)}" data-id="${appt.id}" title="${escHtml(TIPI_APPUNTAMENTO[appt.tipo] || appt.tipo)}${appt.oggetto ? ' · ' + escHtml(appt.oggetto) : ''}">${appt.ora ? escHtml(appt.ora) + ' · ' : ''}${escHtml(appt.oggetto || TIPI_APPUNTAMENTO[appt.tipo] || appt.tipo)}</div>`).join('')}</div>`;
    }).join('')}` : ''}
    ${hasUsciteExtra ? `<div class="week-extra-label">Uscite</div>${days.map(d => {
      const iso = toISO(d);
      const items = usciteExtraByDate[iso] || [];
      return `<div class="week-extra-cell">${items.map(({ anno: a, u }) => `
          <div class="week-uscita-chip" data-tipo="uscita" data-anno="${escHtml(a)}" data-id="${u.id}" title="${escHtml([u.titolo, (u.classi || []).join(', '), u.luogo].filter(Boolean).join(' · '))}">${escHtml(u.titolo)}</div>`).join('')}</div>`;
    }).join('')}` : ''}
    ${[...Array(oreMostrate)].map((_, i) => {
      const ora = i + 1;
      const last = i === oreMostrate - 1;
      return `<div class="week-ora-label ${last ? 'no-border' : ''}"><span class="ora-mark">${ora}ª</span></div>${days.map(d => {
        const iso = toISO(d);
        const cellRows = (byDate[iso] || []).filter(({ l }) => (+l.ora || 0) === ora);
        const usciteCell = (usciteByDate[iso] || []).filter(it => it.periodi.includes(ora));
        const vac = vacanzaDi(iso);
        return `<div class="week-cell ${last ? 'no-border' : ''} ${vac ? 'is-vacanza' : ''}">
            ${usciteCell.map(({ anno: a, u }) => `
              <div class="week-uscita-chip week-uscita-chip-cell" data-tipo="uscita" data-anno="${escHtml(a)}" data-id="${u.id}" title="${escHtml([u.titolo, (u.classi || []).join(', '), u.luogo].filter(Boolean).join(' · '))}">${escHtml(u.titolo)}</div>`).join('')}
            ${cellRows.map(({ anno: a, l }) => lezCardHtml(a, l)).join('')}
            ${!cellRows.length && !usciteCell.length && !vac ? `<div class="week-add" data-date="${iso}" data-ora="${ora}">+</div>` : ''}
          </div>`;
      }).join('')}`;
    }).join('')}
  </div>` + lezGiornoHtml({ days, anno, byDate, apptByDate, usciteByDate, usciteExtraByDate, oreMostrate, periodiSett });

  document.querySelectorAll('#lez-week-wrap [data-lez-day]').forEach(b => b.addEventListener('click', () => {
    state.lezDay = b.dataset.lezDay;
    renderLezioniSettimana();
    document.querySelector(`#lez-week-wrap [data-lez-day="${state.lezDay}"]`)?.focus({ preventScroll: true });
  }));
  document.querySelectorAll('#lez-week-wrap .lezg-add').forEach(b =>
    b.addEventListener('click', () => openLezioneNew(b.dataset.date, b.dataset.ora)));
  document.querySelectorAll('#lez-week-wrap .lez-card').forEach(c =>
    c.addEventListener('click', () => openLezione(c.dataset.anno, c.dataset.id)));
  document.querySelectorAll('#lez-week-wrap .week-add').forEach(b =>
    b.addEventListener('click', () => openLezioneNew(b.dataset.date, b.dataset.ora)));
  document.querySelectorAll('#lez-week-wrap .week-appt-chip').forEach(c =>
    c.addEventListener('click', () => openAppuntamento(c.dataset.anno, c.dataset.id)));
  document.querySelectorAll('#lez-week-wrap .week-uscita-chip').forEach(c =>
    c.addEventListener('click', () => openUscita(c.dataset.anno, c.dataset.id)));
  renderWeekNowLine();
}
// Linea rossa dell'ora corrente nella vista Settimana: usa le fasce orarie
// (inizio/fine per "ora") impostate in Orario per l'anno scolastico di oggi
// — non un'ora fissa, segue esattamente gli orari reali del docente. Visibile
// solo se oggi è nella settimana mostrata e l'ora attuale cade in una fascia
// oraria definita; funzione a sé (non solo dentro renderLezioniSettimana)
// così un intervallo può riposizionarla senza rifare tutta la griglia.
function renderWeekNowLine() {
  const grid = document.querySelector('#lez-week-wrap .week-grid');
  if (!grid || !state.lezRefDate) return;
  let line = grid.querySelector('.week-now-line');
  if (!line) { line = document.createElement('div'); line.className = 'week-now-line'; grid.appendChild(line); }

  const todayIso = todayISO();
  const start = startOfWeek(state.lezRefDate);
  const anno = annoFromData(toISO(start));
  const numGiorni = giorniAttivi(anno).length;
  const days = [...Array(numGiorni)].map((_, i) => addDays(start, i));
  if (!days.some(d => toISO(d) === todayIso)) { line.style.display = 'none'; return; }

  const periodi = orarioConfigForDate(annoFromData(todayIso), todayIso)?.periodi || {};
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };

  const labels = grid.querySelectorAll('.week-ora-label');
  let top = null;
  for (let ora = 1; ora <= ORE_MAX; ora++) {
    const p = periodi[ora];
    if (!p?.inizio || !p?.fine) continue;
    const startMin = toMin(p.inizio), endMin = toMin(p.fine);
    if (endMin <= startMin || nowMin < startMin || nowMin > endMin) continue;
    const rowEl = labels[ora - 1];
    if (!rowEl) continue;
    top = rowEl.offsetTop + ((nowMin - startMin) / (endMin - startMin)) * rowEl.offsetHeight;
    break;
  }
  line.style.display = top == null ? 'none' : 'block';
  if (top != null) line.style.top = top + 'px';
}
// Riposiziona la linea ogni minuto, solo se la vista Settimana è quella
// attiva (evita lavoro inutile quando si sta guardando un'altra sezione)
setInterval(() => {
  if (state.view === 'lezioni' && state.lezView === 'settimana') renderWeekNowLine();
}, 60000);

// Ore della scansione oraria (1..ORE_MAX) che si sovrappongono, anche solo
// parzialmente, alla fascia [oraInizio, oraFine] di un'uscita didattica —
// stessa logica di renderWeekNowLine (fasce dell'orario valido in quella
// data), usata per posizionare l'uscita nella cella giusta della Settimana
function periodiOverlapping(anno, oraInizio, oraFine, dateStr) {
  if (!oraInizio || !oraFine) return [];
  const periodi = orarioConfigForDate(anno, dateStr)?.periodi || {};
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  const uStart = toMin(oraInizio), uEnd = toMin(oraFine);
  if (uEnd <= uStart) return [];
  const result = [];
  for (let ora = 1; ora <= ORE_MAX; ora++) {
    const p = periodi[ora];
    if (!p?.inizio || !p?.fine) continue;
    const pStart = toMin(p.inizio), pEnd = toMin(p.fine);
    if (pEnd <= pStart) continue;
    if (pStart < uEnd && pEnd > uStart) result.push(ora);
  }
  return result;
}

function renderLezioniCalendario() {
  if (!state.lezRefDate) state.lezRefDate = todayISO();
  const ref = new Date(state.lezRefDate + 'T00:00:00');
  const year = ref.getFullYear(), month = ref.getMonth();
  const label = ref.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  document.getElementById('lez-month-label').textContent = label.charAt(0).toUpperCase() + label.slice(1);

  const lezByDay = {};
  lezioniRows().forEach(({ l }) => { (lezByDay[l.data] ||= []).push({ tipo: 'lezione', l }); });
  // Appuntamenti (collegi/consigli di classe/incontri): stesse celle delle
  // lezioni, distinti per colore (vedi sezione "Appuntamenti")
  appuntamentiRows().forEach(({ a }) => { (lezByDay[a.data] ||= []).push({ tipo: 'appuntamento', a }); });
  // Uscite didattiche: stesse celle, colore proprio
  usciteRows().forEach(({ u }) => { (lezByDay[u.data] ||= []).push({ tipo: 'uscita', u }); });

  // Stessi giorni "attivi" di Orario/Settimana: mai la domenica, niente
  // sabato se disattivato nelle impostazioni orario per quell'anno
  const anno = annoFromData(state.lezRefDate) || DB.currentAnno();
  const giorni = giorniAttivi(anno);
  const numCols = giorni.length;

  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // 0=Lun, in settimane "normali" da 7 giorni
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const gridStart = addDays(first, -startOffset);
  const totalWeeks = Math.ceil((startOffset + daysInMonth) / 7);
  const today = todayISO();
  const CAL_MAX_SHOWN = 5;

  const itemChipHtml = item => {
    if (item.tipo === 'lezione') {
      const l = item.l, titolo = lezioneTitolo(l);
      return `<div class="cal-lesson cal-lez" style="${clsStyle(l.classe)}" title="${escHtml([lezioneTesta(l), titolo].filter(Boolean).join('\n'))}"><b>${escHtml(l.classe || 'Lezione')}<span class="cl-materia">${l.classe && l.materia ? ' - ' : ' '}${escHtml(l.materia || '')}</span></b>${titolo ? `<span class="cl-titolo">${escHtml(titolo)}</span>` : ''}</div>`;
    }
    if (item.tipo === 'appuntamento') return `<div class="cal-lesson" data-tipo="appuntamento" title="${escHtml(TIPI_APPUNTAMENTO[item.a.tipo] || item.a.tipo)}${item.a.oggetto ? ' · ' + escHtml(item.a.oggetto) : ''}">${item.a.ora ? escHtml(item.a.ora) + ' · ' : ''}${escHtml(item.a.oggetto || TIPI_APPUNTAMENTO[item.a.tipo] || item.a.tipo)}</div>`;
    const oraLabel = item.u.oraFine ? `${item.u.oraInizio || '—'}–${item.u.oraFine}` : item.u.oraInizio;
    return `<div class="cal-lesson" data-tipo="uscita" title="${escHtml([item.u.titolo, (item.u.classi || []).join(', '), item.u.luogo].filter(Boolean).join(' · '))}">${oraLabel ? escHtml(oraLabel) + ' · ' : ''}${escHtml(item.u.titolo)}</div>`;
  };
  const dayCellHtml = d => {
    const iso = toISO(d);
    const dayItems = lezByDay[iso] || [];
    const shown = dayItems.slice(0, CAL_MAX_SHOWN);
    const extra = dayItems.length - shown.length;
    const vac = vacanzaDi(iso);
    return `<div class="cal-day ${d.getMonth() !== month ? 'outside' : ''} ${iso === today ? 'today' : ''} ${vac ? 'is-vacanza' : ''}" data-date="${iso}" ${vac ? `title="${escHtml(vacanzaLabel(vac))}"` : ''}>
        <span class="cd-num">${d.getDate()}</span>${vacBandHtml(vac, d, numCols)}
        <div class="cal-day-lessons">
          ${shown.map(itemChipHtml).join('')}
          ${extra > 0 ? `<div class="cal-lesson-more">+${extra} altr${extra === 1 ? 'a' : 'e'}</div>` : ''}
        </div>
      </div>`;
  };

  const grid = document.getElementById('lez-calendar-grid');
  grid.style.setProperty('--cal-cols', numCols);
  let cellsHtml = '';
  for (let w = 0; w < totalWeeks; w++) {
    for (let dow = 0; dow < numCols; dow++) cellsHtml += dayCellHtml(addDays(gridStart, w * 7 + dow));
  }
  grid.innerHTML = giorni.map(d => `<div class="cal-dow">${d}</div>`).join('') + cellsHtml;

  grid.querySelectorAll('.cal-day').forEach(cell => cell.addEventListener('click', () => {
    state.lezRefDate = cell.dataset.date;
    state.lezDay = cell.dataset.date;
    state.lezView = 'settimana';
    renderLezioni();
  }));
}

document.querySelectorAll('#lez-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  state.lezView = btn.dataset.lv;
  renderLezioni();
}));
document.getElementById('lez-week-prev').addEventListener('click', () => {
  state.lezRefDate = toISO(addDays(startOfWeek(state.lezRefDate || todayISO()), -7));
  renderLezioniSettimana();
});
document.getElementById('lez-week-next').addEventListener('click', () => {
  state.lezRefDate = toISO(addDays(startOfWeek(state.lezRefDate || todayISO()), 7));
  renderLezioniSettimana();
});
document.getElementById('lez-week-today').addEventListener('click', () => {
  state.lezRefDate = todayISO();
  state.lezDay = null; // di nuovo su oggi, se è un giorno di scuola
  renderLezioniSettimana();
});
document.getElementById('lez-month-prev').addEventListener('click', () => {
  const d = new Date((state.lezRefDate || todayISO()) + 'T00:00:00'); d.setDate(1); d.setMonth(d.getMonth() - 1);
  state.lezRefDate = toISO(d); renderLezioniCalendario();
});
document.getElementById('lez-month-next').addEventListener('click', () => {
  const d = new Date((state.lezRefDate || todayISO()) + 'T00:00:00'); d.setDate(1); d.setMonth(d.getMonth() + 1);
  state.lezRefDate = toISO(d); renderLezioniCalendario();
});
document.getElementById('lez-month-today').addEventListener('click', () => {
  state.lezRefDate = todayISO();
  renderLezioniCalendario();
});

// ── Calendario: aggrega Colloqui + Appuntamenti (Settimana/Mese/Agenda),
//    filtrabile per tipo tramite la legenda a chip — MAI le Lezioni, che
//    hanno una propria vista Settimana/Calendario dedicata ──────────────
// Elenco normalizzato degli eventi visibili, in base ai filtri di stato.calFilters
// (indipendente da stato.calRefDate: solo Calendario la usa)
function calEventsFor(sources) {
  const rows = [];
  if (sources.colloqui) colloquiRows().filter(({ c }) => colloquioCompilato(c)).forEach(({ anno, c }) => {
    const s = state.students.find(x => x.id === c.studenteId);
    rows.push({
      tipo: 'colloquio', anno, id: c.id, data: c.data, ora: c.ora || '', sortOra: c.ora || '',
      label: 'Colloquio' + (s ? ' · ' + s.cognome + ' ' + s.nome : ''),
      sub: c.partecipanti || '',
    });
  });
  if (sources.appuntamenti) appuntamentiRows().forEach(({ anno, a }) => rows.push({
    tipo: 'appuntamento', anno, id: a.id, data: a.data, ora: a.ora || '', sortOra: a.ora || '',
    // Il titolo (oggetto) è l'informazione utile a colpo d'occhio, non la
    // tipologia: la tipologia (Collegio/Consiglio/…) resta come sotto-info,
    // finché l'oggetto non è compilato (es. bozza veloce) allora fa da titolo.
    label: a.oggetto || TIPI_APPUNTAMENTO[a.tipo] || a.tipo,
    sub: TIPI_APPUNTAMENTO[a.tipo] || a.tipo,
  }));
  if (sources.uscite) usciteRows().forEach(({ anno, u }) => rows.push({
    tipo: 'uscita', anno, id: u.id, data: u.data, ora: u.oraInizio || '', sortOra: u.oraInizio || '',
    label: u.titolo, sub: [(u.classi || []).join(', '), u.luogo].filter(Boolean).join(' · '),
  }));
  return rows.sort((x, y) => (x.data + x.sortOra).localeCompare(y.data + y.sortOra));
}
function openCalEvent(ev) {
  if (ev.tipo === 'colloquio') openColloquio(ev.anno, ev.id);
  else if (ev.tipo === 'uscita') openUscita(ev.anno, ev.id);
  else openAppuntamento(ev.anno, ev.id);
}
function renderCalendario() {
  document.getElementById('cal-settimana-view').classList.toggle('hidden', state.calView !== 'settimana');
  document.getElementById('cal-mese-view').classList.toggle('hidden', state.calView !== 'mese');
  document.getElementById('cal-agenda-view').classList.toggle('hidden', state.calView !== 'agenda');
  document.getElementById('cal-elenco-view').classList.toggle('hidden', state.calView !== 'elenco');
  document.querySelectorAll('#cal-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.calv === state.calView));
  document.querySelectorAll('#cal-legend .cal-legend-chip').forEach(b => {
    b.classList.toggle('active', state.calFilters[b.dataset.src]);
    b.setAttribute('aria-pressed', String(!!state.calFilters[b.dataset.src]));
  });
  if (state.calView === 'settimana') renderCalSettimana();
  else if (state.calView === 'mese') renderCalMese();
  else if (state.calView === 'elenco') renderEventiElenco();
  else renderCalAgenda();
  const elenco = state.calView === 'elenco';
  document.getElementById('eventi-count').classList.toggle('hidden', !elenco);
  document.getElementById('btn-eventi-raggruppa').classList.toggle('hidden', !elenco);
  document.querySelectorAll('#view-calendario .tb-nav').forEach(n => n.classList.toggle('hidden', n.dataset.nav !== state.calView));
  // Agenda ed Elenco mostrano già tutti gli eventi: lì la lista accanto non serve
  document.getElementById('cal-prossimi-sec').classList.toggle('hidden', elenco || state.calView === 'agenda');
  renderCalProssimi();
  renderColloquioSlots(); // modale Orario di ricevimento, se aperto
}

// ── Elenco eventi: colloqui, appuntamenti e uscite in un'unica tabella ──
// Chiave di selezione "tipo|anno|id" (l'anno contiene "/", mai "|")
function eventoKey(tipo, anno, id) { return `${tipo}|${anno}|${id}`; }
function eventoKeyParts(k) { const [tipo, anno, id] = k.split('|'); return { tipo, anno, id }; }
// Righe normalizzate (un formato per tutti e tre i tipi), filtrate dalla
// legenda. Qui compaiono anche gli slot di ricevimento non ancora prenotati
// ("Libero"), che il calendario invece non mostra.
function eventiRows() {
  const f = state.calFilters;
  const rows = [];
  if (f.colloqui) colloquiRows().forEach(({ anno, c }) => {
    const s = state.students.find(x => x.id === c.studenteId);
    rows.push({
      tipo: 'colloquio', anno, id: c.id, data: c.data, ora: c.ora || '',
      tipoLabel: 'Colloquio',
      titolo: s ? `${s.cognome} ${s.nome}` : '', libero: !colloquioCompilato(c),
      classi: s && classeOf(s, anno) ? [classeOf(s, anno)] : [],
      dettagli: c.partecipanti || '', note: richToPlainText(c.note), meetLink: c.meetLink || '', nota: true,
    });
  });
  if (f.appuntamenti) appuntamentiRows().forEach(({ anno, a }) => rows.push({
    tipo: 'appuntamento', anno, id: a.id, data: a.data,
    ora: a.oraFine ? `${a.ora || '—'}–${a.oraFine}` : (a.ora || ''),
    tipoLabel: TIPI_APPUNTAMENTO[a.tipo] || a.tipo,
    titolo: a.oggetto || '', classi: a.classe ? [a.classe] : [],
    dettagli: [a.modalita === 'online' ? 'Online' : 'In presenza', a.luogo].filter(Boolean).join(' · '),
    note: richToPlainText(a.note), meetLink: a.meetLink || '', nota: true,
  }));
  if (f.uscite) usciteRows().forEach(({ anno, u }) => rows.push({
    tipo: 'uscita', anno, id: u.id, data: u.data,
    ora: u.oraFine ? `${u.oraInizio || '—'}–${u.oraFine}` : (u.oraInizio || ''),
    tipoLabel: 'Uscita didattica',
    titolo: u.titolo || '', classi: u.classi || [], dettagli: u.luogo || '', note: u.note || '', meetLink: '', nota: false,
  }));
  return rows.sort((x, y) => (x.data + x.ora).localeCompare(y.data + y.ora));
}
const MEET_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 10l5-3v10l-5-3"/><rect x="1" y="6" width="14" height="12" rx="2"/></svg>';
function eventoRowHtml(r) {
  const key = eventoKey(r.tipo, r.anno, r.id);
  const titolo = r.libero ? '<span class="stat-sub">Libero</span>' : escHtml(r.titolo || '—');
  const note = r.note.length > 40 ? r.note.slice(0, 40) + '…' : r.note;
  return `<tr class="row-selectable ${state.eventiSelected.has(key) ? 'selected' : ''}" data-key="${escHtml(key)}">
      <td class="vt-mono">${fmtData(r.data)}</td>
      <td class="vt-mono">${escHtml(r.ora || '—')}</td>
      <td><span class="tag-pill" data-tipo="${r.tipo}">${escHtml(r.tipoLabel)}</span></td>
      <td ${r.nota ? `class="name-open" data-tipo="${r.tipo}" data-anno="${escHtml(r.anno)}" data-id="${r.id}" title="Apri la nota"` : ''}>${titolo}</td>
      <td>${r.classi.length ? r.classi.map(c => `<span class="classe-chip" style="${clsStyle(c)}">${escHtml(c)}</span>`).join(' ') : '<span class="stat-sub">—</span>'}</td>
      <td class="col-hide-m">${escHtml(r.dettagli || '—')}</td>
      <td class="col-hide-m stat-sub" title="${escHtml(r.note)}">${escHtml(note)}</td>
      <td class="vt-actions">${r.meetLink ? `<a class="grade-meet" href="${escHtml(r.meetLink)}" target="_blank" rel="noopener" title="Apri link Meet" onclick="event.stopPropagation()">${MEET_ICON}</a>` : ''}</td>
    </tr>`;
}
function renderEventiElenco() {
  const rows = eventiRows();
  document.getElementById('eventi-count').textContent = `${rows.length} event${rows.length === 1 ? 'o' : 'i'}`;
  document.getElementById('eventi-empty').classList.toggle('hidden', !!rows.length);
  syncRaggruppaBtn('eventi');
  const visibleKeys = new Set(rows.map(r => eventoKey(r.tipo, r.anno, r.id)));
  [...state.eventiSelected].forEach(k => { if (!visibleKeys.has(k)) state.eventiSelected.delete(k); });
  updateEventiBulkBar(rows);
  const wrap = document.getElementById('eventi-wrap');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('eventi-groups');
  const thead = `<th>Data</th><th>Ora</th><th>Tipo</th><th>Titolo</th><th>Classe</th><th class="col-hide-m">Dettagli</th><th class="col-hide-m">Note</th><th></th>`;
  if (!rows.length) { wrap.innerHTML = ''; panel.classList.add('hidden'); groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = ''; return; }
  let container;
  if (state.raggruppa.eventi) {
    panel.classList.add('hidden');
    groupsWrap.classList.remove('hidden');
    // Più classi (uscite) → gruppo "3A, 4B", non una riga duplicata in ognuna
    groupsWrap.innerHTML = groupedTablePanels(rows, r => r.classi.join(', '), thead, eventoRowHtml);
    container = groupsWrap;
  } else {
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    panel.classList.remove('hidden');
    wrap.innerHTML = `<table class="voti-table"><thead><tr>${thead}</tr></thead><tbody>${rows.map(eventoRowHtml).join('')}</tbody></table>`;
    container = wrap;
  }
  container.querySelectorAll('.name-open').forEach(td => td.addEventListener('click', e => {
    e.stopPropagation();
    openItemNote(td.dataset.tipo, td.dataset.anno, td.dataset.id);
  }));
  container.querySelectorAll('tr[data-key]').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('.grade-meet') || e.target.closest('.name-open')) return;
    const key = row.dataset.key;
    if (state.eventiSelected.has(key)) state.eventiSelected.delete(key);
    else state.eventiSelected.add(key);
    row.classList.toggle('selected');
    updateEventiBulkBar(rows);
  }));
}
function updateEventiBulkBar(rows) {
  const bar = document.getElementById('eventi-bulk-bar');
  const n = state.eventiSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('eventi-sel-count').textContent = `${n} event${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
  const keys = (rows || eventiRows()).map(r => eventoKey(r.tipo, r.anno, r.id));
  const allSel = keys.length > 0 && keys.every(k => state.eventiSelected.has(k));
  const selAllBtn = document.getElementById('btn-eventi-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';
}
document.getElementById('btn-eventi-select-all').addEventListener('click', () => {
  const keys = eventiRows().map(r => eventoKey(r.tipo, r.anno, r.id));
  const allSel = keys.length > 0 && keys.every(k => state.eventiSelected.has(k));
  if (allSel) keys.forEach(k => state.eventiSelected.delete(k));
  else keys.forEach(k => state.eventiSelected.add(k));
  renderEventiElenco();
});
document.getElementById('btn-eventi-elimina-bulk').addEventListener('click', async () => {
  const sel = [...state.eventiSelected].map(eventoKeyParts);
  if (!sel.length) return;
  if (!await uiConfirm(`Eliminare ${sel.length} event${sel.length === 1 ? 'o' : 'i'}? L'azione è irreversibile.`)) return;
  try {
    // id degli eventi gemelli su Google Calendar, letti prima di eliminare
    const gcalIds = sel.map(({ tipo, anno, id }) =>
      tipo === 'colloquio' ? DB.getColloqui(anno).find(x => x.id === id)?.gcalEventId
        : tipo === 'appuntamento' ? DB.getAppuntamenti(anno).find(x => x.id === id)?.gcalEventId : '').filter(Boolean);
    for (const { tipo, anno, id } of sel) {
      if (tipo === 'colloquio') await DB.removeColloquio(anno, id);
      else if (tipo === 'appuntamento') await DB.removeAppuntamento(anno, id);
      else await DB.removeUscita(anno, id);
    }
    state.eventiSelected.clear();
    renderAll();
    gcalIds.forEach(gid => GCal.deleteEvent(gid));
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// Modale "Orario di ricevimento" (prima era un pannello della sezione Colloqui)
document.getElementById('btn-ricevimento').addEventListener('click', () => {
  renderColloquioSlots();
  document.getElementById('ricevimento-overlay').classList.remove('hidden');
});
function closeRicevimento() { document.getElementById('ricevimento-overlay').classList.add('hidden'); }
document.getElementById('ricevimento-close').addEventListener('click', closeRicevimento);

// "+" e clic su un giorno: nuovo evento (col selettore del tipo), del primo
// tipo acceso nella legenda — colloquio, appuntamento o uscita
function openNuovoEvento(data) {
  const defaults = { data: data || todayISO() };
  const f = state.calFilters;
  // L'ultimo tipo usato, se è fra quelli visibili in Calendario; altrimenti
  // il primo tipo acceso nella legenda. La lezione resta a un clic nel selettore.
  const visible = { colloquio: f.colloqui, appuntamento: f.appuntamenti, uscita: f.uscite };
  const last = state.lastEventKind;
  const kind = last && visible[last] ? last
    : f.colloqui ? 'colloquio' : f.appuntamenti ? 'appuntamento' : f.uscite ? 'uscita' : 'colloquio';
  OPEN_NEW_EVENT[kind](defaults);
}
document.querySelectorAll('#cal-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  state.calView = btn.dataset.calv;
  renderCalendario();
}));
document.querySelectorAll('#cal-legend .cal-legend-chip').forEach(btn => btn.addEventListener('click', () => {
  state.calFilters[btn.dataset.src] = !state.calFilters[btn.dataset.src];
  renderCalendario();
}));

function renderCalSettimana() {
  if (!state.calRefDate) state.calRefDate = todayISO();
  const start = startOfWeek(state.calRefDate);
  const anno = annoFromData(toISO(start));
  const numGiorni = giorniAttivi(anno).length;
  const days = [...Array(numGiorni)].map((_, i) => addDays(start, i));
  document.getElementById('cal-week-label').textContent =
    `${days[0].toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })} – ${days[days.length - 1].toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })}`;

  const daysSet = new Set(days.map(toISO));
  const byDate = {};
  calEventsFor(state.calFilters).forEach(ev => { if (daysSet.has(ev.data)) (byDate[ev.data] ||= []).push(ev); });
  const today = todayISO();

  document.getElementById('cal-week-wrap').innerHTML = `
    <div class="cal-week-grid" style="--week-cols:${days.length}">
      ${days.map(d => {
        const iso = toISO(d);
        const items = byDate[iso] || [];
        const vac = vacanzaDi(iso);
        return `<div class="cal-week-day ${iso === today ? 'today' : ''} ${vac ? 'is-vacanza' : ''}" data-date="${iso}" title="${vac ? escHtml(vacanzaLabel(vac)) + ' · ' : ''}Clic per un nuovo evento">
          <div class="cal-week-day-head ${iso === today ? 'is-today' : ''}">${DOW_LABELS[(d.getDay() + 6) % 7]} ${d.getDate()}${vac ? `<div class="vac-label">${escHtml(vacanzaLabel(vac))}</div>` : ''}</div>
          ${items.map(ev => `<div class="cal-week-chip" data-tipo="${ev.tipo}" data-anno="${escHtml(ev.anno)}" data-id="${ev.id}" title="${escHtml([ev.label, ev.sub !== ev.label ? ev.sub : ''].filter(Boolean).join(' · '))}">${ev.ora ? escHtml(ev.ora) + ' · ' : ''}${escHtml(ev.label)}</div>`).join('')}
          ${!items.length ? '<div class="cal-week-empty">—</div>' : ''}
        </div>`;
      }).join('')}
    </div>`;

  document.querySelectorAll('#cal-week-wrap .cal-week-chip').forEach(chip => chip.addEventListener('click', e => {
    e.stopPropagation();
    openCalEvent({ tipo: chip.dataset.tipo, anno: chip.dataset.anno, id: chip.dataset.id });
  }));
  document.querySelectorAll('#cal-week-wrap .cal-week-day').forEach(day => day.addEventListener('click', () => openNuovoEvento(day.dataset.date)));
}

function renderCalMese() {
  if (!state.calRefDate) state.calRefDate = todayISO();
  const ref = new Date(state.calRefDate + 'T00:00:00');
  const year = ref.getFullYear(), month = ref.getMonth();
  const label = ref.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  document.getElementById('cal-month-label').textContent = label.charAt(0).toUpperCase() + label.slice(1);

  const byDay = {};
  calEventsFor(state.calFilters).forEach(ev => { (byDay[ev.data] ||= []).push(ev); });

  const anno = annoFromData(state.calRefDate) || DB.currentAnno();
  const giorni = giorniAttivi(anno);
  const numCols = giorni.length;

  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const gridStart = addDays(first, -startOffset);
  const totalWeeks = Math.ceil((startOffset + daysInMonth) / 7);
  const today = todayISO();
  const CAL_MAX_SHOWN = 5;

  const dayCellHtml = d => {
    const iso = toISO(d);
    const dayItems = byDay[iso] || [];
    const shown = dayItems.slice(0, CAL_MAX_SHOWN);
    const extra = dayItems.length - shown.length;
    const vac = vacanzaDi(iso);
    return `<div class="cal-day ${d.getMonth() !== month ? 'outside' : ''} ${iso === today ? 'today' : ''} ${vac ? 'is-vacanza' : ''}" data-date="${iso}" ${vac ? `title="${escHtml(vacanzaLabel(vac))}"` : ''}>
        <span class="cd-num">${d.getDate()}</span>${vacBandHtml(vac, d, numCols)}
        <div class="cal-day-lessons">
          ${shown.map(ev => `<div class="cal-lesson cal-ev" data-tipo="${ev.tipo}" data-anno="${escHtml(ev.anno)}" data-id="${ev.id}" title="${escHtml([ev.label, ev.sub !== ev.label ? ev.sub : ''].filter(Boolean).join(' · '))}">${ev.ora ? escHtml(ev.ora) + ' · ' : ''}${escHtml(ev.label)}</div>`).join('')}
          ${extra > 0 ? `<div class="cal-lesson-more">+${extra} altr${extra === 1 ? 'a' : 'e'}</div>` : ''}
        </div>
      </div>`;
  };

  const grid = document.getElementById('cal-calendar-grid');
  grid.style.setProperty('--cal-cols', numCols);
  let cellsHtml = '';
  for (let w = 0; w < totalWeeks; w++) {
    for (let dow = 0; dow < numCols; dow++) cellsHtml += dayCellHtml(addDays(gridStart, w * 7 + dow));
  }
  grid.innerHTML = giorni.map(d => `<div class="cal-dow">${d}</div>`).join('') + cellsHtml;

  grid.querySelectorAll('.cal-ev').forEach(ev => ev.addEventListener('click', e => {
    e.stopPropagation();
    openCalEvent({ tipo: ev.dataset.tipo, anno: ev.dataset.anno, id: ev.dataset.id });
  }));
  // "+N altre": la settimana di quel giorno, dove si vedono tutti
  grid.querySelectorAll('.cal-lesson-more').forEach(more => more.addEventListener('click', e => {
    e.stopPropagation();
    state.calRefDate = more.closest('.cal-day').dataset.date;
    state.calView = 'settimana';
    renderCalendario();
  }));
  grid.querySelectorAll('.cal-day').forEach(cell => cell.addEventListener('click', () => openNuovoEvento(cell.dataset.date)));
}

// Accanto a settimana e mese: i prossimi eventi, qualunque periodo si guardi
function renderCalProssimi() {
  const oggi = todayISO();
  const events = calEventsFor(state.calFilters).filter(ev => ev.data >= oggi).slice(0, 8);
  const list = document.getElementById('cal-prossimi');
  list.innerHTML = events.map(ev => `
    <div class="dash-item" data-tipo="${ev.tipo}" data-anno="${escHtml(ev.anno)}" data-id="${ev.id}" tabindex="0" role="button">
      <div class="dash-item-top">${mkHtml(ev.tipo)}<span class="dash-item-ora">${escHtml([ev.data === oggi ? 'Oggi' : fmtData(ev.data), ev.ora].filter(Boolean).join(' · '))}</span></div>
      <div class="dash-item-text">${escHtml(ev.label)}</div>
    </div>`).join('') || '<p class="stat-sub">Nessun evento in programma.</p>';
  list.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () =>
    openCalEvent({ tipo: div.dataset.tipo, anno: div.dataset.anno, id: div.dataset.id })));
}
function renderCalAgenda() {
  const events = calEventsFor(state.calFilters);
  const list = document.getElementById('cal-agenda-list');
  if (!events.length) { list.innerHTML = '<p class="stat-sub" style="padding:8px 0">Nessun evento con questi filtri.</p>'; return; }
  let html = '';
  let lastData = null;
  events.forEach(ev => {
    if (ev.data !== lastData) { html += `<div class="agenda-date-head">${fmtDateIt(ev.data)}</div>`; lastData = ev.data; }
    html += `<div class="dash-item" data-tipo="${ev.tipo}" data-anno="${escHtml(ev.anno)}" data-id="${ev.id}">
      <div class="dash-item-top">
        <span class="dash-item-ora">${escHtml(ev.ora || '—')}</span>${mkHtml(ev.tipo)}
        <span class="dash-item-titolo">${escHtml(ev.label)}</span>
      </div>
      ${ev.sub && ev.sub !== ev.label ? `<div class="dash-item-text">${escHtml(ev.sub)}</div>` : ''}
    </div>`;
  });
  list.innerHTML = html;
  list.querySelectorAll('.dash-item').forEach(div => div.addEventListener('click', () =>
    openCalEvent({ tipo: div.dataset.tipo, anno: div.dataset.anno, id: div.dataset.id })));
}

document.getElementById('cal-week-prev').addEventListener('click', () => {
  state.calRefDate = toISO(addDays(startOfWeek(state.calRefDate || todayISO()), -7));
  renderCalSettimana();
});
document.getElementById('cal-week-next').addEventListener('click', () => {
  state.calRefDate = toISO(addDays(startOfWeek(state.calRefDate || todayISO()), 7));
  renderCalSettimana();
});
document.getElementById('cal-week-today').addEventListener('click', () => {
  state.calRefDate = todayISO();
  renderCalSettimana();
});
document.getElementById('cal-month-prev').addEventListener('click', () => {
  const d = new Date((state.calRefDate || todayISO()) + 'T00:00:00'); d.setDate(1); d.setMonth(d.getMonth() - 1);
  state.calRefDate = toISO(d); renderCalMese();
});
document.getElementById('cal-month-next').addEventListener('click', () => {
  const d = new Date((state.calRefDate || todayISO()) + 'T00:00:00'); d.setDate(1); d.setMonth(d.getMonth() + 1);
  state.calRefDate = toISO(d); renderCalMese();
});
document.getElementById('cal-month-today').addEventListener('click', () => {
  state.calRefDate = todayISO();
  renderCalMese();
});

// ── Modale lezione (nuova/modifica) ──────────────────────────────────
let lezioneCtx = null; // { anno, id } se in modifica, null se nuova

// Giorno (1=Lun..6=Sab) di una data, o null se domenica/data non valida
function isoDayGiorno(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d)) return null;
  const dow = (d.getDay() + 6) % 7 + 1;
  return dow >= 1 && dow <= 6 ? dow : null;
}
// Quale dei più orario definiti per l'anno vale in una data precisa (titolo
// + validità dataInizio/dataFine, entrambe facoltative): preferisce quello
// la cui validità include la data, altrimenti quello "sempre valido" (senza
// date), altrimenti il primo — usata ovunque serva "l'orario di oggi/quella
// data" (autofill Lezione, linea now, posizionamento Uscite, sabato attivo…)
function orarioConfigForDate(anno, dateStr) {
  const configs = DB.getOrarioConfigs(anno);
  if (!configs.length) return null;
  const inRange = configs.find(c =>
    (c.dataInizio || c.dataFine)
    && (!c.dataInizio || dateStr >= c.dataInizio)
    && (!c.dataFine || dateStr <= c.dataFine));
  return inRange || configs.find(c => !c.dataInizio && !c.dataFine) || configs[0];
}
function orarioConfigRangeLabel(c) {
  if (!c.dataInizio && !c.dataFine) return "Tutto l'anno";
  return `dal ${c.dataInizio ? fmtDateIt(c.dataInizio) : '…'} al ${c.dataFine ? fmtDateIt(c.dataFine) : '…'}`;
}
function fmtDateIt(iso) {
  const d = new Date(iso + 'T00:00:00');
  return `${DOW_LABELS[(d.getDay() + 6) % 7]} ${d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' })}`;
}
// Prossime date (a partire dal giorno dopo `fromDateStr`) in cui quella
// classe ha già una lezione fissata nel calendario (non la proiezione della
// griglia ricorrente di Orario, ma le Lezioni realmente inserite) — per
// proporre la scadenza dei compiti come "prossima lezione di quella classe"
function nextClasseDates(anno, classe, fromDateStr, count = 8) {
  if (!classe) return [];
  const from = fromDateStr || todayISO();
  const dates = [...new Set(
    DB.getLezioni(anno).filter(l => l.classe === classe && l.data > from).map(l => l.data)
  )].sort();
  return dates.slice(0, count);
}
function scadenzaOptions(anno, classe, fromDate, existingScadenza) {
  const dates = nextClasseDates(anno, classe, fromDate);
  if (existingScadenza && !dates.includes(existingScadenza)) dates.unshift(existingScadenza);
  return dates;
}

function lezioneFormBody(l, anno) {
  const classe = l.classe || '';
  const scadOpts = scadenzaOptions(anno, classe, l.data || todayISO(), l.scadenza);
  return `
    <fieldset class="ev-group"><legend>Quando</legend>
      <div class="vf-row">
        <label class="vf-label">Data<input type="date" class="vf-input" id="lz-data" value="${escHtml(l.data || todayISO())}"/></label>
        <label class="vf-label">Ora di lezione
          <select class="vf-input" id="lz-ora">
            <option value="">—</option>
            ${[...Array(ORE_MAX)].map((_, i) => `<option value="${i + 1}" ${String(l.ora ?? '') === String(i + 1) ? 'selected' : ''}>${i + 1}ª ora</option>`).join('')}
          </select>
        </label>
      </div>
    </fieldset>
    <fieldset class="ev-group"><legend>Classe e materia</legend>
      <div class="vf-row">
        <label class="vf-label">Classe
          <input class="vf-input" id="lz-classe" list="lz-classi-list" value="${escHtml(classe)}" autocomplete="off"/>
          <datalist id="lz-classi-list">${allClasses(state.students, anno, 'all').map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
        </label>
        <label class="vf-label">Materia
          <input class="vf-input" id="lz-materia" list="lz-materie-list" value="${escHtml(l.materia || '')}" autocomplete="off"/>
          <datalist id="lz-materie-list">${materieNamesLezioni().map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>
        </label>
      </div>
      <p class="ev-hint">Scegliendo data e ora, classe e materia si compilano dall'orario.</p>
    </fieldset>
    <fieldset class="ev-group"><legend>In classe</legend>
      <label class="vf-label">Argomento
        <div class="vf-copy-wrap">
          <input class="vf-input" id="lz-argomento" value="${escHtml(l.argomento || '')}" placeholder="es. Moto rettilineo uniforme"/>
          <button type="button" class="vf-copy-btn" data-copy-target="lz-argomento" title="Copia" aria-label="Copia argomento">${COPY_ICON_SVG}</button>
        </div>
      </label>
      <label class="vf-label">Compiti
        <div class="vf-copy-wrap">
          <textarea class="vf-input vf-no-resize" id="lz-compiti" placeholder="es. Esercizi pag. 112 n. 1–10">${escHtml(l.compiti || '')}</textarea>
          <button type="button" class="vf-copy-btn" data-copy-target="lz-compiti" title="Copia" aria-label="Copia compiti">${COPY_ICON_SVG}</button>
        </div>
      </label>
      <label class="vf-label">Da consegnare per
        <select class="vf-input" id="lz-scadenza">
          <option value="__custom__">Altra data…</option>
          <option value="" ${!l.scadenza ? 'selected' : ''}>Nessuna scadenza</option>
          ${scadOpts.map(iso => `<option value="${iso}" ${l.scadenza === iso ? 'selected' : ''}>${escHtml(fmtDateIt(iso))}</option>`).join('')}
        </select>
        <input type="date" class="vf-input hidden" id="lz-scadenza-custom"/>
      </label>
    </fieldset>`;
}

// Ora/Data cambiano → propone classe+materia dall'orario di quel giorno/ora
// (resta comunque modificabile a mano, es. per una sostituzione) e riallinea
// le date di scadenza proposte alla classe corrente
function wireLezioneFormEvents(anno) {
  const dataEl = document.getElementById('lz-data');
  const oraEl = document.getElementById('lz-ora');
  const classeEl = document.getElementById('lz-classe');
  const materiaEl = document.getElementById('lz-materia');
  const scadEl = document.getElementById('lz-scadenza');
  const scadCustomEl = document.getElementById('lz-scadenza-custom');
  wireCopyButtons(document.getElementById('lezione-body'));

  // Scadenza compiti: una select con le prossime lezioni già fissate in
  // calendario per quella classe (sempre visibili, niente pill), più
  // un'opzione "Altra data…" che rivela un campo data libero — una volta
  // scelta, la data libera rientra come opzione normale della select
  // (scadenzaOptions la include sempre, vedi sopra), niente stato "custom"
  // persistente da tracciare a parte
  function refreshScadenzaOptions(overrideDate) {
    const cur = overrideDate !== undefined ? overrideDate : (scadEl.value === '__custom__' ? '' : scadEl.value);
    const effAnno = annoFromData(dataEl.value) || anno;
    const opts = scadenzaOptions(effAnno, classeEl.value.trim(), dataEl.value, cur);
    scadEl.innerHTML = '<option value="__custom__">Altra data…</option>' +
      `<option value="" ${!cur ? 'selected' : ''}>Nessuna</option>` +
      opts.map(iso => `<option value="${iso}" ${cur === iso ? 'selected' : ''}>${escHtml(fmtDateIt(iso))}</option>`).join('');
    scadCustomEl.classList.add('hidden');
    scadCustomEl.value = '';
  }
  // Niente focus() automatico sul campo data rivelato: spostare il focus da
  // dentro l'handler "change" della select stessa, mentre il browser ne sta
  // ancora committando il valore, può fargli perdere la selezione appena
  // fatta (osservato in modo riproducibile) — l'utente vi clicca da sé
  scadEl.addEventListener('change', () => {
    scadCustomEl.classList.toggle('hidden', scadEl.value !== '__custom__');
  });
  scadCustomEl.addEventListener('change', () => { if (scadCustomEl.value) refreshScadenzaOptions(scadCustomEl.value); });
  function autofillFromOrario() {
    const giorno = isoDayGiorno(dataEl.value);
    const ora = +oraEl.value;
    if (giorno && ora) {
      const effAnno = annoFromData(dataEl.value) || anno;
      const config = orarioConfigForDate(effAnno, dataEl.value);
      const slot = config?.slots.find(sl => sl.giorno === giorno && sl.ora === ora);
      if (slot) { classeEl.value = slot.classe || ''; materiaEl.value = slot.materia || ''; }
    }
    refreshScadenzaOptions();
    refreshMateriaOptionsForClasse();
    refreshClasseOptionsForMateria();
  }

  // Filtro incrociato classe↔materia: selezionare l'una restringe i
  // suggerimenti dell'altra a quelle effettivamente abbinate (da "Materie
  // insegnate" della classe, la stessa fonte di DB.materieOf usata in
  // Modifica classe) — resta comunque testo libero (datalist, non select),
  // quindi se i dati non sono tracciati per quella classe/materia si
  // ripiega sull'elenco completo invece di restare vuoto
  function refreshMateriaOptionsForClasse() {
    const effAnno = annoFromData(dataEl.value) || anno;
    const classeVal = classeEl.value.trim();
    const materieDiClasse = classeVal ? DB.materieOf(effAnno, classeVal) : [];
    const materieOpts = materieDiClasse.length ? materieDiClasse : materieNamesLezioni();
    document.getElementById('lz-materie-list').innerHTML = materieOpts.map(m => `<option value="${escHtml(m)}">`).join('');
  }
  function refreshClasseOptionsForMateria() {
    const effAnno = annoFromData(dataEl.value) || anno;
    const materiaVal = materiaEl.value.trim();
    const classiAnno = allClasses(state.students, effAnno, 'all');
    const classiConMateria = materiaVal ? classiAnno.filter(c => (DB.materieOf(effAnno, c) || []).includes(materiaVal)) : [];
    const classiOpts = classiConMateria.length ? classiConMateria : classiAnno;
    document.getElementById('lz-classi-list').innerHTML = classiOpts.map(c => `<option value="${escHtml(c)}">`).join('');
  }

  oraEl.addEventListener('change', autofillFromOrario);
  dataEl.addEventListener('change', autofillFromOrario);
  classeEl.addEventListener('change', () => refreshScadenzaOptions());
  classeEl.addEventListener('input', () => refreshScadenzaOptions());
  classeEl.addEventListener('input', refreshMateriaOptionsForClasse);
  materiaEl.addEventListener('input', refreshClasseOptionsForMateria);
  refreshMateriaOptionsForClasse();
  refreshClasseOptionsForMateria();
}

function openLezione(anno, id) {
  const l = DB.getLezioni(anno).find(x => x.id === id);
  if (!l) return;
  lezioneCtx = { anno, id };
  document.getElementById('lezione-title').textContent = 'Modifica lezione';
  document.getElementById('lezione-body').innerHTML = newEventKindPickerHtml(null, l.data) + lezioneFormBody(l, anno);
  wireEventHead('lezione');
  document.getElementById('lezione-delete').classList.remove('hidden');
  document.getElementById('lezione-overlay').classList.remove('hidden');
  wireLezioneFormEvents(anno);
}
function openLezioneNew(defaultData, defaultOra, defaultClasse) {
  lezioneCtx = null;
  const data = defaultData || todayISO();
  const anno = annoFromData(data);
  const giorno = defaultOra ? isoDayGiorno(data) : null;
  const config = giorno ? orarioConfigForDate(anno, data) : null;
  const slot = config?.slots.find(sl => sl.giorno === giorno && sl.ora === +defaultOra);
  document.getElementById('lezione-title').textContent = 'Nuovo evento';
  document.getElementById('lezione-body').innerHTML = newEventKindPickerHtml('lezione', data) + lezioneFormBody({
    data, ora: defaultOra || '',
    classe: slot?.classe || defaultClasse || (state.klass !== 'all' ? state.klass : ''),
    materia: slot?.materia || '',
  }, anno);
  wireNewEventKindPicker('lezione');
  document.getElementById('lezione-delete').classList.add('hidden');
  document.getElementById('lezione-overlay').classList.remove('hidden');
  wireLezioneFormEvents(anno);
}

// ── "+" unificato: nei modali "nuovo" (lezione, colloquio, appuntamento,
// uscita) un selettore in cima permette di passare a un altro tipo di
// evento senza chiudere e cercare la sezione giusta — es. dal "+" di Lezioni
// si aggiunge direttamente un colloquio. Data (e classe, dove esiste) già
// inserite vengono portate nel nuovo modale.
const EV_ICON = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const NEW_EVENT_KINDS = [
  { kind: 'lezione', label: 'Lezione', body: 'lezione-body', overlay: 'lezione-overlay', save: 'Salva lezione', dateId: 'lz-data',
    icon: EV_ICON('<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>') },
  { kind: 'colloquio', label: 'Colloquio', body: 'colloquio-body', overlay: 'colloquio-overlay', save: 'Salva colloquio', dateId: 'cl-data',
    icon: EV_ICON('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>') },
  { kind: 'appuntamento', label: 'Appuntamento', body: 'appuntamento-body', overlay: 'appuntamento-overlay', save: 'Salva appuntamento', dateId: 'ap-data',
    icon: EV_ICON('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>') },
  { kind: 'uscita', label: 'Uscita', body: 'uscita-body', overlay: 'uscita-overlay', save: 'Salva uscita', dateId: 'us-data',
    icon: EV_ICON('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>') },
];
// "Venerdì 28 novembre 2026": il giorno per esteso in testa alla modale
function fmtGiornoLungo(iso) {
  const d = new Date(String(iso || '') + 'T00:00:00');
  if (isNaN(d)) return '';
  const s = d.toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
// Intestazione comune delle modali evento: il giorno per esteso e, quando è
// un evento nuovo, il selettore del tipo (gruppo radio: frecce per cambiare)
function newEventKindPickerHtml(active, dateISO) {
  return `<div class="ev-head">
    <p class="ev-day" data-ev-day>${escHtml(fmtGiornoLungo(dateISO || todayISO()))}</p>
    ${active ? `<div class="ev-kinds" role="radiogroup" aria-label="Tipo di evento">${NEW_EVENT_KINDS.map(k => `
      <button type="button" role="radio" class="ev-kind" data-kind="${k.kind}" aria-checked="${k.kind === active}" tabindex="${k.kind === active ? 0 : -1}">${k.icon}<span>${k.label}</span></button>`).join('')}
    </div>` : ''}
  </div>`;
}
// Il giorno in testa segue il campo data, e il pulsante dice cosa salva
function wireEventHead(kind) {
  const k = NEW_EVENT_KINDS.find(x => x.kind === kind);
  const body = document.getElementById(k.body);
  const dateEl = document.getElementById(k.dateId);
  const dayEl = body.querySelector('[data-ev-day]');
  if (dateEl && dayEl) dateEl.addEventListener('change', () => { dayEl.textContent = fmtGiornoLungo(dateEl.value); });
  document.getElementById(`${kind}-save`).textContent = k.save;
}
const OPEN_NEW_EVENT = {
  lezione: c => openLezioneNew(c.data, undefined, c.classe),
  colloquio: c => openColloquioNew(c), appuntamento: c => openAppuntamentoNew(c), uscita: c => openUscitaNew(c),
};
function wireNewEventKindPicker(active) {
  const k = NEW_EVENT_KINDS.find(x => x.kind === active);
  const body = document.getElementById(k.body);
  state.lastEventKind = active;
  wireEventHead(active);
  const radios = [...body.querySelectorAll('.ev-kinds .ev-kind')];
  const switchTo = kind => {
    if (kind === active) return;
    const v = id => document.getElementById(id)?.value.trim() || '';
    const carry = {
      lezione: () => ({ data: v('lz-data'), classe: v('lz-classe') }),
      colloquio: () => ({ data: v('cl-data') }),
      appuntamento: () => ({ data: v('ap-data'), classe: v('ap-classe') }),
      uscita: () => ({ data: v('us-data'), classe: [...usSelectedClassi][0] || '' }),
    }[active]();
    ({ lezione: closeLezione, colloquio: closeColloquio, appuntamento: closeAppuntamento, uscita: closeUscita })[active]();
    // Cambio di tipo nella stessa modale: niente animazione d'ingresso
    const next = document.getElementById(NEW_EVENT_KINDS.find(x => x.kind === kind).overlay);
    next.classList.add('ev-switch');
    setTimeout(() => next.classList.remove('ev-switch'), 400);
    OPEN_NEW_EVENT[kind](carry);
    document.querySelector(`#${NEW_EVENT_KINDS.find(x => x.kind === kind).body} .ev-kind[aria-checked="true"]`)?.focus();
  };
  radios.forEach((btn, i) => {
    btn.addEventListener('click', () => switchTo(btn.dataset.kind));
    btn.addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      switchTo(radios[(i + step + radios.length) % radios.length].dataset.kind);
    });
  });
}
// "+ Nuovo evento" generale (barra in alto): oggi, ultimo tipo usato
function openNuovoEventoGenerale() {
  OPEN_NEW_EVENT[state.lastEventKind || 'lezione']({ data: todayISO() });
}
function closeLezione() { document.getElementById('lezione-overlay').classList.add('hidden'); lezioneCtx = null; }
document.getElementById('lezione-close').addEventListener('click', closeLezione);
document.getElementById('lezione-cancel').addEventListener('click', closeLezione);
document.getElementById('btn-add-lezione').addEventListener('click', () => openLezioneNew());
onSave('lezione-save', async () => {
  const val = id => document.getElementById(id)?.value.trim() ?? '';
  const data = val('lz-data');
  if (!data) { uiAlert('La data è obbligatoria.'); return; }
  // Se "Altra data…" è ancora selezionata (l'utente non ha confermato una
  // data nel campo rivelato), ripiega sul suo valore invece del sentinella
  const scadRaw = val('lz-scadenza');
  const scadenza = scadRaw === '__custom__' ? val('lz-scadenza-custom') : scadRaw;
  // "Note" e "Tipo" non sono più campi di questo modale (restano modificabili
  // solo altrove, es. CSV): non vanno toccati, quindi non compaiono qui —
  // updateLezione fa un merge parziale e li lascia intatti automaticamente
  const attrs = {
    data, ora: val('lz-ora'), classe: val('lz-classe'), materia: val('lz-materia'), argomento: val('lz-argomento'),
    compiti: val('lz-compiti'), scadenza,
  };
  const newAnno = annoFromData(data);
  try {
    if (lezioneCtx) {
      if (newAnno !== lezioneCtx.anno) {
        // la data è cambiata di anno scolastico: la lezione si sposta di
        // pacchetto (DB.addLezione crea un record nuovo, non un merge: note/
        // tipo vanno riportati esplicitamente per non perderli)
        const existing = DB.getLezioni(lezioneCtx.anno).find(l => l.id === lezioneCtx.id);
        await DB.removeLezione(lezioneCtx.anno, lezioneCtx.id);
        await DB.addLezione(newAnno, { ...attrs, note: existing?.note || '', tipo: existing?.tipo || '' });
      } else {
        await DB.updateLezione(lezioneCtx.anno, lezioneCtx.id, attrs);
      }
    } else {
      await DB.addLezione(newAnno, attrs);
    }
    closeLezione();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('lezione-delete').addEventListener('click', async () => {
  if (!lezioneCtx) return;
  if (!await uiConfirm('Eliminare questa lezione?')) return;
  try {
    await DB.removeLezione(lezioneCtx.anno, lezioneCtx.id);
    closeLezione();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Import CSV lezioni ────────────────────────────────────────────────
// Colonne: Data;Ora;Classe;Materia;Argomento;Note
function parseLezioniCSV(text) {
  const nSemi = (text.match(/;/g) || []).length;
  const nComma = (text.match(/,/g) || []).length;
  const delim = nSemi >= nComma ? ';' : ',';
  const rows = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    .map(l => l.split(delim).map(c => c.trim().replace(/^"|"$/g, '')));
  if (!rows.length) return [];
  const head = rows[0].map(c => c.toLowerCase());
  const hasHeader = head.some(c => c.includes('data') || c.includes('class'));
  const idx = hasHeader ? {
    data: head.findIndex(c => c.includes('data')),
    ora: head.findIndex(c => c.includes('ora')),
    classe: head.findIndex(c => c.includes('class')),
    materia: head.findIndex(c => c.includes('materia')),
    argomento: head.findIndex(c => c.includes('argoment')),
    compiti: head.findIndex(c => c.includes('compit')),
    scadenza: head.findIndex(c => c.includes('scaden')),
    note: head.findIndex(c => c.includes('note') || c.includes('comment')),
  } : { data: 0, ora: 1, classe: 2, materia: 3, argomento: 4, compiti: 5, scadenza: 6, note: 7 };
  const body = hasHeader ? rows.slice(1) : rows;
  return body.map(r => ({
    data: normDataVoto(idx.data >= 0 ? r[idx.data] : ''),
    ora: idx.ora >= 0 ? (r[idx.ora] || '') : '',
    classe: idx.classe >= 0 ? (r[idx.classe] || '') : '',
    materia: idx.materia >= 0 ? (r[idx.materia] || '') : '',
    argomento: idx.argomento >= 0 ? (r[idx.argomento] || '') : '',
    compiti: idx.compiti >= 0 ? (r[idx.compiti] || '') : '',
    scadenza: idx.scadenza >= 0 && r[idx.scadenza] ? normDataVoto(r[idx.scadenza]) : '',
    note: idx.note >= 0 ? (r[idx.note] || '') : '',
  }));
}
const lezCsvOverlay = document.getElementById('lez-csv-overlay');
function closeLezCsv() { lezCsvOverlay.classList.add('hidden'); }
document.getElementById('btn-import-lezioni').addEventListener('click', () => lezCsvOverlay.classList.remove('hidden'));
document.getElementById('lez-csv-close').addEventListener('click', closeLezCsv);
document.getElementById('lez-csv-cancel').addEventListener('click', closeLezCsv);
document.getElementById('lez-csv-choose').addEventListener('click', () => document.getElementById('lez-csv-file').click());
document.getElementById('lez-csv-template').addEventListener('click', () => {
  const oggi = fmtData(todayISO());
  const righe = [
    'Data;Ora;Classe;Materia;Argomento;Compiti;Scadenza;Note',
    `${oggi};1;3A;Matematica;Equazioni di secondo grado;Esercizi pag. 45 n. 1-10;;`,
    `${oggi};2;3A;Fisica;Moto rettilineo uniforme;;;Verifica la prossima settimana`,
  ].join('\r\n');
  downloadBlob('﻿' + righe, 'modello-lezioni.csv', 'text/csv;charset=utf-8');
});
document.getElementById('lez-csv-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const list = parseLezioniCSV(text).filter(r => r.data);
    if (!list.length) { uiAlert('Nessuna lezione trovata nel file.'); return; }
    if (!await uiConfirm(`Importare ${list.length} lezioni?`)) return;
    const perAnno = {};
    list.forEach(r => { (perAnno[annoFromData(r.data)] ||= []).push(r); });
    await DB.addLezioniBulk(perAnno);
    closeLezCsv();
    renderAll();
    uiAlert(`Importate ${list.length} lezioni.`);
  } catch (err) {
    uiAlert('File non valido: ' + err.message);
  }
});

// ── Azioni di gruppo sulle lezioni (tabella elenco) ──────────────────
document.getElementById('btn-lezioni-select-all').addEventListener('click', () => {
  const keys = lezioniRowsSorted().map(({ anno, l }) => anno + '|' + l.id);
  const allSel = keys.length > 0 && keys.every(k => state.lezioniSelected.has(k));
  if (allSel) keys.forEach(k => state.lezioniSelected.delete(k));
  else keys.forEach(k => state.lezioniSelected.add(k));
  renderLezioni();
});
document.getElementById('btn-lezioni-duplica-bulk').addEventListener('click', async () => {
  const keys = [...state.lezioniSelected].map(k => k.split('|'));
  if (!keys.length) return;
  const perAnno = {};
  keys.forEach(([anno, id]) => {
    const l = DB.getLezioni(anno).find(x => x.id === id);
    if (l) (perAnno[anno] ||= []).push({ ...l });
  });
  try {
    await DB.addLezioniBulk(perAnno);
    state.lezioniSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante la duplicazione: ' + err.message); }
});
document.getElementById('btn-lezioni-elimina-bulk').addEventListener('click', async () => {
  const keys = [...state.lezioniSelected].map(k => k.split('|'));
  if (!keys.length) return;
  if (!await uiConfirm(`Eliminare ${keys.length} lezion${keys.length === 1 ? 'e' : 'i'}? L'azione è irreversibile.`)) return;
  try {
    await DB.removeLezioniBulk(keys);
    state.lezioniSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Vista Compiti (aggrega i compiti assegnati nelle lezioni) ────────
// Un compito è un campo della lezione, non un'entità a parte: la vista
// elenca le lezioni con "compiti" valorizzato, ordinate per scadenza.
function compitiRows() {
  return lezioniRows().filter(({ l }) => l.compiti);
}
function compitiRowsSorted() {
  return sortRows('compiti', compitiRows(), {
    scadenza: r => r.l.scadenza || '9999-99-99', // senza scadenza vanno in fondo
    data: r => r.l.data, classe: r => r.l.classe, materia: r => r.l.materia,
  });
}
function updateCompitiBulkBar() {
  const bar = document.getElementById('compiti-bulk-bar');
  const n = state.compitiSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('compiti-sel-count').textContent = `${n} compit${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
}

// Fasce di scadenza, nell'ordine in cui servono: prima cosa c'è adesso, in
// fondo quello che è già passato
const COMPITI_FASCE = ['Scadono oggi', 'Prossimi 7 giorni', 'Più avanti', 'Senza scadenza', 'Già scaduti'];
function compitoFascia(l, oggi) {
  if (!l.scadenza) return COMPITI_FASCE[3];
  if (l.scadenza < oggi) return COMPITI_FASCE[4];
  if (l.scadenza === oggi) return COMPITI_FASCE[0];
  return l.scadenza <= toISO(addDays(new Date(oggi + 'T00:00:00'), 7)) ? COMPITI_FASCE[1] : COMPITI_FASCE[2];
}
function renderCompiti() {
  const rows = compitiRowsSorted();
  const wrap = document.getElementById('compiti-wrap');
  const empty = document.getElementById('compiti-empty');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('compiti-groups');
  document.getElementById('compiti-count').textContent = `${rows.length} compit${rows.length === 1 ? 'o' : 'i'}`;

  const visibleKeys = new Set(rows.map(({ anno, l }) => anno + '|' + l.id));
  [...state.compitiSelected].forEach(k => { if (!visibleKeys.has(k)) state.compitiSelected.delete(k); });
  updateCompitiBulkBar();
  const compitiAllSel = rows.length > 0 && rows.every(({ anno, l }) => state.compitiSelected.has(anno + '|' + l.id));
  const compitiSelAllBtn = document.getElementById('btn-compiti-select-all');
  compitiSelAllBtn.classList.toggle('active', compitiAllSel);
  compitiSelAllBtn.title = compitiAllSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  if (!rows.length) {
    wrap.innerHTML = ''; panel.classList.add('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  const oggi = todayISO();
  const classiList = allClasses(state.students, state.year, 'all');
  const materieList = materieNamesLezioni();
  syncRaggruppaBtn('compiti');
  const compitoRowHtml = ({ anno, l }) => {
    // Divisi per scadenza, lo dice già il titolo del gruppo: il segno serve
    // quando sono raggruppati per classe
    const scadCls = !l.scadenza ? '' : l.scadenza < oggi ? (state.raggruppa.compiti ? 'g-bad' : '') : l.scadenza === oggi ? 'g-mid' : 'g-good';
    const key = anno + '|' + l.id;
    return `
        <tr class="row-selectable ${state.compitiSelected.has(key) ? 'selected' : ''}" data-anno="${escHtml(anno)}" data-id="${l.id}" data-key="${escHtml(key)}">
          <td><input type="date" class="vf-input lez-field ${scadCls}" data-f="scadenza" value="${escHtml(l.scadenza || '')}"/></td>
          <td><input class="vf-input lez-field" data-f="classe" list="compiti-elenco-classi" value="${escHtml(l.classe || '')}"/></td>
          <td><input class="vf-input lez-field" data-f="materia" list="compiti-elenco-materie" value="${escHtml(l.materia || '')}"/></td>
          <td><input class="vf-input lez-field" data-f="compiti" value="${escHtml(l.compiti)}"/></td>
          <td class="col-hide-m"><input type="date" class="vf-input lez-field" data-f="data" value="${escHtml(l.data)}"/></td>
        </tr>`;
  };
  const compitiThead = `
      <th class="sortable" data-sort="scadenza">Scadenza${sortIcon('compiti', 'scadenza')}</th>
      <th class="sortable" data-sort="classe">Classe${sortIcon('compiti', 'classe')}</th>
      <th class="sortable" data-sort="materia">Materia${sortIcon('compiti', 'materia')}</th>
      <th>Compiti</th>
      <th class="col-hide-m sortable" data-sort="data">Assegnati il${sortIcon('compiti', 'data')}</th>`;
  const datalistsHtml = `<datalist id="compiti-elenco-classi">${classiList.map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
       <datalist id="compiti-elenco-materie">${materieList.map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>`;
  panel.classList.add('hidden');
  wrap.innerHTML = datalistsHtml;
  groupsWrap.classList.remove('hidden');
  if (state.raggruppa.compiti) {
    groupsWrap.innerHTML = groupedTablePanels(rows, r => r.l.classe, compitiThead, compitoRowHtml, 'compiti-elenco-table');
  } else {
    groupsWrap.innerHTML = groupedTablePanels(rows, r => compitoFascia(r.l, oggi), compitiThead, compitoRowHtml, 'compiti-elenco-table',
      { compareFn: (a, b) => COMPITI_FASCE.indexOf(a) - COMPITI_FASCE.indexOf(b), pageKeyPrefix: 'compiti' });
  }
  const activeContainer = groupsWrap;

  activeContainer.querySelectorAll('.lez-field').forEach(inp => inp.addEventListener('change', () => {
    const { anno, id } = inp.closest('tr').dataset;
    inlineUpdateLezione(anno, id, { [inp.dataset.f]: inp.value });
  }));
  // Niente più checkbox: click sulla riga (fuori da campi/bottoni) seleziona,
  // come Alunni/Voti/Lezioni. In mobile espande invece di selezionare.
  activeContainer.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', e => {
    if (e.target.closest('.lez-field')) return;
    if (isMobileWidth()) { toggleRowExpand(row); return; }
    const key = row.dataset.key;
    if (state.compitiSelected.has(key)) state.compitiSelected.delete(key);
    else state.compitiSelected.add(key);
    row.classList.toggle('selected');
    updateCompitiBulkBar();
    const stillAll = rows.length > 0 && rows.every(({ anno, l }) => state.compitiSelected.has(anno + '|' + l.id));
    const selAllBtn = document.getElementById('btn-compiti-select-all');
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(activeContainer, 'compiti', renderCompiti);
}
document.getElementById('btn-compiti-rimuovi-bulk').addEventListener('click', async () => {
  const keys = [...state.compitiSelected].map(k => k.split('|'));
  if (!keys.length) return;
  if (!await uiConfirm(`Rimuovere i compiti da ${keys.length} lezion${keys.length === 1 ? 'e' : 'i'}? Le lezioni restano, solo compiti/scadenza vengono cancellati.`)) return;
  try {
    await DB.clearCompitiBulk(keys);
    state.compitiSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante la rimozione: ' + err.message); }
});
document.getElementById('btn-compiti-select-all').addEventListener('click', () => {
  const keys = compitiRowsSorted().map(({ anno, l }) => anno + '|' + l.id);
  const allSel = keys.length > 0 && keys.every(k => state.compitiSelected.has(k));
  if (allSel) keys.forEach(k => state.compitiSelected.delete(k));
  else keys.forEach(k => state.compitiSelected.add(k));
  renderCompiti();
});
document.getElementById('btn-add-compito').addEventListener('click', () => openLezioneNew());

// ── Vista To-do (elenco globale, non legato all'anno scolastico) ──────
// Due viste sullo stesso elenco: Elenco (tabella con selezione/azioni di
// gruppo, come le altre sezioni) e Kanban (una colonna per stato, con
// frecce avanti/indietro per spostare — niente drag&drop reale, stesso
// principio della drag handle "solo affordance" usata altrove nel sito).
function todoRows() { return DB.getTodos(); }
function todoStatoLabel(stato) { return TODO_STATI.find(s => s.key === stato)?.label || stato; }
// Colore in base all'urgenza della scadenza, come i compiti — ma non se
// il to-do è già "fatto": non ha più senso segnalarlo come in ritardo
function todoScadCls(t) {
  if (t.stato === 'fatto' || !t.scadenza) return '';
  const oggi = todayISO();
  return t.scadenza < oggi ? 'g-bad' : t.scadenza === oggi ? 'g-mid' : 'g-good';
}
function updateTodoBulkBar() {
  const bar = document.getElementById('todo-bulk-bar');
  const n = state.todoSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('todo-sel-count').textContent = `${n} to-do selezionat${n === 1 ? 'o' : 'i'}`;
}
function todoRowHtml(t) {
  const scadCls = todoScadCls(t);
  return `<tr class="row-selectable ${state.todoSelected.has(t.id) ? 'selected' : ''}" data-id="${t.id}">
      <td>${escHtml(t.titolo)}</td>
      <td><span class="todo-pill">${mkHtml('todo-' + t.stato)}${escHtml(todoStatoLabel(t.stato))}</span></td>
      <td class="vt-mono ${scadCls}">${t.scadenza ? fmtData(t.scadenza) : '—'}</td>
    </tr>`;
}
function renderTodoElenco(unsortedList) {
  const wrap = document.getElementById('todo-elenco-wrap');
  const visibleIds = new Set(unsortedList.map(t => t.id));
  [...state.todoSelected].forEach(id => { if (!visibleIds.has(id)) state.todoSelected.delete(id); });
  updateTodoBulkBar();
  const selAllBtn = document.getElementById('btn-todo-select-all');
  const allSel = unsortedList.length > 0 && unsortedList.every(t => state.todoSelected.has(t.id));
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';

  const list = sortRows('todo', unsortedList, {
    titolo: t => t.titolo, stato: t => todoStatoLabel(t.stato), scadenza: t => t.scadenza,
  });
  wrap.innerHTML = `<table class="voti-table">
    <thead><tr>
      <th class="sortable" data-sort="titolo">Titolo${sortIcon('todo', 'titolo')}</th>
      <th class="sortable" data-sort="stato">Stato${sortIcon('todo', 'stato')}</th>
      <th class="sortable" data-sort="scadenza">Scadenza${sortIcon('todo', 'scadenza')}</th>
    </tr></thead>
    <tbody>${list.map(todoRowHtml).join('')}</tbody>
  </table>`;

  wrap.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', e => {
    const id = row.dataset.id;
    if (state.todoSelected.has(id)) state.todoSelected.delete(id);
    else state.todoSelected.add(id);
    row.classList.toggle('selected');
    updateTodoBulkBar();
    const stillAll = unsortedList.length > 0 && unsortedList.every(x => state.todoSelected.has(x.id));
    selAllBtn.classList.toggle('active', stillAll);
    selAllBtn.title = stillAll ? 'Deseleziona tutto' : 'Seleziona tutto';
  }));
  wireSort(wrap, 'todo', renderTodo);
}
document.getElementById('btn-todo-select-all').addEventListener('click', () => {
  const ids = DB.getTodos().map(t => t.id);
  const allSel = ids.length > 0 && ids.every(id => state.todoSelected.has(id));
  if (allSel) ids.forEach(id => state.todoSelected.delete(id));
  else ids.forEach(id => state.todoSelected.add(id));
  renderTodo();
});
document.getElementById('btn-todo-elimina-bulk').addEventListener('click', async () => {
  const ids = [...state.todoSelected];
  if (!ids.length) return;
  if (!await uiConfirm(`Eliminare ${ids.length} to-do?`)) return;
  try {
    await DB.saveTodos(DB.getTodos().filter(t => !ids.includes(t.id)));
    state.todoSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

function todoCardHtml(t) {
  const scadCls = todoScadCls(t);
  const idx = TODO_STATI.findIndex(s => s.key === t.stato);
  return `<div class="todo-card ${state.todoSelected.has(t.id) ? 'selected' : ''}" draggable="true" data-id="${t.id}">
      <div class="todo-card-title">${escHtml(t.titolo)}</div>
      ${t.descrizione ? `<div class="todo-card-desc">${escHtml(t.descrizione)}</div>` : ''}
      ${t.scadenza ? `<div class="todo-card-scad ${scadCls}">${fmtData(t.scadenza)}</div>` : ''}
      <div class="todo-card-actions">
        <button class="pager-arrow has-label" data-todo-prev="${t.id}" ${idx <= 0 ? 'disabled' : ''} title="Sposta indietro">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>${escHtml(TODO_STATI[idx - 1]?.label || '')}
        </button>
        <button class="pager-arrow has-label" data-todo-next="${t.id}" ${idx >= TODO_STATI.length - 1 ? 'disabled' : ''} title="Sposta avanti">${escHtml(TODO_STATI[idx + 1]?.label || '')}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </div>
    </div>`;
}
// Sposta un to-do in un nuovo stato (drag&drop o frecce), un solo salvataggio
async function setTodoStato(id, statoKey) {
  const list = DB.getTodos();
  const t = list.find(x => x.id === id);
  if (!t || t.stato === statoKey) return;
  t.stato = statoKey;
  try { await DB.saveTodos(list); renderAll(); }
  catch (err) { uiAlert('Errore durante l\'aggiornamento: ' + err.message); }
}
function moveTodoStato(id, delta) {
  const t = DB.getTodos().find(x => x.id === id);
  if (!t) return;
  const idx = TODO_STATI.findIndex(s => s.key === t.stato);
  const next = TODO_STATI[idx + delta];
  if (next) setTodoStato(id, next.key);
}
function renderTodoKanban(list) {
  const grid = document.getElementById('todo-kanban-grid');
  grid.innerHTML = TODO_STATI.map(s => {
    const items = list.filter(t => t.stato === s.key);
    return `<div class="todo-col">
      <div class="todo-col-head">${mkHtml('todo-' + s.key)}<span class="todo-col-title">${escHtml(s.label)}</span><span class="stat-sub">${items.length}</span></div>
      <div class="todo-col-body" data-stato="${s.key}">${items.map(todoCardHtml).join('') || '<p class="stat-sub" style="padding:8px 0">Nessun to-do</p>'}</div>
    </div>`;
  }).join('');

  // Clic sulla scheda → la seleziona (modifica/elimina dalla barra di
  // gruppo, come nelle tabelle); le frecce restano per spostare di stato
  grid.querySelectorAll('.todo-card').forEach(card => card.addEventListener('click', e => {
    if (e.target.closest('.pager-arrow')) return;
    const id = card.dataset.id;
    if (state.todoSelected.has(id)) state.todoSelected.delete(id);
    else state.todoSelected.add(id);
    card.classList.toggle('selected');
    updateTodoBulkBar();
  }));
  grid.querySelectorAll('[data-todo-prev]').forEach(b => b.addEventListener('click', () => moveTodoStato(b.dataset.todoPrev, -1)));
  grid.querySelectorAll('[data-todo-next]').forEach(b => b.addEventListener('click', () => moveTodoStato(b.dataset.todoNext, 1)));

  // Drag & drop reale fra colonne (a differenza della drag-handle "solo
  // affordance" usata nelle tabelle, qui il trascinamento cambia davvero lo
  // stato): dragstart sulla card, dragover/drop sul corpo della colonna.
  grid.querySelectorAll('.todo-card').forEach(card => {
    card.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', card.dataset.id);
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
  });
  grid.querySelectorAll('.todo-col-body').forEach(body => {
    body.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; body.classList.add('drag-over'); });
    body.addEventListener('dragleave', () => body.classList.remove('drag-over'));
    body.addEventListener('drop', e => {
      e.preventDefault();
      body.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain');
      if (id) setTodoStato(id, body.dataset.stato);
    });
  });
}

function renderTodoToggle() {
  document.getElementById('todo-kanban-view').classList.toggle('hidden', state.todoView !== 'kanban');
  document.getElementById('todo-elenco-view').classList.toggle('hidden', state.todoView !== 'elenco');
  document.querySelectorAll('#todo-view-toggle .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.tv === state.todoView));
}
document.querySelectorAll('#todo-view-toggle .seg-btn').forEach(btn => btn.addEventListener('click', () => {
  state.todoView = btn.dataset.tv;
  renderTodo();
}));

function renderTodo() {
  const list = todoRows();
  document.getElementById('todo-count').textContent = `${list.length} to-do`;
  renderTodoToggle();
  renderTodoElenco(list);
  renderTodoKanban(list);
}

// ── Modale to-do (nuovo/modifica) ─────────────────────────────────────
let todoCtx = null;
function todoFormBody(t) {
  return `
    <label class="vf-label">Titolo<input class="vf-input" id="td-titolo" value="${escHtml(t.titolo || '')}"/></label>
    <label class="vf-label">Descrizione<textarea class="vf-input" id="td-descrizione">${escHtml(t.descrizione || '')}</textarea></label>
    <div class="vf-row">
      <label class="vf-label">Stato
        <select class="vf-input" id="td-stato">
          ${TODO_STATI.map(s => `<option value="${s.key}" ${(t.stato || 'da_fare') === s.key ? 'selected' : ''}>${escHtml(s.label)}</option>`).join('')}
        </select>
      </label>
      <label class="vf-label">Scadenza<input type="date" class="vf-input" id="td-scadenza" value="${escHtml(t.scadenza || '')}"/></label>
    </div>`;
}
function openTodoModal(t) {
  todoCtx = t ? t.id : null;
  document.getElementById('todo-title').textContent = t ? 'Modifica to-do' : 'Nuovo to-do';
  document.getElementById('todo-body').innerHTML = todoFormBody(t || {});
  document.getElementById('todo-delete').classList.toggle('hidden', !t);
  document.getElementById('todo-overlay').classList.remove('hidden');
}
document.getElementById('btn-add-todo').addEventListener('click', () => openTodoModal(null));
function closeTodoModal() { document.getElementById('todo-overlay').classList.add('hidden'); todoCtx = null; }
document.getElementById('todo-close').addEventListener('click', closeTodoModal);
document.getElementById('todo-cancel').addEventListener('click', closeTodoModal);
onSave('todo-save', async () => {
  const titolo = document.getElementById('td-titolo').value.trim();
  if (!titolo) { uiAlert('Il titolo è obbligatorio.'); return; }
  const attrs = {
    titolo,
    descrizione: document.getElementById('td-descrizione').value.trim(),
    stato: document.getElementById('td-stato').value,
    scadenza: document.getElementById('td-scadenza').value,
  };
  const list = DB.getTodos();
  try {
    if (todoCtx) {
      const t = list.find(x => x.id === todoCtx);
      if (t) Object.assign(t, attrs);
    } else {
      list.push({ id: DB.uid(), ...attrs });
    }
    await DB.saveTodos(list);
    closeTodoModal();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});
document.getElementById('todo-delete').addEventListener('click', async () => {
  if (!todoCtx) return;
  if (!await uiConfirm('Eliminare questo to-do?')) return;
  try {
    await DB.saveTodos(DB.getTodos().filter(x => x.id !== todoCtx));
    closeTodoModal();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// ── Vacanze: periodi (da giorno a giorno, estremi inclusi) in cui la
//    scuola è chiusa. Nei calendari quei giorni sono grigi e la generazione
//    delle lezioni dall'orario li salta. ─────────────────────────────────
// Periodo di chiusura che contiene la data, o null
function vacanzaDi(iso) {
  if (!iso) return null;
  return DB.getVacanze().find(v => v.da <= iso && iso <= (v.a || v.da)) || null;
}
// Giorni di calendario fra due date ISO, estremi inclusi
function giorniTra(da, a) {
  return Math.round((new Date((a || da) + 'T00:00:00') - new Date(da + 'T00:00:00')) / 86400000) + 1;
}
// Nei mesi: banda che continua nel giorno dopo, nome solo all'inizio della
// chiusura o della settimana (nelle altre caselle è nel titolo)
function vacBandHtml(vac, d, numCols) {
  if (!vac) return '';
  const iso = toISO(d), col = (d.getDay() + 6) % 7;
  const fine = iso === (vac.a || vac.da) || col === numCols - 1;
  const nome = iso === vac.da || col === 0;
  return `<span class="vac-band ${fine ? 'is-end' : ''}"></span>${nome ? `<span class="vac-label">${escHtml(vacanzaLabel(vac))}</span>` : `<span class="sr-only">${escHtml(vacanzaLabel(vac))}</span>`}`;
}
function vacanzaLabel(v) { return v.descrizione || 'Scuola chiusa'; }
// Da settembre ad agosto: ogni chiusura è una barra larga quanto dura
function renderVacanzeStrip(list) {
  const el = document.getElementById('vacanze-strip');
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const y0 = parseInt(anno, 10);
  el.classList.toggle('hidden', !list.length || !y0);
  if (!list.length || !y0) { el.innerHTML = ''; return; }
  const day = iso => Math.round((new Date(iso + 'T12:00:00') - new Date(`${y0}-09-01T12:00:00`)) / 864e5);
  const tot = day(`${y0 + 1}-09-01`);
  const pct = n => `${(n / tot * 100).toFixed(3)}%`;
  const mesi = [...Array(12)].map((_, i) => { const d = new Date(y0, 8 + i, 1); return { da: day(toISO(d)), nome: d.toLocaleDateString('it-IT', { month: 'short' }) }; });
  const oggi = day(todayISO());
  el.innerHTML = `<div class="ys-track">
      ${mesi.map(m => `<i class="ys-month" style="left:${pct(m.da)}"></i>`).join('')}
      ${list.map(v => {
        const a = Math.max(0, day(v.da)), b = Math.min(tot, day(v.a || v.da) + 1);
        return b > a ? `<span class="ys-vac" style="left:${pct(a)};width:${pct(b - a)}" title="${escHtml([v.descrizione, `${fmtData(v.da)} – ${fmtData(v.a || v.da)}`].filter(Boolean).join(' · '))}"></span>` : '';
      }).join('')}
      ${oggi >= 0 && oggi < tot ? `<span class="ys-today" style="left:${pct(oggi)}"><span>oggi</span></span>` : ''}
    </div>
    <div class="ys-labels" aria-hidden="true">${mesi.map(m => `<span style="left:${pct(m.da)}">${escHtml(m.nome)}</span>`).join('')}</div>`;
}
function renderVacanze() {
  const list = DB.getVacanze().slice().sort((x, y) => x.da.localeCompare(y.da));
  document.getElementById('vacanze-count').textContent = `${list.length} period${list.length === 1 ? 'o' : 'i'}`;
  document.getElementById('vacanze-empty').classList.toggle('hidden', !!list.length);
  const ids = new Set(list.map(v => v.id));
  [...state.vacanzeSelected].forEach(id => { if (!ids.has(id)) state.vacanzeSelected.delete(id); });
  updateVacanzeBulkBar();
  const wrap = document.getElementById('vacanze-wrap');
  wrap.closest('.table-panel').classList.toggle('hidden', !list.length);
  renderVacanzeStrip(list);
  if (!list.length) { wrap.innerHTML = ''; return; }
  const oggi = todayISO();
  wrap.innerHTML = `<table class="voti-table">
    <thead><tr><th>Dal</th><th>Al</th><th>Giorni</th><th>Descrizione</th></tr></thead>
    <tbody>${list.map(v => {
      const n = giorniTra(v.da, v.a);
      const passata = (v.a || v.da) < oggi;
      return `<tr class="row-selectable ${state.vacanzeSelected.has(v.id) ? 'selected' : ''}" data-id="${v.id}">
        <td class="vt-mono">${fmtData(v.da)}</td>
        <td class="vt-mono">${fmtData(v.a || v.da)}</td>
        <td class="vt-mono">${n}</td>
        <td>${escHtml(v.descrizione || '—')}${passata ? ' <span class="tipo-badge">passata</span>' : ''}</td>
      </tr>`;
    }).join('')}</tbody>
  </table>`;
  wrap.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', () => {
    const id = row.dataset.id;
    if (state.vacanzeSelected.has(id)) state.vacanzeSelected.delete(id);
    else state.vacanzeSelected.add(id);
    row.classList.toggle('selected');
    updateVacanzeBulkBar();
  }));
}
function updateVacanzeBulkBar() {
  const bar = document.getElementById('vacanze-bulk-bar');
  const n = state.vacanzeSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('vacanze-sel-count').textContent = `${n} period${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
  const all = DB.getVacanze().map(v => v.id);
  const allSel = all.length > 0 && all.every(id => state.vacanzeSelected.has(id));
  const selAllBtn = document.getElementById('btn-vacanze-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';
}
document.getElementById('btn-vacanze-select-all').addEventListener('click', () => {
  const all = DB.getVacanze().map(v => v.id);
  const allSel = all.length > 0 && all.every(id => state.vacanzeSelected.has(id));
  if (allSel) all.forEach(id => state.vacanzeSelected.delete(id));
  else all.forEach(id => state.vacanzeSelected.add(id));
  renderVacanze();
});
document.getElementById('btn-vacanze-elimina-bulk').addEventListener('click', async () => {
  const ids = [...state.vacanzeSelected];
  if (!ids.length) return;
  if (!await uiConfirm(`Eliminare ${ids.length === 1 ? 'il periodo selezionato' : ids.length + ' periodi'}?`)) return;
  try {
    await DB.saveVacanze(DB.getVacanze().filter(v => !ids.includes(v.id)));
    state.vacanzeSelected.clear();
    renderAll();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});
onBulkEdit('vacanze', () => state.vacanzeSelected, id => openVacanzaModal(DB.getVacanze().find(v => v.id === id)));

let vacanzaCtx = null; // id del periodo in modifica, null se nuovo
function openVacanzaModal(v) {
  vacanzaCtx = v ? v.id : null;
  document.getElementById('vacanza-title').textContent = v ? 'Modifica vacanza' : 'Nuova vacanza';
  document.getElementById('vacanza-body').innerHTML = `
    <label class="vf-label">Descrizione<input class="vf-input" id="vc-descrizione" placeholder="es. Vacanze di Natale" value="${escHtml(v?.descrizione || '')}"/></label>
    <div class="vf-row">
      <label class="vf-label">Dal<input type="date" class="vf-input" id="vc-da" value="${escHtml(v?.da || '')}"/></label>
      <label class="vf-label">Al<input type="date" class="vf-input" id="vc-a" value="${escHtml(v?.a || '')}"/></label>
    </div>
    <p class="stat-sub">Estremi inclusi. Per un solo giorno di chiusura lascia vuoto "Al".</p>`;
  // "Al" non può precedere "Dal": se si sceglie un "Dal" successivo, lo si allinea
  const daEl = document.getElementById('vc-da'), aEl = document.getElementById('vc-a');
  daEl.addEventListener('change', () => { if (aEl.value && aEl.value < daEl.value) aEl.value = daEl.value; aEl.min = daEl.value; });
  aEl.min = daEl.value;
  document.getElementById('vacanza-overlay').classList.remove('hidden');
}
function closeVacanzaModal() { document.getElementById('vacanza-overlay').classList.add('hidden'); vacanzaCtx = null; }
document.getElementById('btn-add-vacanza').addEventListener('click', () => openVacanzaModal(null));
document.getElementById('vacanza-close').addEventListener('click', closeVacanzaModal);
document.getElementById('vacanza-cancel').addEventListener('click', closeVacanzaModal);
onSave('vacanza-save', async () => {
  const descrizione = document.getElementById('vc-descrizione').value.trim();
  const da = document.getElementById('vc-da').value;
  const a = document.getElementById('vc-a').value || da;
  if (!da) { uiAlert('Il giorno di inizio ("Dal") è obbligatorio.'); return; }
  if (a < da) { uiAlert('"Al" non può precedere "Dal".'); return; }
  const list = DB.getVacanze().slice();
  const altra = list.find(v => v.id !== vacanzaCtx && v.da <= a && da <= (v.a || v.da));
  if (altra && !await uiConfirm('', { title: 'Il periodo si sovrappone a un altro', message: `Si accavalla con "${vacanzaLabel(altra)}" (${fmtData(altra.da)}–${fmtData(altra.a || altra.da)}).`, okLabel: 'Salva comunque' })) return;
  try {
    if (vacanzaCtx) {
      const v = list.find(x => x.id === vacanzaCtx);
      if (v) Object.assign(v, { descrizione, da, a });
    } else {
      list.push({ id: DB.uid(), descrizione, da, a });
    }
    await DB.saveVacanze(list);
    closeVacanzaModal();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); return; }
  // Lezioni ancora vuote (senza argomento, compiti né note) già presenti nel
  // periodo, tipicamente generate dall'orario: si propone di toglierle.
  // Quelle compilate non si toccano mai.
  const vuote = [];
  new Set([annoFromData(da), annoFromData(a)].filter(Boolean)).forEach(anno =>
    DB.getLezioni(anno).forEach(l => { if (l.data >= da && l.data <= a && !l.argomento && !l.compiti && !l.note) vuote.push([anno, l.id]); }));
  if (vuote.length && await uiConfirm('', { title: `Eliminare ${vuote.length === 1 ? 'la lezione vuota' : `le ${vuote.length} lezioni vuote`} nel periodo?`, message: 'Sono lezioni senza argomento, compiti né note.', okLabel: 'Elimina', danger: true })) {
    try { await DB.removeLezioniBulk(vuote); renderAll(); }
    catch (err) { uiAlert('Errore durante l\'eliminazione delle lezioni: ' + err.message); }
  }
});

// ── Vista Orario (griglia settimanale ricorrente del docente, per anno) ──
// La fascia oraria si imposta una sola volta per "ora" (numero di riga) e
// vale per tutti i giorni; materia/classe restano invece per singola cella.
const GIORNI_ORARIO = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
const ORE_MAX = 10; // 1-8 mattutine + 2 pomeridiane
// Giorni da mostrare in griglia per quell'anno: esclude il sabato se
// disattivato nell'orario valido oggi (o il primo, se nessuno lo è)
function giorniAttivi(anno) {
  return orarioConfigForDate(anno, todayISO())?.sabato === false ? GIORNI_ORARIO.slice(0, 5) : GIORNI_ORARIO;
}

// Confini di un anno scolastico (1° settembre – 31 agosto), usati come
// periodo di validità di un orario quando dataInizio/dataFine non sono
// specificate ("vale tutto l'anno")
function annoDateBounds(anno) {
  const m = String(anno).match(/^(\d{4})\/(\d{2})$/);
  if (!m) return { start: '', end: '' };
  const y = +m[1];
  return { start: `${y}-09-01`, end: `${y + 1}-08-31` };
}
// Genera le Lezioni mancanti per una cella d'orario (giorno/ora/classe/
// materia), in tutte le date del periodo di validità dell'orario (o
// dell'intero anno scolastico se non specificato) che cadono in quel
// giorno — mai sovrascrive/duplica: salta le date dove per quella classe+ora
// esiste già una lezione, e non tocca/rimuove mai lezioni esistenti
async function generateLezioniForSlot(anno, config, slot) {
  if (!slot.materia && !slot.classe) return 0;
  const bounds = annoDateBounds(anno);
  const da = config.dataInizio || bounds.start;
  const a = config.dataFine || bounds.end;
  if (!da || !a) return 0;
  const dates = datesInRangeForGiorno(da, a, slot.giorno);
  const perAnno = {};
  dates.forEach(iso => {
    if (vacanzaDi(iso)) return; // scuola chiusa (Vacanze)
    const dAnno = annoFromData(iso);
    const exists = DB.getLezioni(dAnno).some(l => l.data === iso && l.classe === slot.classe && (+l.ora || 0) === slot.ora);
    if (exists) return;
    (perAnno[dAnno] ||= []).push({ data: iso, ora: slot.ora, classe: slot.classe, materia: slot.materia });
  });
  let count = 0;
  for (const [dAnno, arr] of Object.entries(perAnno)) {
    for (const l of arr) { await DB.addLezione(dAnno, l); count++; }
  }
  return count;
}
// Una cella d'orario cambiata (o liberata) si riflette sulle lezioni future
// che ne derivano: da oggi in poi, nelle date in cui vale proprio questo
// orario, stesso giorno e stessa ora, e solo se la lezione ha ancora la
// classe/materia di prima (una lezione già cambiata a mano, es. una
// sostituzione, non si tocca). Le lezioni passate restano com'erano.
// Con la cella liberata si eliminano solo le future ancora vuote (senza
// argomento, compiti o note): quelle già compilate restano.
async function propagaCellaOrario(anno, configId, oldSlot, newSlot) {
  const out = { aggiornate: 0, rimosse: 0 };
  if (!oldSlot) return out;
  if (newSlot && newSlot.classe === oldSlot.classe && newSlot.materia === oldSlot.materia) return out;
  const oggi = todayISO();
  const future = DB.getLezioni(anno).filter(l =>
    l.data >= oggi
    && isoDayGiorno(l.data) === oldSlot.giorno && (+l.ora || 0) === oldSlot.ora
    && (l.classe || '') === (oldSlot.classe || '') && (l.materia || '') === (oldSlot.materia || '')
    && orarioConfigForDate(anno, l.data)?.id === configId);
  if (!future.length) return out;
  if (newSlot) {
    await DB.updateLezioniBulk(anno, future.map(l => l.id), { classe: newSlot.classe, materia: newSlot.materia });
    out.aggiornate = future.length;
  } else {
    const vuote = future.filter(l => !l.argomento && !l.compiti && !l.note);
    if (vuote.length) await DB.removeLezioniBulk(vuote.map(l => [anno, l.id]));
    out.rimosse = vuote.length;
  }
  return out;
}
function propagaMessaggio({ aggiornate = 0, rimosse = 0 }, aggiunte = 0) {
  const parti = [];
  if (aggiornate) parti.push(`${aggiornate} lezion${aggiornate === 1 ? 'e futura aggiornata' : 'i future aggiornate'}`);
  if (rimosse) parti.push(`${rimosse} lezion${rimosse === 1 ? 'e futura vuota rimossa' : 'i future vuote rimosse'}`);
  if (aggiunte) parti.push(`${aggiunte} lezion${aggiunte === 1 ? 'e aggiunta' : 'i aggiunte'}`);
  return parti.length ? `Orario salvato: ${parti.join(', ')}.` : '';
}
async function generateLezioniForConfig(anno, config) {
  let total = 0;
  for (const slot of config.slots) total += await generateLezioniForSlot(anno, config, slot);
  return total;
}

// Più orario possono coesistere per lo stesso anno (titolo + validità da/a):
// una select in alto sceglie quale mostrare/modificare in griglia
function renderOrario() {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const configs = DB.getOrarioConfigs(anno);
  if (!configs.some(c => c.id === state.orarioConfigId)) {
    state.orarioConfigId = (orarioConfigForDate(anno, todayISO()) || configs[0])?.id || null;
  }
  const config = configs.find(c => c.id === state.orarioConfigId) || null;

  document.getElementById('orario-config-select').innerHTML = configs.map(c =>
    `<option value="${c.id}" ${c.id === state.orarioConfigId ? 'selected' : ''}>${escHtml(c.titolo)} — ${escHtml(orarioConfigRangeLabel(c))}</option>`).join('');
  document.getElementById('btn-orario-config-edit').classList.toggle('hidden', !config);
  document.getElementById('btn-orario-config-rm').classList.toggle('hidden', !config);
  document.getElementById('orario-config-select').classList.toggle('hidden', !configs.length);
  document.getElementById('orario-empty').classList.toggle('hidden', !!configs.length);
  document.getElementById('orario-panel').classList.toggle('hidden', !config);
  document.getElementById('btn-orario-sabato').classList.toggle('hidden', !config);
  if (!config) { document.getElementById('orario-info').textContent = ''; return; }

  const { slots, periodi, sabato } = config;
  document.getElementById('orario-info').textContent = `Anno ${anno}${state.year === 'all' ? ' (imposta il filtro Anno in alto per cambiarlo)' : ''}`;
  document.getElementById('btn-orario-sabato').textContent = sabato === false ? 'Includi il sabato' : 'Elimina il sabato';
  const giorni = sabato === false ? GIORNI_ORARIO.slice(0, 5) : GIORNI_ORARIO;
  const map = {};
  slots.forEach(sl => { map[sl.giorno + '|' + sl.ora] = sl; });

  document.getElementById('orario-wrap').innerHTML = `
  <table class="voti-table orario-table">
    <thead><tr><th></th>${giorni.map(g => `<th>${g}</th>`).join('')}</tr></thead>
    <tbody>
      ${[...Array(ORE_MAX)].map((_, i) => {
        const ora = i + 1;
        const p = periodi[ora];
        return `<tr><td class="vt-mono orario-ora" data-ora="${ora}"><span class="ora-mark">${ora}ª</span>${p ? `<div class="oc-time">${escHtml(p.inizio || '?')}–${escHtml(p.fine || '?')}</div>` : ''}</td>${giorni.map((_, gi) => {
          const giorno = gi + 1;
          const sl = map[giorno + '|' + ora];
          return `<td><div class="orario-cell ${sl ? 'filled' : ''}" data-giorno="${giorno}" data-ora="${ora}" ${sl ? `style="${clsStyle(sl.classe)}"` : ''}>
            ${sl ? `<span class="oc-classe">${escHtml(sl.classe || sl.materia || '—')}</span>${(sl.materia && sl.classe) ? `<span class="oc-materia-txt">${escHtml(sl.materia)}</span>` : ''}` : ''}
          </div></td>`;
        }).join('')}</tr>`;
      }).join('')}
    </tbody>
  </table>`;

  const ore = {};
  const nomiClassi = new Set(slots.map(sl => sl.classe).filter(Boolean));
  slots.filter(sl => sl.giorno <= giorni.length).forEach(sl => { const k = sl.classe || sl.materia || '—'; ore[k] = (ore[k] || 0) + 1; });
  const maxOre = Math.max(1, ...Object.values(ore));
  const tot = Object.values(ore).reduce((a, b) => a + b, 0);
  document.getElementById('orario-ore').innerHTML = Object.keys(ore).sort((a, b) => a.localeCompare(b, 'it', { numeric: true })).map(k => `
    <div class="hours-row">
      <span class="hours-name">${nomiClassi.has(k) ? classeChipHtml(k) : escHtml(k)}</span>
      <span class="cmp-bar" aria-hidden="true" style="${nomiClassi.has(k) ? clsStyle(k) : ''}"><span style="width:${ore[k] / maxOre * 100}%"></span></span>
      <span class="hours-n">${ore[k]}</span>
    </div>`).join('') + (tot ? `<div class="hours-row hours-tot"><span>Totale</span><span></span><span class="hours-n">${tot}</span></div>` : '<p class="stat-sub">Orario ancora vuoto.</p>');

  document.querySelectorAll('#orario-wrap .orario-cell').forEach(cell =>
    cell.addEventListener('click', () => openOrarioCell(anno, config.id, +cell.dataset.giorno, +cell.dataset.ora)));
  document.querySelectorAll('#orario-wrap .orario-ora').forEach(th =>
    th.addEventListener('click', () => openOrarioPeriodo(anno, config.id, +th.dataset.ora)));
}
document.getElementById('orario-config-select').addEventListener('change', e => {
  state.orarioConfigId = e.target.value;
  renderOrario();
});
document.getElementById('btn-orario-sabato').addEventListener('click', async () => {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const config = DB.getOrarioConfig(anno, state.orarioConfigId);
  if (!config) return;
  try {
    await DB.setOrarioConfigSabato(anno, config.id, config.sabato === false);
    renderOrario();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});

// ── Modale "Nuovo/Modifica orario" (titolo + validità da/a) ──────────
let orarioConfigModalCtx = null; // { anno, id } se in modifica, null se nuovo
function openOrarioConfigModal(anno, existing) {
  orarioConfigModalCtx = { anno, id: existing?.id || null };
  document.getElementById('orario-config-modal-title').textContent = existing ? 'Modifica orario' : 'Nuovo orario';
  document.getElementById('oc-titolo').value = existing?.titolo || '';
  document.getElementById('oc-data-da').value = existing?.dataInizio || '';
  document.getElementById('oc-data-a').value = existing?.dataFine || '';
  document.getElementById('orario-config-overlay').classList.remove('hidden');
}
function closeOrarioConfigModal() { document.getElementById('orario-config-overlay').classList.add('hidden'); orarioConfigModalCtx = null; }
document.getElementById('orario-config-close').addEventListener('click', closeOrarioConfigModal);
document.getElementById('orario-config-cancel').addEventListener('click', closeOrarioConfigModal);
document.getElementById('btn-orario-config-add').addEventListener('click', () => {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  openOrarioConfigModal(anno, null);
});
document.getElementById('btn-orario-config-edit').addEventListener('click', () => {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const config = DB.getOrarioConfig(anno, state.orarioConfigId);
  if (config) openOrarioConfigModal(anno, config);
});
document.getElementById('btn-orario-config-rm').addEventListener('click', async () => {
  const anno = state.year !== 'all' ? state.year : DB.currentAnno();
  const config = DB.getOrarioConfig(anno, state.orarioConfigId);
  if (!config) return;
  if (!await uiConfirm(`Eliminare l'orario "${config.titolo}"? Tutte le sue celle andranno perse.`)) return;
  try {
    await DB.removeOrarioConfig(anno, config.id);
    state.orarioConfigId = null;
    renderOrario();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});
onSave('orario-config-save', async () => {
  if (!orarioConfigModalCtx) return;
  const { anno, id } = orarioConfigModalCtx;
  const titolo = document.getElementById('oc-titolo').value.trim();
  if (!titolo) { uiAlert('Il titolo è obbligatorio.'); return; }
  const dataInizio = document.getElementById('oc-data-da').value;
  const dataFine = document.getElementById('oc-data-a').value;
  let config;
  try {
    if (id) {
      await DB.updateOrarioConfigMeta(anno, id, { titolo, dataInizio, dataFine });
      config = DB.getOrarioConfig(anno, id);
    } else {
      config = await DB.addOrarioConfig(anno, { titolo, dataInizio, dataFine });
      state.orarioConfigId = config.id;
    }
    closeOrarioConfigModal();
    renderAll();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); return; }
  // La validità può essere stata estesa: rigenera (senza duplicare) le
  // lezioni per le celle già compilate nel nuovo periodo — un eventuale
  // errore qui non deve nascondere il salvataggio (già avvenuto) sopra
  try {
    const count = await generateLezioniForConfig(anno, config);
    if (count) { renderAll(); uiAlert(`Aggiunte ${count} lezioni nel periodo di validità dell'orario.`); }
  } catch (err) { uiAlert("Orario salvato, ma errore nella generazione delle lezioni: " + err.message); }
});

let orarioSlotCtx = null; // { type: 'cell', anno, configId, giorno, ora } | { type: 'periodo', anno, configId, ora }

function openOrarioCell(anno, configId, giorno, ora) {
  const config = DB.getOrarioConfig(anno, configId);
  if (!config) return;
  const existing = config.slots.find(sl => sl.giorno === giorno && sl.ora === ora);
  orarioSlotCtx = { type: 'cell', anno, configId, giorno, ora };
  document.getElementById('orario-slot-title').textContent = `${GIORNI_ORARIO[giorno - 1]} · ${ora}ª ora`;
  document.getElementById('orario-slot-body').innerHTML = `
    <div class="vf-row">
      <label class="vf-label">Materia
        <input class="vf-input" id="os-materia" list="os-materie-list" value="${escHtml(existing?.materia || '')}"/>
        <datalist id="os-materie-list">${materieNamesLezioni().map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>
      </label>
      <label class="vf-label">Classe
        <input class="vf-input" id="os-classe" list="os-classi-list" value="${escHtml(existing?.classe || '')}"/>
        <datalist id="os-classi-list">${allClasses(state.students, anno, 'all').map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
      </label>
    </div>`;
  document.getElementById('orario-slot-delete').textContent = 'Libera';
  document.getElementById('orario-slot-delete').classList.toggle('hidden', !existing);
  document.getElementById('orario-slot-overlay').classList.remove('hidden');
}

function openOrarioPeriodo(anno, configId, ora) {
  const config = DB.getOrarioConfig(anno, configId);
  if (!config) return;
  const existing = config.periodi[ora];
  orarioSlotCtx = { type: 'periodo', anno, configId, ora };
  document.getElementById('orario-slot-title').textContent = `Fascia oraria — ${ora}ª ora`;
  document.getElementById('orario-slot-body').innerHTML = `
    <p class="modal-desc">Vale per tutti i giorni: la ${ora}ª ora è sempre alla stessa fascia oraria.</p>
    <div class="vf-row">
      <label class="vf-label">Dalle ore<input type="time" class="vf-input" id="os-inizio" value="${escHtml(existing?.inizio || '')}"/></label>
      <label class="vf-label">Alle ore<input type="time" class="vf-input" id="os-fine" value="${escHtml(existing?.fine || '')}"/></label>
    </div>`;
  document.getElementById('orario-slot-delete').textContent = 'Rimuovi fascia';
  document.getElementById('orario-slot-delete').classList.toggle('hidden', !existing);
  document.getElementById('orario-slot-overlay').classList.remove('hidden');
}

function closeOrarioSlot() { document.getElementById('orario-slot-overlay').classList.add('hidden'); orarioSlotCtx = null; }
document.getElementById('orario-slot-close').addEventListener('click', closeOrarioSlot);
document.getElementById('orario-slot-cancel').addEventListener('click', closeOrarioSlot);
onSave('orario-slot-save', async () => {
  if (!orarioSlotCtx) return;
  const { anno, configId } = orarioSlotCtx;
  let newSlot = null, oldSlot = null;
  try {
    if (orarioSlotCtx.type === 'periodo') {
      const { ora } = orarioSlotCtx;
      const inizio = document.getElementById('os-inizio').value;
      const fine = document.getElementById('os-fine').value;
      await DB.setOrarioConfigPeriodo(anno, configId, ora, { inizio, fine });
    } else {
      const { giorno, ora } = orarioSlotCtx;
      const materia = document.getElementById('os-materia').value.trim();
      const classe = document.getElementById('os-classe').value.trim();
      const allSlots = DB.getOrarioConfig(anno, configId).slots;
      oldSlot = allSlots.find(sl => sl.giorno === giorno && sl.ora === ora) || null;
      const slots = allSlots.filter(sl => !(sl.giorno === giorno && sl.ora === ora));
      if (materia || classe) { newSlot = { id: DB.uid(), giorno, ora, materia, classe }; slots.push(newSlot); }
      await DB.setOrarioConfigSlots(anno, configId, slots);
    }
    closeOrarioSlot();
    renderOrario();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); return; }
  // Le lezioni future della cella seguono il cambio; poi la cella genera
  // (senza duplicare) quelle mancanti nel periodo di validità dell'orario —
  // un eventuale errore qui non deve nascondere il salvataggio già avvenuto
  if (oldSlot || newSlot) {
    try {
      const prop = await propagaCellaOrario(anno, configId, oldSlot, newSlot);
      const count = newSlot ? await generateLezioniForSlot(anno, DB.getOrarioConfig(anno, configId), newSlot) : 0;
      const msg = propagaMessaggio(prop, count);
      if (msg) { renderAll(); uiAlert(msg); }
    } catch (err) { uiAlert("Cella salvata, ma errore nell'aggiornamento delle lezioni: " + err.message); }
  }
});
document.getElementById('orario-slot-delete').addEventListener('click', async () => {
  if (!orarioSlotCtx) return;
  try {
    const { anno, configId } = orarioSlotCtx;
    if (orarioSlotCtx.type === 'periodo') {
      const { ora } = orarioSlotCtx;
      await DB.setOrarioConfigPeriodo(anno, configId, ora, { inizio: '', fine: '' });
    } else {
      const { giorno, ora } = orarioSlotCtx;
      const allSlots = DB.getOrarioConfig(anno, configId).slots;
      const oldSlot = allSlots.find(sl => sl.giorno === giorno && sl.ora === ora) || null;
      await DB.setOrarioConfigSlots(anno, configId, allSlots.filter(sl => sl !== oldSlot));
      closeOrarioSlot();
      renderOrario();
      const msg = propagaMessaggio(await propagaCellaOrario(anno, configId, oldSlot, null));
      if (msg) { renderAll(); uiAlert(msg); }
      return;
    }
    closeOrarioSlot();
    renderOrario();
  } catch (err) { uiAlert('Errore durante il salvataggio: ' + err.message); }
});

// ── Vista Report (export CSV/PDF con filtri) ─────────────────────────
// Riusa i filtri globali (Anno/Istituto/Classe/Ricerca) e ne aggiunge due
// propri (Materia/Alunno) per restringere ulteriormente l'export.
function reportRows() {
  const rows = [];
  filteredNoSearch().forEach(s => gradesOf(s, state.year).forEach(g => rows.push({ s, g })));
  let list = rows;
  if (state.reportMateria !== 'all') list = list.filter(r => r.g.materia === state.reportMateria);
  if (state.reportAlunno !== 'all') list = list.filter(r => r.s.id === state.reportAlunno);
  if (state.filtroDa) list = list.filter(r => r.g.data >= state.filtroDa);
  if (state.filtroA) list = list.filter(r => r.g.data <= state.filtroA);
  return list;
}
// Righe del report nell'ordine attualmente mostrato in tabella (stesso
// ordinamento sia a video che nei file scaricati)
function reportRowsSorted() {
  return sortRows('report', reportRows(), {
    data: r => r.g.data, alunno: r => `${r.s.cognome} ${r.s.nome}`,
    classe: r => classeOf(r.s, r.g.anno) || '', materia: r => r.g.materia,
    voto: r => r.g.voto, tipo: r => r.g.tipo,
  });
}

// Riusata da Report Voti e Report Orali/Scritti: entrambi condividono lo
// stesso <select id="filter-materia">/state.reportMateria, popolato dalle
// materie che compaiono davvero nei voti (non dal registro materie per
// classe) filtrate per l'Anno corrente.
function populateReportMateriaSelect() {
  const selM = document.getElementById('filter-materia');
  const materie = [...new Set(state.students.flatMap(s => gradesOf(s, state.year).map(g => g.materia)))].sort();
  const matOpts = ['all', ...materie];
  if (!matOpts.includes(state.reportMateria)) state.reportMateria = 'all';
  selM.innerHTML = matOpts.map(m =>
    `<option value="${escHtml(m)}" ${state.reportMateria === m ? 'selected' : ''}>${m === 'all' ? 'Tutte le materie' : escHtml(m)}</option>`).join('');
}
function renderReport() {
  const selA = document.getElementById('filter-alunno-report');
  populateReportMateriaSelect();

  const alunni = filteredNoSearch().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  const alunniIds = new Set(alunni.map(a => a.id));
  if (state.reportAlunno !== 'all' && !alunniIds.has(state.reportAlunno)) state.reportAlunno = 'all';
  selA.innerHTML = `<option value="all" ${state.reportAlunno === 'all' ? 'selected' : ''}>Tutti gli alunni</option>` +
    alunni.map(a => `<option value="${a.id}" ${state.reportAlunno === a.id ? 'selected' : ''}>${escHtml(a.cognome)} ${escHtml(a.nome)}</option>`).join('');

  const wrap = document.getElementById('report-wrap');
  const empty = document.getElementById('report-empty');
  const panel = wrap.closest('.table-panel');
  const rows = reportRowsSorted();
  document.getElementById('report-count').textContent = `${rows.length} voti`;
  document.getElementById('btn-report-csv').disabled = !rows.length;
  document.getElementById('btn-report-pdf').disabled = !rows.length;

  if (!rows.length) { wrap.innerHTML = ''; panel.classList.add('hidden'); empty.classList.remove('hidden'); return; }
  panel.classList.remove('hidden'); empty.classList.add('hidden');

  // A schermo: una riga per alunno e materia, con i voti in ordine di data. Il
  // CSV e il PDF restano con un voto per riga, come prima.
  const map = new Map();
  [...rows].sort((a, b) => a.g.data.localeCompare(b.g.data)).forEach(({ s, g }) => {
    const classe = classeOf(s, g.anno) || '';
    const key = [s.id, g.anno, classe, g.materia].join('|');
    const r = map.get(key) || { s, classe, anno: g.anno, materia: g.materia, voti: [] };
    r.voti.push(g);
    map.set(key, r);
  });
  let recs = [...map.values()].map(r => ({ ...r, media: avg(r.voti.map(g => g.voto)) }));
  recs = sortRows('report', recs, {
    alunno: r => `${r.s.cognome} ${r.s.nome}`, classe: r => r.classe, materia: r => r.materia, media: r => r.media,
  });
  const piuAnni = new Set(recs.map(r => r.anno)).size > 1;
  wrap.innerHTML = `
  <table class="voti-table report-table">
    <thead><tr>
      <th class="sortable" data-sort="alunno">Alunno${sortIcon('report', 'alunno')}</th>
      <th class="col-hide-m sortable" data-sort="classe">Classe${sortIcon('report', 'classe')}</th>
      <th class="sortable" data-sort="materia">Materia${sortIcon('report', 'materia')}</th>
      <th class="col-hide-m">Voti in ordine di data</th>
      <th class="sortable" data-sort="media">Media${sortIcon('report', 'media')}</th>
    </tr></thead>
    <tbody>
      ${recs.map(r => `
      <tr>
        <td>${escHtml(r.s.cognome)} ${escHtml(r.s.nome)}</td>
        <td class="col-hide-m">${classeChipHtml(r.classe) || '—'}${piuAnni ? ` <span class="stat-sub">${escHtml(r.anno)}</span>` : ''}</td>
        <td>${escHtml(r.materia)}</td>
        <td class="col-hide-m report-voti">${r.voti.map(g => `<span class="voto ${gradeClass(g.voto)}" title="${escHtml([fmtData(g.data), g.tipo, g.desc].filter(Boolean).join(' · '))}">${fmt(g.voto)}</span>`).join(' ')}</td>
        <td><span class="voto ${gradeClass(r.media)}">${fmt(r.media)}</span></td>
      </tr>`).join('')}
    </tbody>
  </table>`;
  wrap.querySelectorAll('tbody tr').forEach(row => row.addEventListener('click', () => {
    if (isMobileWidth()) toggleRowExpand(row);
  }));
  wireSort(wrap, 'report', renderReport);
}

document.getElementById('filter-materia').addEventListener('change', e => {
  state.reportMateria = e.target.value;
  // Condiviso da Report Voti e Report Orali/Scritti: passa dal dispatcher
  // generico invece di richiamare un renderer fisso, così re-invoca quello
  // giusto in base alla view attualmente aperta.
  renderView();
});
document.getElementById('filter-alunno-report').addEventListener('change', e => {
  state.reportAlunno = e.target.value;
  renderReport();
});
document.getElementById('filter-da').addEventListener('change', e => {
  state.filtroDa = e.target.value;
  renderView();
});
document.getElementById('filter-a').addEventListener('change', e => {
  state.filtroA = e.target.value;
  renderView();
});

// Descrizione dei filtri attivi, usata sia nel nome file che nell'intestazione PDF
// Filtri di base condivisi da tutti i report (Anno/Istituto/Classe/Periodo):
// riusata sia da Report Voti (che vi aggiunge Materia/Alunno) sia dai PDF di
// Report ore e Report Orali/Scritti, così ognuno mostra solo i propri filtri
// realmente attivi invece di ereditare per sbaglio uno stato lasciato da
// un'altra vista (es. state.reportMateria impostato mentre si era su Report Voti).
function baseFilterSummary() {
  const parts = [];
  if (state.year !== 'all') parts.push(state.year);
  if (state.istituto !== 'all') parts.push(state.istituto);
  if (state.klass !== 'all') parts.push(state.klass);
  if (state.filtroDa || state.filtroA) parts.push(`dal ${state.filtroDa ? fmtData(state.filtroDa) : '…'} al ${state.filtroA ? fmtData(state.filtroA) : '…'}`);
  return parts;
}
function reportFilterSummary() {
  const parts = [];
  if (state.year !== 'all') parts.push(state.year);
  if (state.istituto !== 'all') parts.push(state.istituto);
  if (state.klass !== 'all') parts.push(state.klass);
  if (state.reportMateria !== 'all') parts.push(state.reportMateria);
  if (state.reportAlunno !== 'all') {
    const a = state.students.find(x => x.id === state.reportAlunno);
    if (a) parts.push(`${a.cognome} ${a.nome}`);
  }
  if (state.filtroDa || state.filtroA) parts.push(`dal ${state.filtroDa ? fmtData(state.filtroDa) : '…'} al ${state.filtroA ? fmtData(state.filtroA) : '…'}`);
  return parts;
}

document.getElementById('btn-report-csv').addEventListener('click', () => {
  const rows = reportRowsSorted();
  if (!rows.length) return;
  const righe = ['Data;Alunno;Classe;Materia;Voto;Tipo;Descrizione;Commento'];
  rows.forEach(({ s, g }) => {
    righe.push([
      fmtData(g.data), `${s.cognome} ${s.nome}`, classeOf(s, g.anno) || '', g.materia,
      String(g.voto).replace('.', ','), g.tipo, g.desc || '', g.commento || '',
    ].join(';'));
  });
  downloadBlob('﻿' + righe.join('\r\n'), `report-voti-${todayISO()}.csv`, 'text/csv;charset=utf-8');
});

document.getElementById('btn-report-pdf').addEventListener('click', () => {
  if (!window.jspdf) { uiAlert('Libreria PDF non caricata (ricarica la pagina).'); return; }
  const rows = reportRowsSorted();
  if (!rows.length) return;

  const doc = new jspdf.jsPDF();
  doc.setFontSize(14);
  doc.text('Report voti', 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(120);
  const filtri = reportFilterSummary();
  doc.text(filtri.length ? filtri.join(' · ') : 'Nessun filtro applicato', 14, 21);

  doc.autoTable({
    startY: 27,
    head: [['Data', 'Alunno', 'Classe', 'Materia', 'Voto', 'Tipo', 'Descrizione']],
    body: rows.map(({ s, g }) => [fmtData(g.data), `${s.cognome} ${s.nome}`, classeOf(s, g.anno) || '—', g.materia, fmt(g.voto), g.tipo, g.desc || '']),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [91, 155, 255] },
    columnStyles: { 6: { cellWidth: 55 } },
  });

  doc.save(`report-voti-${todayISO()}.pdf`);
});

// ── Report Orali/Scritti: un alunno per riga, voti orali/scritti e le
//    relative medie, per UNA singola Materia + Classe — entrambe
//    obbligatorie (niente "Tutte le materie/classi": ha senso solo su una
//    combinazione precisa, altrimenti le colonne mescolerebbero materie
//    diverse). Stesso schema di ambiguità di classeDetailTarget(): una
//    classe con Anno = "Tutti gli anni" può indicare coorti diverse.
function reportOSTarget() {
  if (state.klass === 'all' || state.reportMateria === 'all') return { mode: 'missing' };
  if (state.year === 'all') return { mode: 'ambiguous' };
  return { mode: 'ready', anno: state.year, classe: state.klass, materia: state.reportMateria };
}
function renderReportOS() {
  populateReportMateriaSelect();
  const wrap = document.getElementById('report-os-wrap');
  const panel = wrap.closest('.table-panel');
  const msgEl = document.getElementById('report-os-message');
  const countEl = document.getElementById('report-os-count');
  const target = reportOSTarget();
  if (target.mode !== 'ready') {
    panel.classList.add('hidden');
    msgEl.classList.remove('hidden');
    msgEl.textContent = target.mode === 'ambiguous'
      ? 'La classe selezionata esiste in più anni scolastici: scegli anche un Anno specifico nei filtri in alto per generare il report.'
      : 'Seleziona una Materia e una Classe specifiche nei filtri in alto per generare il report.';
    countEl.textContent = '';
    return;
  }
  msgEl.classList.add('hidden');
  panel.classList.remove('hidden');
  const { anno, classe, materia } = target;

  const studenti = filteredNoSearch().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  countEl.textContent = `${studenti.length} alunn${studenti.length === 1 ? 'o' : 'i'} · ${materia} · ${classe}`;

  const thead = `<th>Alunno</th><th>Voti orali</th><th>Media orali</th><th>Voti scritti</th><th>Media scritti</th><th>Media generale</th>`;
  wrap.innerHTML = studenti.length
    ? `<table class="voti-table"><thead><tr>${thead}</tr></thead><tbody>${studenti.map(s => reportOSRowHtml(s, anno, materia)).join('')}</tbody></table>`
    : '';
  if (!studenti.length) { panel.classList.add('hidden'); msgEl.classList.remove('hidden'); msgEl.textContent = 'Nessun alunno in questa classe con i filtri correnti.'; }
}
// Voti orali/scritti + medie di un alunno per una materia: calcolo condiviso
// dalla riga HTML e dall'export PDF, così non possono disallinearsi.
function reportOSGrades(s, anno, materia) {
  const voti = gradesOf(s, anno).filter(g => g.materia === materia);
  const orali = voti.filter(g => g.tipo === 'orale').sort((a, b) => (a.data || '').localeCompare(b.data || ''));
  const scritti = voti.filter(g => g.tipo !== 'orale').sort((a, b) => (a.data || '').localeCompare(b.data || ''));
  return {
    orali, scritti,
    mediaOrali: avg(orali.map(g => g.voto)),
    mediaScritti: avg(scritti.map(g => g.voto)),
    mediaGenerale: avg(voti.map(g => g.voto)),
  };
}
function reportOSRowHtml(s, anno, materia) {
  const { orali, scritti, mediaOrali, mediaScritti, mediaGenerale } = reportOSGrades(s, anno, materia);
  return `<tr>
      <td>${escHtml(s.cognome)} ${escHtml(s.nome)}</td>
      <td>${orali.length ? escHtml(orali.map(g => fmt(g.voto)).join(', ')) : '–'}</td>
      <td class=""><span class="voto ${gradeClass(mediaOrali)}">${fmt(mediaOrali)}</span></td>
      <td>${scritti.length ? escHtml(scritti.map(g => fmt(g.voto)).join(', ')) : '–'}</td>
      <td class=""><span class="voto ${gradeClass(mediaScritti)}">${fmt(mediaScritti)}</span></td>
      <td class="vt-mono vt-voto ${gradeClass(mediaGenerale)}"><strong>${fmt(mediaGenerale)}</strong></td>
    </tr>`;
}
document.getElementById('btn-report-os-pdf').addEventListener('click', () => {
  if (!window.jspdf) { uiAlert('Libreria PDF non caricata (ricarica la pagina).'); return; }
  const target = reportOSTarget();
  if (target.mode !== 'ready') return;
  const { anno, classe, materia } = target;
  const studenti = filteredNoSearch().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  if (!studenti.length) return;

  const doc = new jspdf.jsPDF();
  doc.setFontSize(14);
  doc.text('Report orali/scritti', 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(120);
  doc.text(`${materia} · ${classe} · ${anno}`, 14, 21);
  doc.autoTable({
    startY: 27,
    head: [['Alunno', 'Voti orali', 'Media orali', 'Voti scritti', 'Media scritti', 'Media generale']],
    body: studenti.map(s => {
      const { orali, scritti, mediaOrali, mediaScritti, mediaGenerale } = reportOSGrades(s, anno, materia);
      return [
        `${s.cognome} ${s.nome}`,
        orali.length ? orali.map(g => fmt(g.voto)).join(', ') : '–', fmt(mediaOrali),
        scritti.length ? scritti.map(g => fmt(g.voto)).join(', ') : '–', fmt(mediaScritti),
        fmt(mediaGenerale),
      ];
    }),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [91, 155, 255] },
  });
  doc.save(`report-orali-scritti-${classe}-${materia}-${todayISO()}.pdf`.replace(/\s+/g, '_'));
});

// Conteggio grezzo righe × colonne, condiviso dal rendering HTML (pivotTableHtml)
// e dall'export PDF (pivotAutoTablePDF) di Report ore, così le due versioni
// non possono disallinearsi tra loro.
function pivotData(items, rowKeyFn, colKeyFn) {
  const rowKeys = new Set(), colKeys = new Set();
  const counts = {};
  items.forEach(item => {
    const r = rowKeyFn(item) || '—', c = colKeyFn(item) || '—';
    rowKeys.add(r); colKeys.add(c);
    const key = r + '|' + c;
    counts[key] = (counts[key] || 0) + 1;
  });
  return { rowsArr: [...rowKeys].sort(), colsArr: [...colKeys].sort(), counts };
}
// Costruisce una tabella pivot (righe × colonne → conteggio), con totali di
// riga/colonna — riusata da Report ore sia per le lezioni (Classe × Materia)
// sia per appuntamenti+colloqui (Tipo × Classe).
function pivotTableHtml(items, rowKeyFn, colKeyFn, rowLabel) {
  const { rowsArr, colsArr, counts } = pivotData(items, rowKeyFn, colKeyFn);
  const thead = `<th>${escHtml(rowLabel)}</th>${colsArr.map(c => `<th class="vt-mono">${escHtml(c)}</th>`).join('')}<th class="vt-mono">Totale</th>`;
  const bodyRows = rowsArr.map(r => {
    let tot = 0;
    const cells = colsArr.map(c => {
      const n = counts[r + '|' + c] || 0;
      tot += n;
      return `<td class="vt-mono">${n || '–'}</td>`;
    }).join('');
    return `<tr><td>${escHtml(r)}</td>${cells}<td class="vt-mono"><strong>${tot}</strong></td></tr>`;
  }).join('');
  const totRow = `<tr><td><strong>Totale</strong></td>${colsArr.map(c => {
    const n = rowsArr.reduce((s, r) => s + (counts[r + '|' + c] || 0), 0);
    return `<td class="vt-mono"><strong>${n}</strong></td>`;
  }).join('')}<td class="vt-mono"><strong>${items.length}</strong></td></tr>`;
  return `<table class="voti-table"><thead><tr>${thead}</tr></thead><tbody>${bodyRows}${totRow}</tbody></table>`;
}
// Stessa tabella pivot, aggiunta a un jsPDF esistente con autoTable a partire
// da startY. Ritorna la Y successiva, per poter incatenare più tabelle.
function pivotAutoTablePDF(doc, items, rowKeyFn, colKeyFn, rowLabel, startY) {
  const { rowsArr, colsArr, counts } = pivotData(items, rowKeyFn, colKeyFn);
  const body = rowsArr.map(r => {
    let tot = 0;
    const cells = colsArr.map(c => { const n = counts[r + '|' + c] || 0; tot += n; return n || '–'; });
    return [r, ...cells, tot];
  });
  body.push(['Totale', ...colsArr.map(c => rowsArr.reduce((s, r) => s + (counts[r + '|' + c] || 0), 0)), items.length]);
  doc.autoTable({
    startY,
    head: [[rowLabel, ...colsArr, 'Totale']],
    body,
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [91, 155, 255] },
    margin: { left: 14, right: 14 },
  });
  return doc.lastAutoTable.finalY + 10;
}

// Appuntamenti + colloqui svolti (data passata), stessi filtri Anno/Classe/
// Periodo di tutto il resto di Report ore. Normalizzati in un'unica lista
// {tipo, classe} così finiscono nella stessa pivot Tipo × Classe: la classe
// di un colloquio non è un campo diretto ma si ricava dall'alunno.
function reportOreInterazioniItems() {
  const oggi = todayISO();
  const inPeriodo = data => data && data < oggi
    && (!state.filtroDa || data >= state.filtroDa) && (!state.filtroA || data <= state.filtroA);
  const items = [];
  const anniA = state.year !== 'all' ? [state.year] : [...new Set([...allYears(), ...DB.getAppuntamentiAnni()])];
  anniA.forEach(anno => DB.getAppuntamenti(anno).forEach(a => {
    if (!inPeriodo(a.data)) return;
    if (state.klass !== 'all' && a.classe !== state.klass) return;
    items.push({ tipo: TIPI_APPUNTAMENTO[a.tipo] || a.tipo, classe: a.classe || '' });
  }));
  const anniC = state.year !== 'all' ? [state.year] : [...new Set([...allYears(), ...DB.getColloquiAnni()])];
  anniC.forEach(anno => DB.getColloqui(anno).forEach(c => {
    if (!inPeriodo(c.data) || !colloquioCompilato(c)) return; // slot mai prenotati: non svolti
    const s = state.students.find(x => x.id === c.studenteId);
    const classe = s ? classeOf(s, anno) : '';
    if (state.klass !== 'all' && classe !== state.klass) return;
    items.push({ tipo: 'Colloquio', classe: classe || '' });
  }));
  return items;
}

// ── Report ore: lezioni svolte per classe/materia + appuntamenti/colloqui
//    svolti per tipo/classe — entrambe tabelle pivot. Rispetta gli stessi
//    filtri di Voti/Lezioni (Anno, Istituto, Classe, Periodo Da/A in alto):
//    riusa lezioniRows() così i due report restano sempre coerenti.
function renderReportOre() {
  const lezRows = lezioniRows();
  document.getElementById('report-ore-count').textContent = `${lezRows.length} or${lezRows.length === 1 ? 'a' : 'e'} svolt${lezRows.length === 1 ? 'a' : 'e'}`;
  document.getElementById('report-ore-empty').classList.toggle('hidden', !!lezRows.length);
  const wrap = document.getElementById('report-ore-wrap');
  const panel = wrap.closest('.table-panel');
  if (!lezRows.length) {
    wrap.innerHTML = ''; panel.classList.add('hidden');
  } else {
    panel.classList.remove('hidden');
    wrap.innerHTML = pivotTableHtml(lezRows.map(({ l }) => l), l => l.classe, l => l.materia, 'Classe');
  }

  const interazioni = reportOreInterazioniItems();
  document.getElementById('report-ore-appt-count').textContent = `${interazioni.length} tra appuntament${interazioni.length === 1 ? 'o' : 'i'} e colloqui svolti`;
  document.getElementById('report-ore-appt-empty').classList.toggle('hidden', !!interazioni.length);
  const apptWrap = document.getElementById('report-ore-appt-wrap');
  const apptPanel = apptWrap.closest('.table-panel');
  if (!interazioni.length) {
    apptWrap.innerHTML = ''; apptPanel.classList.add('hidden');
  } else {
    apptPanel.classList.remove('hidden');
    apptWrap.innerHTML = pivotTableHtml(interazioni, i => i.tipo, i => i.classe, 'Tipo');
  }
}
document.getElementById('btn-report-ore-pdf').addEventListener('click', () => {
  if (!window.jspdf) { uiAlert('Libreria PDF non caricata (ricarica la pagina).'); return; }
  const lezRows = lezioniRows().map(({ l }) => l);
  const interazioni = reportOreInterazioniItems();
  if (!lezRows.length && !interazioni.length) return;
  const doc = new jspdf.jsPDF();
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFontSize(14);
  doc.text('Report ore', 14, 15);
  doc.setFontSize(9);
  doc.setTextColor(120);
  const filtri = baseFilterSummary();
  doc.text(filtri.length ? filtri.join(' · ') : 'Nessun filtro applicato', 14, 21);
  let y = 27;
  if (lezRows.length) {
    doc.setFontSize(11);
    doc.setTextColor(30);
    doc.text('Ore di lezione per classe e materia', 14, y);
    y = pivotAutoTablePDF(doc, lezRows, l => l.classe, l => l.materia, 'Classe', y + 4);
  }
  if (interazioni.length) {
    if (y > pageH - 40) { doc.addPage(); y = 16; }
    doc.setFontSize(11);
    doc.setTextColor(30);
    doc.text('Appuntamenti e colloqui svolti per tipo e classe', 14, y);
    y = pivotAutoTablePDF(doc, interazioni, i => i.tipo, i => i.classe, 'Tipo', y + 4);
  }
  doc.save(`report-ore-${todayISO()}.pdf`);
});

// ── Materiale: MATERIALE_LIST (materiale-data.js) è il seed statico
// importato una tantum dall'indice del Drive; le modifiche dell'utente
// (aggiunte/modifiche/eliminazioni) vivono come overlay in Firestore
// (DB.getMaterialeUser/saveMaterialeUser — vedi db.js) invece di riscrivere
// il file statico. I file restano su Drive: qui c'è solo il link, nessun
// embed/anteprima incorporata nel sito.
const MATERIALE_CATEGORIES = ['Presentazioni', 'Educazione civica', 'CLIL', 'Approfondimenti', 'Progetti interdisciplinari'];
const MATERIALE_GROUP_FIELDS = {
  categoria: { get: r => r.categoria },
  argomento: { get: r => r.argomento || '—' },
};
const MATERIALE_OPEN_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';

// Seed (meno gli eliminati, con le modifiche applicate) + elementi aggiunti
function materialeAll() {
  const u = DB.getMaterialeUser();
  const deleted = new Set(u.deleted || []);
  const edited = u.edited || {};
  const base = MATERIALE_LIST.filter(r => !deleted.has(r.id)).map(r => edited[r.id] ? { ...r, ...edited[r.id] } : r);
  return [...base, ...(u.added || [])];
}
function materialeIsSeed(id) { return MATERIALE_LIST.some(r => r.id === id); }

function materialeVisibili() {
  return materialeFiltered().filter(r => !state.materialeCat || r.categoria === state.materialeCat);
}
function materialeFiltered() {
  const q = state.search;
  const list = materialeAll();
  if (!q) return list;
  return list.filter(r => `${r.titolo} ${r.categoria} ${r.materia} ${r.argomento}`.toLowerCase().includes(q));
}
function materialeRowHtml(r) {
  return `
    <tr class="row-selectable ${state.materialeSelected.has(r.id) ? 'selected' : ''}" data-id="${escHtml(r.id)}">
      <td>${escHtml(r.titolo)}</td>
      <td><span class="mat-chip">${escHtml(r.categoria)}</span></td>
      <td>${r.materia ? escHtml(r.materia) : '—'}</td>
      <td>${r.argomento ? escHtml(r.argomento) : '—'}</td>
      <td class="vt-actions">
        <a class="grade-meet" href="${escHtml(r.link)}" target="_blank" rel="noopener noreferrer" title="Apri il documento (Drive)">${MATERIALE_OPEN_ICON}</a>
      </td>
    </tr>`;
}
const MATERIALE_THEAD = `
    <th>Titolo</th>
    <th>Categoria</th>
    <th>Materia</th>
    <th>Argomento</th>
    <th></th>`;
// Colonne a larghezza fissa e uguale sia nella tabella piatta sia in ognuno
// dei panel di raggruppamento (senza, ogni <table> raggruppata si
// auto-dimensiona sul proprio contenuto e le colonne finiscono disallineate
// da un gruppo all'altro) — vedi .materiale-table in style.css.
function renderMateriale() {
  syncRaggruppaBtn('materiale');
  const trovati = materialeFiltered();
  const perCat = {};
  trovati.forEach(r => { perCat[r.categoria] = (perCat[r.categoria] || 0) + 1; });
  if (state.materialeCat && !perCat[state.materialeCat]) state.materialeCat = null;
  const cats = document.getElementById('materiale-cats');
  const voce = (cat, nome, n) => `<button type="button" class="cat-item" data-cat="${escHtml(cat)}" aria-pressed="${(state.materialeCat || '') === cat}"><span>${escHtml(nome)}</span><span>${n}</span></button>`;
  cats.innerHTML = voce('', 'Tutto', trovati.length) +
    Object.keys(perCat).sort((a, b) => a.localeCompare(b, 'it')).map(c => voce(c, c, perCat[c])).join('');
  cats.querySelectorAll('.cat-item').forEach(b => b.addEventListener('click', () => {
    state.materialeCat = b.dataset.cat || null;
    renderMateriale();
    [...document.querySelectorAll('#materiale-cats .cat-item')].find(x => x.dataset.cat === (state.materialeCat || ''))?.focus({ preventScroll: true });
  }));
  const rows = materialeVisibili()
    .sort((a, b) => a.titolo.localeCompare(b.titolo, 'it'));
  document.getElementById('materiale-count').textContent = `${rows.length} element${rows.length === 1 ? 'o' : 'i'}`;

  const wrap = document.getElementById('materiale-wrap');
  const panel = wrap.closest('.table-panel');
  const groupsWrap = document.getElementById('materiale-groups');
  const empty = document.getElementById('materiale-empty');
  const visibleIds = new Set(rows.map(r => r.id));
  [...state.materialeSelected].forEach(id => { if (!visibleIds.has(id)) state.materialeSelected.delete(id); });
  updateMaterialeBulkBar(rows);
  wireMaterialeRows(wrap);
  wireMaterialeRows(groupsWrap);

  if (!rows.length) {
    wrap.innerHTML = ''; panel.classList.add('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  let activeContainer;
  const groupField = state.raggruppa.materiale;
  if (groupField) {
    panel.classList.add('hidden');
    wrap.innerHTML = '';
    groupsWrap.classList.remove('hidden');
    groupsWrap.innerHTML = groupedTablePanels(rows, MATERIALE_GROUP_FIELDS[groupField].get, MATERIALE_THEAD, materialeRowHtml, 'materiale-table', { pageKeyPrefix: 'materiale-' + groupField });
    activeContainer = groupsWrap;
  } else {
    panel.classList.remove('hidden');
    groupsWrap.classList.add('hidden'); groupsWrap.innerHTML = '';
    wrap.innerHTML = `<table class="voti-table materiale-table"><thead><tr>${MATERIALE_THEAD}</tr></thead><tbody>${rows.map(materialeRowHtml).join('')}</tbody></table>`;
    activeContainer = wrap;
  }
}
// Delegazione sul contenitore (che resta lo stesso fra un render e l'altro):
// agganciata una volta sola, vale anche per le pagine dei gruppi
function wireMaterialeRows(container) {
  if (container.dataset.selWired) return;
  container.dataset.selWired = '1';
  container.addEventListener('click', e => {
    const row = e.target.closest('tr[data-id]');
    if (!row || e.target.closest('.grade-meet')) return;
    const id = row.dataset.id;
    if (state.materialeSelected.has(id)) state.materialeSelected.delete(id);
    else state.materialeSelected.add(id);
    row.classList.toggle('selected');
    updateMaterialeBulkBar();
  });
}
function updateMaterialeBulkBar(rows) {
  const bar = document.getElementById('materiale-bulk-bar');
  const n = state.materialeSelected.size;
  bar.classList.toggle('hidden', n === 0);
  syncBulkEdit(bar, n);
  document.getElementById('materiale-sel-count').textContent = `${n} element${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
  const ids = (rows || materialeVisibili()).map(r => r.id);
  const allSel = ids.length > 0 && ids.every(id => state.materialeSelected.has(id));
  const selAllBtn = document.getElementById('btn-materiale-select-all');
  selAllBtn.classList.toggle('active', allSel);
  selAllBtn.title = allSel ? 'Deseleziona tutto' : 'Seleziona tutto';
}
document.getElementById('btn-materiale-select-all').addEventListener('click', () => {
  const ids = materialeVisibili().map(r => r.id);
  const allSel = ids.length > 0 && ids.every(id => state.materialeSelected.has(id));
  if (allSel) ids.forEach(id => state.materialeSelected.delete(id));
  else ids.forEach(id => state.materialeSelected.add(id));
  renderMateriale();
});
document.getElementById('btn-materiale-elimina-bulk').addEventListener('click', () => materialeDeleteMany([...state.materialeSelected]));

function materialeFormBody(r) {
  return `
    <label class="vf-label">Titolo<input class="vf-input" id="mt-titolo" value="${escHtml(r.titolo || '')}"/></label>
    <div class="vf-row">
      <label class="vf-label">Categoria
        <select class="vf-input" id="mt-categoria">
          ${MATERIALE_CATEGORIES.map(c => `<option value="${escHtml(c)}" ${(r.categoria || MATERIALE_CATEGORIES[0]) === c ? 'selected' : ''}>${escHtml(c)}</option>`).join('')}
        </select>
      </label>
      <label class="vf-label">Materia<input class="vf-input" id="mt-materia" value="${escHtml(r.materia || '')}"/></label>
    </div>
    <label class="vf-label">Argomento<input class="vf-input" id="mt-argomento" value="${escHtml(r.argomento || '')}"/></label>
    <label class="vf-label">Link (Drive/Documenti)<input class="vf-input" id="mt-link" value="${escHtml(r.link || '')}" placeholder="https://..."/></label>`;
}
let materialeCtx = null; // id in modifica, null = nuovo
function openMaterialeModal(r) {
  materialeCtx = r ? r.id : null;
  document.getElementById('materiale-modal-title').textContent = r ? 'Modifica materiale' : 'Nuovo materiale';
  document.getElementById('materiale-body').innerHTML = materialeFormBody(r || {});
  document.getElementById('materiale-delete').classList.toggle('hidden', !r);
  document.getElementById('materiale-overlay').classList.remove('hidden');
}
function closeMaterialeModal() { document.getElementById('materiale-overlay').classList.add('hidden'); materialeCtx = null; }
document.getElementById('btn-add-materiale').addEventListener('click', () => openMaterialeModal(null));
document.getElementById('materiale-close').addEventListener('click', closeMaterialeModal);
document.getElementById('materiale-cancel').addEventListener('click', closeMaterialeModal);

function materialeCloneOverlay() {
  const u = DB.getMaterialeUser();
  return { added: [...(u.added || [])], edited: { ...(u.edited || {}) }, deleted: [...(u.deleted || [])] };
}
onSave('materiale-save', async () => {
  const rec = {
    titolo: document.getElementById('mt-titolo').value.trim(),
    categoria: document.getElementById('mt-categoria').value,
    materia: document.getElementById('mt-materia').value.trim(),
    argomento: document.getElementById('mt-argomento').value.trim(),
    link: document.getElementById('mt-link').value.trim(),
  };
  if (!rec.titolo || !rec.link) { uiAlert('Titolo e link sono obbligatori.'); return; }
  const overlay = materialeCloneOverlay();
  if (materialeCtx) {
    if (materialeIsSeed(materialeCtx)) {
      overlay.edited[materialeCtx] = rec;
    } else {
      const idx = overlay.added.findIndex(a => a.id === materialeCtx);
      if (idx >= 0) overlay.added[idx] = { id: materialeCtx, ...rec };
    }
  } else {
    overlay.added.push({ id: DB.uid(), ...rec });
  }
  await DB.saveMaterialeUser(overlay);
  closeMaterialeModal();
  renderView();
});
document.getElementById('materiale-delete').addEventListener('click', async () => {
  if (!materialeCtx) return;
  await materialeDelete(materialeCtx);
  closeMaterialeModal();
});
async function materialeDelete(id) { return materialeDeleteMany([id]); }
async function materialeDeleteMany(ids) {
  if (!ids.length) return;
  if (!await uiConfirm(ids.length === 1 ? 'Eliminare questo materiale?' : `Eliminare ${ids.length} elementi del materiale?`)) return;
  const overlay = materialeCloneOverlay();
  ids.forEach(id => {
    if (materialeIsSeed(id)) {
      if (!overlay.deleted.includes(id)) overlay.deleted.push(id);
      delete overlay.edited[id];
    } else {
      overlay.added = overlay.added.filter(a => a.id !== id);
    }
  });
  try {
    await DB.saveMaterialeUser(overlay);
    ids.forEach(id => state.materialeSelected.delete(id));
    renderView();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
}

// ── Scheda alunno (pagina dedicata, non modale, sempre in sidebar) ───
function openStudent(id) {
  const s = state.students.find(x => x.id === id);
  if (!s) return;
  state.previousView = state.view === 'alunno-detail' ? state.previousView : state.view;
  state.openId = id;
  setView('alunno-detail');
}

// Tiene Anno/Istituto/Classe allineati a ciò che la Scheda alunno sta
// mostrando: senza questo, cambiando i filtri in alto la scheda continuava a
// mostrare l'alunno con la sua classe/anno precedente, sembrando appartenere
// a una classe diversa da quella indicata dai filtri.
function syncFiltersToStudentYear(s) {
  if (!state.openYear) return;
  const cls = classeOf(s, state.openYear) || 'all';
  const ist = (cls !== 'all' && DB.istitutoOf(state.openYear, cls)) || 'all';
  if (state.year === state.openYear && state.klass === cls && state.istituto === ist) return;
  state.year = state.openYear;
  state.istituto = ist;
  state.klass = cls;
  buildFilterBar();
}

// Punto d'ingresso chiamato dal router per la vista 'alunno-detail'. Se
// l'alunno mostrato non rientra più nei filtri correnti, azzera la scheda
// invece di lasciare visibili dati di un'altra classe/anno (come nella
// Scheda classe, che richiede filtri coerenti per mostrare qualcosa).
function renderAlunnoDetailPage() {
  const cur = state.students.find(x => x.id === state.openId);
  const stillMatches = cur && filteredNoSearch().some(x => x.id === cur.id);
  if (!stillMatches) state.openId = null;

  if (state.openId) {
    const s = state.students.find(x => x.id === state.openId);
    if (state.year !== 'all' && s.anni?.[state.year]) {
      state.openYear = state.year;
    } else {
      const years = Object.keys(s.anni || {}).sort();
      state.openYear = years[years.length - 1] || null;
    }
    syncFiltersToStudentYear(s);
  }

  const list = filteredNoSearch().sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  const sel = document.getElementById('filter-alunno-scheda');
  sel.innerHTML = list.map(s =>
    `<option value="${s.id}" ${s.id === state.openId ? 'selected' : ''}>${escHtml(s.cognome)} ${escHtml(s.nome)}</option>`).join('');
  sel.value = state.openId || '';

  document.getElementById('ad-empty').classList.toggle('hidden', !!state.openId);
  document.getElementById('ad-content').classList.toggle('hidden', !state.openId);
  if (!state.openId) return;
  fillStudentDetail(state.students.find(x => x.id === state.openId));
}

function fillStudentDetail(s) {
  const years = Object.keys(s.anni || {}).sort();
  document.getElementById('modal-title').textContent = `${s.cognome} ${s.nome}`;
  document.getElementById('ad-avatar').textContent = initials(s);
  setModalClasse(s);
  const mediaAlunno = studentAvg(s, 'all');
  document.getElementById('modal-media').innerHTML = `media <span class="voto ${gradeClass(mediaAlunno)}">${fmt(mediaAlunno)}</span>`;
  setModalProfilo(s);
  renderAdBmSummary(s);
  renderYearTabs(years);
  renderStudentSummary();
  renderGrades();
  renderStudentChart();
  renderStudentExtraCharts();
}

// Tab anni cliccabili (sostituiscono la vecchia select, più leggibili con
// poche opzioni come sono di solito gli anni scolastici di un alunno)
function renderYearTabs(years) {
  const wrap = document.getElementById('ad-year-tabs');
  // Con un solo anno non c'è niente da scegliere (l'anno è accanto alla classe)
  wrap.classList.toggle('hidden', years.length === 1);
  wrap.innerHTML = years.length
    ? years.map(y => `<button class="year-tab ${y === state.openYear ? 'active' : ''}" data-year="${escHtml(y)}">${escHtml(y)}</button>`).join('')
    : '<span class="stat-sub">Nessun anno registrato</span>';
  wrap.querySelectorAll('[data-year]').forEach(btn => btn.addEventListener('click', () => {
    state.openYear = btn.dataset.year;
    const s = state.students.find(x => x.id === state.openId);
    if (s) { setModalClasse(s); syncFiltersToStudentYear(s); }
    wrap.querySelectorAll('.year-tab').forEach(b => b.classList.toggle('active', b.dataset.year === state.openYear));
    renderGrades();
  }));
}

// Classe nell'anno selezionato nella scheda (o la più recente)
function setModalClasse(s) {
  const c = classeOf(s, state.openYear || 'all');
  document.getElementById('modal-classe').textContent =
    c ? `${c}${state.openYear ? ' · ' + state.openYear : ''}` : '—';
}

function setModalProfilo(s) {
  const el = document.getElementById('modal-profilo');
  const b = profiloBadge(s);
  el.textContent = b;
  el.className = 'profilo-badge' + (b ? ' pb-' + s.profilo.toLowerCase() + ' pb-clickable' : ' hidden');
  el.onclick = b ? () => goToBes(s) : null;
}

// Riepilogo votazioni: una riga per materia con media, numero di voti e
// data dell'ultimo voto (su tutti gli anni, complementare ai grafici)
function renderStudentSummary() {
  const s = state.students.find(x => x.id === state.openId);
  const wrap = document.getElementById('ad-summary-wrap');
  if (!s) { wrap.innerHTML = ''; return; }
  const grades = gradesOf(s, 'all');
  if (!grades.length) { wrap.innerHTML = '<p class="stat-sub" style="padding:12px">Nessun voto registrato.</p>'; return; }

  const byMateria = {};
  grades.forEach(g => (byMateria[g.materia] ||= []).push(g));
  let records = Object.keys(byMateria).map(materia => {
    const arr = byMateria[materia].sort((a, b) => (a.data > b.data ? 1 : -1));
    return { materia, media: avg(arr.map(g => g.voto)), nVoti: arr.length, ultimo: arr[arr.length - 1].data };
  });
  records = sortRows('summary', records, {
    materia: r => r.materia, media: r => r.media, voti: r => r.nVoti, ultimo: r => r.ultimo,
  });

  wrap.innerHTML = `
  <table class="voti-table sum-table">
    <thead><tr>
      <th class="sortable" data-sort="materia">Materia${sortIcon('summary', 'materia')}</th>
      <th class="sortable" data-sort="media">Media${sortIcon('summary', 'media')}</th>
      <th class="sortable" data-sort="voti">Voti${sortIcon('summary', 'voti')}</th>
      <th class="col-hide-m sortable" data-sort="ultimo">Ultimo voto${sortIcon('summary', 'ultimo')}</th>
    </tr></thead>
    <tbody>
      ${records.map(r => `
        <tr>
          <td>${escHtml(r.materia)}</td>
          <td class="sum-media"><span class="voto ${gradeClass(r.media)}">${fmt(r.media)}</span><span class="reg-bar" aria-hidden="true"><span class="${r.media < 6 ? 'is-low' : 'is-ok'}" style="width:${r.media * 10}%"></span></span></td>
          <td class="vt-mono">${r.nVoti}</td>
          <td class="col-hide-m vt-mono">${escHtml(fmtData(r.ultimo))}</td>
        </tr>`).join('')}
    </tbody>
  </table>`;
  wireSort(wrap, 'summary', renderStudentSummary);
}

function renderGrades() {
  const s = state.students.find(x => x.id === state.openId);
  const wrap = document.getElementById('grades-wrap');
  if (!s || !state.openYear || !s.anni[state.openYear]) { wrap.innerHTML = '<p class="stat-sub">Nessun voto per questo anno.</p>'; state.adGradesSelected.clear(); updateAdGradesBulkBar(); return; }
  const materie = s.anni[state.openYear].materie || {};
  const names = Object.keys(materie).sort();
  if (!names.length) { wrap.innerHTML = '<p class="stat-sub">Nessun voto per questo anno.</p>'; state.adGradesSelected.clear(); updateAdGradesBulkBar(); return; }

  const visibili = new Set(names.flatMap(m => materie[m].map(g => g.id)));
  [...state.adGradesSelected].forEach(id => { if (!visibili.has(id)) state.adGradesSelected.delete(id); });
  updateAdGradesBulkBar();
  wrap.innerHTML = names.map(materia => {
    const arr = [...materie[materia]].sort((a, b) => (a.data > b.data ? 1 : -1));
    const m = avg(arr.map(g => g.voto));
    const rows = arr.map(g => `
      <div class="grade-row ${state.adGradesSelected.has(g.id) ? 'selected' : ''}" data-gid="${g.id}" data-mat="${escHtml(materia)}">
        <div class="grade-voto ${gradeClass(g.voto)}">${fmt(g.voto)}</div>
        <div class="grade-info">
          <div class="grade-desc">${escHtml(g.desc || materia)}</div>
          <div class="grade-sub">${escHtml(fmtData(g.data))}</div>
          ${g.commento ? `<div class="grade-commento">${escHtml(g.commento)}</div>` : ''}
        </div>
        <span class="tipo-badge">${escHtml(g.tipo)}</span>
      </div>`).join('');
    return `
      <div class="subj-block">
        <div class="subj-head">
          <span class="subj-name">${escHtml(materia)}</span>
          <span class="subj-avg ${gradeClass(m)}">${fmt(m)}</span>
        </div>
        ${rows}
      </div>`;
  }).join('');

  // Clic sul voto → selezione; modifica/elimina dalla barra di gruppo
  wrap.querySelectorAll('.grade-row').forEach(row => row.addEventListener('click', () => {
    const gid = row.dataset.gid;
    if (state.adGradesSelected.has(gid)) state.adGradesSelected.delete(gid);
    else state.adGradesSelected.add(gid);
    row.classList.toggle('selected');
    updateAdGradesBulkBar();
  }));
}
function updateAdGradesBulkBar() {
  const bar = document.getElementById('ad-grades-bulk-bar');
  const n = state.adGradesSelected.size;
  bar.classList.toggle('hidden', n === 0 || state.view !== 'alunno-detail');
  syncBulkEdit(bar, n);
  document.getElementById('ad-grades-sel-count').textContent = `${n} vot${n === 1 ? 'o' : 'i'} selezionat${n === 1 ? 'o' : 'i'}`;
}
// Materia di un voto dell'anno aperto (il voto è identificato dal solo id)
function adGradeMateria(s, gid) {
  return Object.entries(s.anni?.[state.openYear]?.materie || {}).find(([, arr]) => arr.some(g => g.id === gid))?.[0];
}
document.getElementById('btn-ad-grades-modifica-bulk').addEventListener('click', () => {
  const [gid] = [...state.adGradesSelected];
  const s = state.students.find(x => x.id === state.openId);
  const materia = s && adGradeMateria(s, gid);
  if (materia) openForm('grade', { editing: { sid: s.id, anno: state.openYear, materia, gradeId: gid } });
});
document.getElementById('btn-ad-grades-elimina-bulk').addEventListener('click', async () => {
  const s = state.students.find(x => x.id === state.openId);
  const ids = [...state.adGradesSelected];
  if (!s || !ids.length) return;
  if (!await uiConfirm(`Eliminare ${ids.length === 1 ? 'il voto selezionato' : ids.length + ' voti'}?`)) return;
  ids.forEach(gid => { const m = adGradeMateria(s, gid); if (m) DB.removeGrade(s, state.openYear, m, gid); });
  try {
    await DB.put(s);
    state.adGradesSelected.clear();
    refreshOpen();
  } catch (err) { uiAlert('Errore durante l\'eliminazione: ' + err.message); }
});

// "AAAA-MM-GG" → "GG/MM" per le etichette dell'asse
function fmtDateShort(iso) {
  const parts = String(iso || '').split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}` : (iso || '');
}

// Andamento nel tempo: una barra per ogni voto e una linea per materia
function renderStudentChart() {
  const s = state.students.find(x => x.id === state.openId);
  if (!s) return;
  drawCampo('chart-student', 'ad-field-note', gradesOf(s, 'all'), g => [g.materia, g.desc].filter(Boolean).join(', '), true);
}

// Distribuzione dei propri voti (la media per materia è nella tabella accanto)
function renderStudentExtraCharts() {
  const s = state.students.find(x => x.id === state.openId);
  if (!s) return;
  drawDistribuzione('chart-student-dist', gradesOf(s, 'all').map(g => g.voto));
}

async function refreshOpen() {
  const s = state.students.find(x => x.id === state.openId);
  if (!s) { renderAlunnoDetailPage(); return; }
  fillStudentDetail(s);
  buildFilterBar();
  document.getElementById('stu-count').textContent = `${state.students.length} alunni`;
}

function backFromStudent() {
  state.openId = null;
  state.view = state.previousView || 'alunni';
  renderView();
}
document.getElementById('ad-back').addEventListener('click', backFromStudent);

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (chiudiPannelloColore()) return; // prima il riquadro, poi la modale
  if (!document.getElementById('csv-overlay').classList.contains('hidden')) closeCsv();
  else if (!document.getElementById('form-overlay').classList.contains('hidden')) closeForm();
  else if (!promoOverlay.classList.contains('hidden')) closePromo();
  else if (!votiPreviewOverlay.classList.contains('hidden')) closeVotiPreview();
  else if (!votiImportOverlay.classList.contains('hidden')) closeVotiImport();
  else if (!document.getElementById('lezione-overlay').classList.contains('hidden')) closeLezione();
  else if (!document.getElementById('orario-slot-overlay').classList.contains('hidden')) closeOrarioSlot();
  else if (!lezCsvOverlay.classList.contains('hidden')) closeLezCsv();
  else if (!document.getElementById('ricevimento-overlay').classList.contains('hidden')) closeRicevimento();
  else if (!document.getElementById('vacanza-overlay').classList.contains('hidden')) closeVacanzaModal();
  else if (state.view === 'alunno-detail') backFromStudent();
});

document.getElementById('btn-del-student').addEventListener('click', async () => {
  const s = state.students.find(x => x.id === state.openId);
  if (!s) return;
  if (!await uiConfirm(`Eliminare ${s.cognome} ${s.nome} e tutti i suoi voti? L'azione è irreversibile.`)) return;
  await DB.remove(s.id);
  state.students = state.students.filter(x => x.id !== s.id);
  backFromStudent();
  renderAll();
});

// ── Form (anagrafica / voto / classe) ────────────────────────────────
const formOverlay = document.getElementById('form-overlay');
let formMode = null; // 'student-new' | 'student-edit' | 'grade' | 'grade-class' | 'classe-meta'
let formCtx = null;  // contesto extra (es. {anno, classe} per classe-meta)

// Alunni iscritti a (anno, classe) — usato dal form "Modifica classe" per
// mostrare/gestire il roster (aggiunta/rimozione alunni dalla classe)
function cmRosterOf(anno, classe) {
  return state.students.filter(s => s.anni?.[anno]?.classe === classe)
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
}
function cmRosterRowHtml(s) {
  return `
    <div class="gc-row" data-sid="${s.id}">
      <span class="gc-name">${escHtml(s.cognome)} ${escHtml(s.nome)}</span>
      <button class="grade-rm" type="button" data-rm-roster title="Rimuovi dalla classe">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>`;
}
// Ripopola i suggerimenti di "Aggiungi alunno esistente" escludendo chi è
// già nella lista (nel DOM, non nel DB: riflette le modifiche non ancora salvate)
function cmSyncAddStudentDatalist() {
  const rosterList = document.getElementById('cm-roster-list');
  const inRoster = new Set([...rosterList.querySelectorAll('.gc-row')].map(r => r.dataset.sid));
  const candidates = state.students.filter(s => !inRoster.has(s.id))
    .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
  document.getElementById('cm-add-student-list').innerHTML = candidates.map(s => `<option value="${escHtml(s.cognome)} ${escHtml(s.nome)}">`).join('');
}

// Colore della classe: un rettangolo con quello attuale. Un clic apre il
// riquadro con i colori dell'app, "Automatico" e il codice hex. Il valore da
// salvare è in #cm-colore ('' = automatico).
function coloreClasseFormHtml(colore) {
  const scelto = COLORE_VALIDO.test(colore || '') ? colore.toLowerCase() : '';
  return `
    <div class="col-field">
      <span>Colore</span>
      <button type="button" class="col-btn" id="cm-colore-btn" aria-expanded="false" aria-controls="cm-colore-panel"></button>
      <input type="hidden" id="cm-colore" value="${scelto}"/>
      <div class="col-panel hidden" id="cm-colore-panel" role="group" aria-label="Scegli il colore">
        <div class="col-grid">
          ${CLASS_COLORS.map((hex, i) => `<button type="button" class="col-opt" data-hex="${hex}" style="background-color:${hex}" title="${CLASS_COLOR_NAMES[i]}" aria-label="${CLASS_COLOR_NAMES[i]}" aria-pressed="false"></button>`).join('')}
        </div>
        <button type="button" class="btn-ghost" data-hex="" aria-pressed="false">Automatico</button>
        <div class="col-hex">
          <label class="vf-label">Codice hex
            <input class="vf-input" id="cm-colore-hex" spellcheck="false" autocomplete="off" aria-describedby="cm-colore-msg"/>
          </label>
          <input type="color" class="col-pick" id="cm-colore-pick" aria-label="Altre tinte" title="Altre tinte"/>
        </div>
        <p class="ev-hint" id="cm-colore-msg" role="status"></p>
      </div>
    </div>`;
}
// "#F5C40D", "f5c40d" e "fc0" valgono tutti; '' se non è un colore
function leggiHex(testo) {
  let h = testo.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(h)) h = [...h].map(c => c + c).join('');
  return COLORE_VALIDO.test('#' + h) ? '#' + h : '';
}
function apriPannelloColore() {
  document.getElementById('cm-colore-panel').classList.remove('hidden');
  document.getElementById('cm-colore-btn').setAttribute('aria-expanded', 'true');
}
// true se era aperto
function chiudiPannelloColore(fuoco = true) {
  const panel = document.getElementById('cm-colore-panel');
  if (!panel?.offsetParent) return false;
  const btn = document.getElementById('cm-colore-btn');
  panel.classList.add('hidden');
  btn.setAttribute('aria-expanded', 'false');
  if (fuoco) btn.focus();
  return true;
}
document.addEventListener('pointerdown', e => {
  if (!e.target.closest?.('.col-field')) chiudiPannelloColore(false);
});
function wireColoreClasseForm(anno, classe) {
  const campo = document.getElementById('cm-colore'), btn = document.getElementById('cm-colore-btn');
  const panel = document.getElementById('cm-colore-panel'), hexInp = document.getElementById('cm-colore-hex');
  const pick = document.getElementById('cm-colore-pick'), msg = document.getElementById('cm-colore-msg');
  const nome = nomeClasseNorm(classe);
  const altre = allClasses(state.students, anno, 'all').filter(c => nomeClasseNorm(c) !== nome);
  const colori = valore => {
    const map = calcolaColoriClassi(anno, { [nome]: valore });
    return c => map.get(nomeClasseNorm(c)) ?? CLASS_COLORS[classeColorePreferito(nomeClasseNorm(c))];
  };
  const prima = colori(campo.value);
  const applica = (valore, scriviHex = true) => {
    const dopo = colori(valore), hex = dopo(classe), i = CLASS_COLORS.indexOf(hex);
    campo.value = valore;
    btn.style.backgroundColor = hex;
    btn.title = `${valore ? '' : 'Automatico: '}${i >= 0 ? CLASS_COLOR_NAMES[i] : hex}`;
    btn.setAttribute('aria-label', `Colore ${btn.title}. Cambia`);
    pick.value = hex;
    if (scriviHex) hexInp.value = hex;
    hexInp.removeAttribute('aria-invalid');
    panel.querySelectorAll('[data-hex]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.hex === valore));
      if (!b.dataset.hex) b.classList.toggle('active', !valore);
    });
    // Chi resta con lo stesso colore, e chi (automatico) ne prende un altro
    const uguali = altre.filter(c => dopo(c) === hex), spostate = altre.filter(c => prima(c) === hex && dopo(c) !== hex);
    msg.textContent = uguali.length ? `Lo usa già ${uguali.join(', ')}.`
      : spostate.length ? `${spostate.join(', ')} ${spostate.length > 1 ? 'prenderanno' : 'prenderà'} un altro colore.` : '';
  };
  applica(campo.value);
  btn.addEventListener('click', () => { if (!chiudiPannelloColore()) apriPannelloColore(); });
  panel.addEventListener('click', e => {
    const b = e.target.closest('[data-hex]');
    if (b) applica(b.dataset.hex);
  });
  pick.addEventListener('input', () => applica(pick.value));
  hexInp.addEventListener('input', () => {
    const hex = leggiHex(hexInp.value);
    if (hex) { applica(hex, false); return; }
    hexInp.setAttribute('aria-invalid', 'true');
    msg.textContent = 'Servono 6 cifre da 0 a 9 o lettere da A a F, per esempio #f5c40d.';
  });
  hexInp.addEventListener('change', () => { const hex = leggiHex(hexInp.value); if (hex) hexInp.value = hex; });
  // Qui Invio non salva il modulo: su un pulsante lo preme, nel codice chiude il riquadro
  btn.parentElement.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.stopPropagation();
    if (e.target !== hexInp) return;
    e.preventDefault();
    const hex = leggiHex(hexInp.value);
    if (hex) { hexInp.value = hex; chiudiPannelloColore(); }
  });
}
function openForm(mode, ctx) {
  formMode = mode;
  formCtx = ctx || null;
  const body = document.getElementById('form-body');
  const title = document.getElementById('form-title');
  const s = state.students.find(x => x.id === state.openId);
  document.getElementById('form-box').classList.add('modal-box-sm');
  document.getElementById('form-box').classList.remove('modal-box-wide');
  body.dataset.mode = mode;

  if (mode === 'grade') {
    // Modifica di un voto esistente: formCtx.editing = {sid, anno, materia, gradeId}
    const editing = formCtx && formCtx.editing;
    const editS = editing ? state.students.find(x => x.id === editing.sid) : null;
    const editGrade = editing ? editS?.anni?.[editing.anno]?.materie?.[editing.materia]?.find(g => g.id === editing.gradeId) : null;
    const s2 = editing ? editS : s; // alunno di riferimento (fisso se in modifica)

    title.textContent = editing ? 'Modifica voto' : 'Nuovo voto';
    const years = new Set(); const subs = new Set();
    state.students.forEach(x => Object.entries(x.anni || {}).forEach(([y, v]) => {
      years.add(y);
      Object.keys(v.materie || {}).forEach(m => subs.add(m));
    }));
    const yearsArr = [...years].sort();
    const defAnno = editing ? editing.anno
      : state.openYear || (state.year !== 'all' ? state.year : yearsArr[yearsArr.length - 1]) || DB.currentAnno();

    // Alunno di riferimento: quello aperto nella scheda (o in modifica), altrimenti
    // select con filtro Classe per trovarlo più in fretta tra tanti alunni
    const stuSelect = !s2 ? `
      <div class="vf-row">
        <label class="vf-label">Classe
          <select class="vf-input" id="f-filtro-classe"></select>
        </label>
        <label class="vf-label">Alunno
          <select class="vf-input" id="f-alunno"></select>
        </label>
      </div>` : '';

    body.innerHTML = `
      ${stuSelect}
      <label class="vf-label">Anno scolastico
        <input class="vf-input" id="f-anno" list="anni-list" value="${escHtml(defAnno)}" placeholder="es. 2025/26"/>
        <datalist id="anni-list">${yearsArr.map(y => `<option value="${y}">`).join('')}</datalist>
      </label>
      <label class="vf-label">Materia
        <input class="vf-input" id="f-materia" list="mat-list" value="${editing ? escHtml(editing.materia) : ''}" placeholder="es. Matematica"/>
        <datalist id="mat-list">${[...subs].sort().map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>
      </label>
      <div class="vf-row">
        <label class="vf-label">Voto
          <input class="vf-input" id="f-voto" list="voto-list" value="${editGrade ? escHtml(String(editGrade.voto)) : ''}" placeholder="es. 7, 7½, 7-, 7+"/>
        </label>
        <label class="vf-label">Tipo
          <select class="vf-input" id="f-tipo">
            ${['scritto', 'orale', 'pratico'].map(t => `<option ${editGrade?.tipo === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </label>
      </div>
      <label class="vf-label">Data
        <input class="vf-input" id="f-data" type="date" value="${editGrade ? escHtml(editGrade.data) : todayISO()}"/>
      </label>
      <label class="vf-label">Descrizione / Argomento
        <input class="vf-input" id="f-desc" value="${escHtml(editGrade?.desc || '')}" placeholder="es. Verifica derivate"/>
      </label>
      <label class="vf-label">Commento (facoltativo)
        <textarea class="vf-input" id="f-commento" placeholder="Note, feedback per l'alunno…">${escHtml(editGrade?.commento || '')}</textarea>
      </label>`;

    if (!s2) {
      const selC = document.getElementById('f-filtro-classe');
      const selA = document.getElementById('f-alunno');
      const annoInput = document.getElementById('f-anno');

      function syncAlunni() {
        const anno = annoInput.value.trim();
        const cl = selC.value;
        const opts = state.students
          .filter(x => cl === 'all' || x.anni?.[anno]?.classe === cl)
          .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
        selA.innerHTML = opts.map(x => `<option value="${x.id}">${escHtml(x.cognome)} ${escHtml(x.nome)}${DB.classeCorrente(x) ? ` (${escHtml(DB.classeCorrente(x))})` : ''}</option>`).join('')
          || '<option value="">— nessun alunno —</option>';
      }
      function syncClassi() {
        const cs = ['all', ...allClasses(state.students, annoInput.value.trim() || 'all', 'all')];
        selC.innerHTML = cs.map(c => `<option value="${escHtml(c)}">${c === 'all' ? 'Tutte le classi' : escHtml(c)}</option>`).join('');
        if (cs.includes(state.klass)) selC.value = state.klass;
        syncAlunni();
      }
      selC.addEventListener('change', syncAlunni);
      annoInput.addEventListener('input', syncClassi);
      syncClassi();
    }
  } else if (mode === 'grade-class') {
    title.textContent = 'Voto classe';
    document.getElementById('form-box').classList.remove('modal-box-sm');
    document.getElementById('form-box').classList.add('modal-box-wide');
    const defAnno = state.year !== 'all' ? state.year : DB.currentAnno();
    const yearOpts = [...new Set([...allYears(), DB.currentAnno()])].sort();
    const subs = new Set();
    state.students.forEach(x => Object.values(x.anni || {}).forEach(v => Object.keys(v.materie || {}).forEach(m => subs.add(m))));

    body.innerHTML = `
      <div class="vf-row">
        <label class="vf-label">Anno scolastico
          <input class="vf-input" id="gc-anno" list="gc-anni-list" value="${escHtml(defAnno)}" placeholder="es. 2025/26"/>
          <datalist id="gc-anni-list">${yearOpts.map(y => `<option value="${escHtml(y)}">`).join('')}</datalist>
        </label>
        <label class="vf-label">Classe
          <select class="vf-input" id="gc-classe"></select>
        </label>
      </div>
      <label class="vf-label">Materia
        <input class="vf-input" id="gc-materia" list="gc-mat-list" placeholder="es. Matematica"/>
        <datalist id="gc-mat-list">${[...subs].sort().map(m => `<option value="${escHtml(m)}">`).join('')}</datalist>
      </label>
      <div class="vf-row">
        <label class="vf-label">Tipo
          <select class="vf-input" id="gc-tipo"><option>scritto</option><option>orale</option><option>pratico</option></select>
        </label>
        <label class="vf-label">Data
          <input class="vf-input" id="gc-data" type="date" value="${todayISO()}"/>
        </label>
      </div>
      <label class="vf-label">Descrizione
        <input class="vf-input" id="gc-desc" placeholder="es. Verifica derivate"/>
      </label>
      <label class="vf-label">Commento (facoltativo, uguale per tutta la classe)
        <textarea class="vf-input" id="gc-commento" placeholder="Note comuni…"></textarea>
      </label>
      <label class="vf-label">Voti
        <div class="gc-list" id="gc-list"></div>
      </label>`;

    const annoInput = document.getElementById('gc-anno');
    const selClasse = document.getElementById('gc-classe');
    const listEl = document.getElementById('gc-list');

    function syncList() {
      const anno = annoInput.value.trim();
      const cl = selClasse.value;
      const stu = state.students
        .filter(x => x.anni?.[anno]?.classe === cl)
        .sort((a, b) => `${a.cognome} ${a.nome}`.localeCompare(`${b.cognome} ${b.nome}`));
      listEl.innerHTML = stu.length
        ? stu.map(x => `
          <div class="gc-row">
            <span class="gc-name">${escHtml(x.cognome)} ${escHtml(x.nome)}</span>
            <input class="vf-input gc-voto" list="voto-list" data-sid="${x.id}" placeholder="—"/>
          </div>`).join('')
        : '<p class="stat-sub">Nessun alunno in questa classe per l\'anno indicato.</p>';
    }
    function syncClassi() {
      const cs = allClasses(state.students, annoInput.value.trim() || 'all', 'all');
      const prev = selClasse.value;
      selClasse.innerHTML = cs.map(c => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('') || '<option value="">—</option>';
      if (cs.includes(state.klass)) selClasse.value = state.klass;
      else if (cs.includes(prev)) selClasse.value = prev;
      syncList();
    }
    annoInput.addEventListener('input', syncClassi);
    selClasse.addEventListener('change', syncList);
    syncClassi();
  } else if (mode === 'classe-meta') {
    document.getElementById('form-box').classList.remove('modal-box-sm');
    title.textContent = `Classe ${formCtx.classe} · ${formCtx.anno}`;
    const meta = DB.getClasseMeta(formCtx.anno, formCtx.classe);
    const current = new Set(meta.materie);
    const names = allMaterieNames();
    const istituti = DB.allIstituti();
    const indirizzoOptgroups = Object.entries(INDIRIZZI_MINISTERIALI).map(([grp, opts]) => `
      <optgroup label="${escHtml(grp)}">
        ${opts.map(o => `<option value="${escHtml(o)}" ${meta.indirizzo === o ? 'selected' : ''}>${escHtml(o)}</option>`).join('')}
      </optgroup>`).join('');

    document.getElementById('form-box').classList.add('modal-box-wide');
    body.innerHTML = `
      <div class="form-cols">
      <div class="form-col">
      ${coloreClasseFormHtml(meta.colore)}
      <div class="vf-row">
      <label class="vf-label">Istituto (scuola)
        <input class="vf-input" id="cm-istituto" list="cm-istituti-list" value="${escHtml(meta.istituto)}" placeholder="es. Liceo Scientifico N. Rosa (LI02)"/>
        <datalist id="cm-istituti-list">${istituti.map(i => `<option value="${escHtml(i)}">`).join('')}</datalist>
      </label>
      <label class="vf-label">Indirizzo di studio
        <select class="vf-input" id="cm-indirizzo">
          <option value="" ${!meta.indirizzo ? 'selected' : ''}>— non indicato —</option>
          ${meta.indirizzo && !Object.values(INDIRIZZI_MINISTERIALI).flat().includes(meta.indirizzo) ? `<option value="${escHtml(meta.indirizzo)}" selected>${escHtml(meta.indirizzo)}</option>` : ''}
          ${indirizzoOptgroups}
        </select>
      </label>
      </div>
      <label class="vf-label">Materie insegnate
        <div class="mc-list" id="mc-list">
          ${names.length ? names.map(m => `
            <label class="mc-chk">
              <input type="checkbox" value="${escHtml(m)}" ${current.has(m) ? 'checked' : ''}/>
              <span>${escHtml(m)}</span>
            </label>`).join('') : '<p class="stat-sub">Nessuna materia ancora registrata: aggiungine una qui sotto.</p>'}
        </div>
      </label>
      <div class="vf-row">
        <label class="vf-label">Aggiungi materia
          <input class="vf-input" id="mc-new" placeholder="es. Educazione civica"/>
        </label>
        <label class="vf-label" style="justify-content:flex-end">
          <button class="btn-ghost" type="button" id="mc-add-btn">Aggiungi</button>
        </label>
      </div>
      </div>
      <div class="form-col">
      <label class="vf-label">Alunni della classe
        <div class="mc-list" id="cm-roster-list">
          ${cmRosterOf(formCtx.anno, formCtx.classe).map(s => cmRosterRowHtml(s)).join('') || '<p class="stat-sub">Nessun alunno in questa classe.</p>'}
        </div>
      </label>
      <div class="vf-row">
        <label class="vf-label">Aggiungi alunno esistente
          <input class="vf-input" id="cm-add-student" list="cm-add-student-list" placeholder="Cognome Nome" autocomplete="off"/>
          <datalist id="cm-add-student-list"></datalist>
        </label>
        <label class="vf-label" style="justify-content:flex-end">
          <button class="btn-ghost" type="button" id="cm-add-student-btn">Aggiungi</button>
        </label>
      </div>
      </div>
      </div>`;
    wireColoreClasseForm(formCtx.anno, formCtx.classe);

    function addMateria() {
      const inp = document.getElementById('mc-new');
      const v = inp.value.trim();
      if (!v) return;
      const list = document.getElementById('mc-list');
      const dup = [...list.querySelectorAll('input[type=checkbox]')].some(i => i.value.toLowerCase() === v.toLowerCase());
      if (!dup) {
        const empty = list.querySelector('.stat-sub'); if (empty) empty.remove();
        const lbl = document.createElement('label');
        lbl.className = 'mc-chk';
        lbl.innerHTML = `<input type="checkbox" value="${escHtml(v)}" checked/><span>${escHtml(v)}</span>`;
        list.appendChild(lbl);
      }
      inp.value = '';
      inp.focus();
    }
    document.getElementById('mc-add-btn').addEventListener('click', addMateria);
    document.getElementById('mc-new').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      addMateria();
    });

    // Alunni della classe: la lista nel DOM è la fonte di verità (come le
    // materie sopra) — aggiungere/togliere una riga qui non tocca subito il
    // DB, solo al Salva del form si calcola il differenziale rispetto alla
    // classe attuale (vedi ramo 'classe-meta' del salvataggio).
    const rosterList = document.getElementById('cm-roster-list');
    rosterList.addEventListener('click', e => {
      const btn = e.target.closest('[data-rm-roster]');
      if (!btn) return;
      btn.closest('.gc-row').remove();
      if (!rosterList.querySelector('.gc-row')) rosterList.innerHTML = '<p class="stat-sub">Nessun alunno in questa classe.</p>';
      cmSyncAddStudentDatalist();
    });
    function addStudentToRoster() {
      const inp = document.getElementById('cm-add-student');
      const q = inp.value.trim().toLowerCase();
      if (!q) return;
      const inRoster = new Set([...rosterList.querySelectorAll('.gc-row')].map(r => r.dataset.sid));
      const match = state.students.find(s => !inRoster.has(s.id) && `${s.cognome} ${s.nome}`.trim().toLowerCase() === q);
      if (!match) { uiAlert('Alunno non trovato: scegli un nome dai suggerimenti.'); return; }
      const empty = rosterList.querySelector('.stat-sub'); if (empty) empty.remove();
      rosterList.insertAdjacentHTML('beforeend', cmRosterRowHtml(match));
      inp.value = '';
      inp.focus();
      cmSyncAddStudentDatalist();
    }
    document.getElementById('cm-add-student-btn').addEventListener('click', addStudentToRoster);
    document.getElementById('cm-add-student').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      e.stopPropagation();
      addStudentToRoster();
    });
    cmSyncAddStudentDatalist();
  } else {
    const edit = mode === 'student-edit';
    title.textContent = edit ? 'Modifica alunno' : 'Nuovo alunno';
    const v = edit ? s : { nome: '', cognome: '', profilo: 'ND', profiloTipo: [], note: '' };
    const vTipi = toTipiArray(v.profiloTipo);
    // Iscrizione proposta: per un alunno esistente l'ultimo anno presente,
    // altrimenti l'anno scolastico in corso
    const sYears = edit ? Object.keys(s.anni || {}).sort() : [];
    const defAnno = sYears[sYears.length - 1] || DB.currentAnno();
    const defClasse = edit ? (s.anni?.[defAnno]?.classe || '') : '';
    const yearOpts = [...new Set([...allYears(), DB.currentAnno()])].sort();
    const classes = allClasses(state.students, defAnno, 'all');
    body.innerHTML = `
      <div class="vf-row">
        <label class="vf-label">Nome<input class="vf-input" id="f-nome" value="${escHtml(v.nome)}"/></label>
        <label class="vf-label">Cognome<input class="vf-input" id="f-cognome" value="${escHtml(v.cognome)}"/></label>
      </div>
      <div class="vf-row">
        <label class="vf-label">Anno scolastico
          <input class="vf-input" id="f-anno-s" list="anni-s-list" value="${escHtml(defAnno)}" placeholder="es. 2025/26"/>
          <datalist id="anni-s-list">${yearOpts.map(y => `<option value="${escHtml(y)}">`).join('')}</datalist>
        </label>
        <label class="vf-label">Classe in quell'anno
          <input class="vf-input" id="f-classe" list="classi-list" value="${escHtml(defClasse)}" placeholder="es. 5A"/>
          <datalist id="classi-list">${classes.map(c => `<option value="${escHtml(c)}">`).join('')}</datalist>
        </label>
      </div>
      <div class="vf-row">
        <label class="vf-label">Profilo
          <select class="vf-input" id="f-profilo">
            ${Object.entries(PROFILI).map(([c, l]) =>
              `<option value="${c}" ${(v.profilo || 'ND') === c ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </label>
      </div>
      <label class="vf-label" id="f-ptipo-wrap">Tipologie
        <div id="f-ptipi-wrap"></div>
      </label>
      <label class="vf-label hidden" id="f-pei-prog-wrap">Tipo di programmazione
        <select class="vf-input" id="f-pei-prog">
          ${Object.entries(PEI_PROGRAMMAZIONE).map(([c, l]) => `<option value="${c}" ${v.peiProgrammazione === c ? 'selected' : ''}>${escHtml(l)}</option>`).join('')}
        </select>
      </label>
      <label class="vf-label">Note<textarea class="vf-input" id="f-note">${escHtml(v.note || '')}</textarea></label>`;

    // Cambiando l'anno, i suggerimenti di classe si restringono a quell'A.S.
    // (in modifica, precompila anche la classe già registrata per quell'anno)
    document.getElementById('f-anno-s').addEventListener('input', e => {
      const annoVal = e.target.value.trim();
      document.getElementById('classi-list').innerHTML =
        allClasses(state.students, annoVal || 'all', 'all').map(c => `<option value="${escHtml(c)}">`).join('');
      if (edit) {
        const c = s.anni?.[annoVal]?.classe;
        if (c !== undefined) document.getElementById('f-classe').value = c;
      }
    });

    // Tipologie dipendenti dal profilo (tendina multi-selezione, codici
    // PROFILO_TIPI) + "Tipo di programmazione" visibile solo per PEI
    const selP = document.getElementById('f-profilo');
    const wrapT = document.getElementById('f-ptipo-wrap');
    const ptipiWrap = document.getElementById('f-ptipi-wrap');
    const peiProgWrap = document.getElementById('f-pei-prog-wrap');
    function syncTipo(preselected) {
      const tipi = PROFILO_TIPI[selP.value];
      wrapT.classList.toggle('hidden', !tipi);
      peiProgWrap.classList.toggle('hidden', selP.value !== 'PEI');
      ptipiWrap.innerHTML = tipi ? msDropdownHtml('f-ptipi', tipi, preselected || []) : '';
      if (tipi) wireMsDropdown('f-ptipi');
    }
    selP.addEventListener('change', () => syncTipo([]));
    syncTipo(vTipi);
  }
  formOverlay.classList.remove('hidden');
  setTimeout(() => body.querySelector('input,select,textarea')?.focus(), 30);
}

function closeForm() { formOverlay.classList.add('hidden'); formMode = null; formCtx = null; }

// Invio + clic, o doppio clic, durante l'attesa di Firestore: il secondo
// salvataggio va ignorato, altrimenti crea un alunno/voto duplicato
let formSaving = false;
async function saveForm() {
  if (formSaving) return;
  formSaving = true;
  try { await saveFormImpl(); } finally { formSaving = false; }
}

async function saveFormImpl() {
  const val = id => document.getElementById(id)?.value.trim() ?? '';
  try {
    if (formMode === 'grade') {
      const editing = formCtx && formCtx.editing;
      const targetId = editing ? editing.sid : (state.openId || val('f-alunno'));
      const s = state.students.find(x => x.id === targetId);
      if (!s) { uiAlert('Seleziona un alunno.'); return; }
      const anno = val('f-anno'), materia = val('f-materia');
      const voto = parseVotoArgo(val('f-voto'));
      if (!anno || !materia || !Number.isFinite(voto)) { uiAlert('Anno, materia e voto sono obbligatori.'); return; }
      const attrs = { voto, tipo: val('f-tipo'), data: val('f-data'), desc: val('f-desc'), commento: val('f-commento') };
      if (editing) DB.editGrade(s, editing.anno, editing.materia, editing.gradeId, anno, materia, attrs);
      else DB.addGrade(s, anno, materia, attrs);
      await DB.put(s);
      closeForm();
      if (state.view === 'alunno-detail') {
        state.openYear = anno;
        refreshOpen();
      } else {
        renderAll();
      }
    } else if (formMode === 'grade-class') {
      const anno = val('gc-anno'), materia = val('gc-materia');
      const tipo = val('gc-tipo'), data = val('gc-data'), desc = val('gc-desc'), commento = val('gc-commento');
      if (!anno || !materia) { uiAlert('Anno e materia sono obbligatori.'); return; }
      const inputs = [...document.querySelectorAll('.gc-voto')].filter(i => i.value.trim() !== '');
      const changed = [];
      inputs.forEach(inp => {
        const voto = parseVotoArgo(inp.value);
        if (!Number.isFinite(voto)) return;
        const stu = state.students.find(x => x.id === inp.dataset.sid);
        if (!stu) return;
        DB.addGrade(stu, anno, materia, { voto, tipo, data, desc, commento });
        changed.push(stu);
      });
      if (!changed.length) { uiAlert('Inserisci almeno un voto valido.'); return; }
      await DB.putMany(changed);
      closeForm();
      renderAll();
      uiAlert(`Aggiunti ${changed.length} voti.`);
    } else if (formMode === 'classe-meta') {
      // Un codice colore scritto male non si salva in silenzio
      const hexInp = document.getElementById('cm-colore-hex');
      if (hexInp.getAttribute('aria-invalid') === 'true') { apriPannelloColore(); hexInp.focus(); return; }
      const istituto = val('cm-istituto');
      const indirizzo = val('cm-indirizzo');
      const materie = [...document.querySelectorAll('#mc-list input[type=checkbox]:checked')].map(i => i.value);
      const colore = val('cm-colore');
      const { anno: metaAnno, classe: metaClasse } = formCtx; // catturati prima di closeForm(), che azzera formCtx

      // Alunni: confronta il roster nel DOM (dopo le eventuali aggiunte/
      // rimozioni fatte nel form) con quello attuale sul DB, e applica solo
      // la differenza. Rimuovere = classe '' per quell'anno (l'alunno resta
      // iscritto, mantiene i voti di quell'anno, semplicemente non è più
      // assegnato a nessuna classe finché non lo si riassegna); non è
      // un'eliminazione dell'iscrizione.
      const rosterIds = new Set([...document.querySelectorAll('#cm-roster-list .gc-row')].map(r => r.dataset.sid));
      const currentIds = new Set(cmRosterOf(metaAnno, metaClasse).map(s => s.id));
      const changed = [];
      currentIds.forEach(id => {
        if (rosterIds.has(id)) return;
        const s = state.students.find(x => x.id === id);
        if (s?.anni?.[metaAnno]) { s.anni[metaAnno].classe = ''; changed.push(s); }
      });
      rosterIds.forEach(id => {
        if (currentIds.has(id)) return;
        const s = state.students.find(x => x.id === id);
        if (s) { DB.enroll(s, metaAnno, metaClasse); changed.push(s); }
      });
      if (changed.length) await DB.putMany(changed);

      await DB.setClasseMeta(metaAnno, metaClasse, { istituto, indirizzo, materie, colore });
      closeForm();
      renderAll();
    } else {
      const nome = val('f-nome'), cognome = val('f-cognome');
      if (!nome && !cognome) { uiAlert('Inserisci almeno nome o cognome.'); return; }
      const profilo = val('f-profilo') || 'ND';
      const profiloTipo = profilo === 'ND' ? [] : msDropdownSelected('f-ptipi');
      const peiProgrammazione = profilo === 'PEI' ? val('f-pei-prog') : '';
      const anno = val('f-anno-s') || DB.currentAnno();
      const classe = val('f-classe');
      if (formMode === 'student-edit') {
        const s = state.students.find(x => x.id === state.openId);
        Object.assign(s, { nome, cognome, profilo, profiloTipo, peiProgrammazione, note: val('f-note') });
        DB.enroll(s, anno, classe);
        await DB.put(s);
        closeForm();
        document.getElementById('modal-title').textContent = `${s.cognome} ${s.nome}`;
        setModalClasse(s);
        setModalProfilo(s);
        buildFilterBar();
      } else {
        const s = DB.newStudent(nome, cognome);
        DB.enroll(s, anno, classe);
        s.profilo = profilo;
        s.profiloTipo = profiloTipo;
        s.peiProgrammazione = peiProgrammazione;
        s.note = val('f-note');
        await DB.put(s);
        // DB.put lo aggiunge già alla cache, che di norma È state.students
        if (!state.students.includes(s)) state.students.push(s);
        closeForm();
        renderAll();
        openStudent(s.id);
      }
    }
  } catch (err) {
    // Senza questo, un errore di salvataggio passa inosservato: il form si
    // richiude (o resta com'è) senza che l'utente capisca perché "non salva".
    uiAlert('Errore durante il salvataggio: ' + err.message);
  }
}

document.getElementById('btn-add-student').addEventListener('click', () => openForm('student-new'));
document.getElementById('btn-edit-student').addEventListener('click', () => openForm('student-edit'));
document.getElementById('btn-add-grade').addEventListener('click', () => openForm('grade'));
document.getElementById('btn-add-grade-alunno').addEventListener('click', () => {
  if (!state.students.length) { uiAlert('Aggiungi prima un alunno.'); return; }
  openForm('grade');
});
document.getElementById('btn-add-grade-classe').addEventListener('click', () => {
  if (!state.students.length) { uiAlert('Aggiungi prima un alunno.'); return; }
  openForm('grade-class');
});
document.getElementById('form-save').addEventListener('click', saveForm);
document.getElementById('form-cancel').addEventListener('click', closeForm);
document.getElementById('form-close').addEventListener('click', closeForm);
document.getElementById('form-body').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); saveForm(); }
});

// ── Import CSV alunni ───────────────────────────────────────────────
const csvOverlay = document.getElementById('csv-overlay');
function closeCsv() { csvOverlay.classList.add('hidden'); }

document.getElementById('btn-import-csv').addEventListener('click', () => csvOverlay.classList.remove('hidden'));
document.getElementById('csv-close').addEventListener('click', closeCsv);
document.getElementById('csv-cancel').addEventListener('click', closeCsv);
document.getElementById('csv-choose').addEventListener('click', () => document.getElementById('csv-file').click());

// Normalizza profilo/tipologia dai valori CSV ai codici interni.
// La colonna Tipologia può contenere più codici separati da "/" (es. "F81.0/F90"),
// dato che uno studente può avere più tipologie contemporaneamente.
function normProfilo(p, t) {
  const P = String(p || '').trim().toUpperCase();
  const profilo = P === 'PEI' ? 'PEI' : P === 'PDP' ? 'PDP' : 'ND';
  if (profilo === 'ND') return { profilo, profiloTipo: [] };
  const validCodes = new Set(PROFILO_TIPI[profilo].map(x => x.c.toUpperCase()));
  const profiloTipo = String(t || '').split('/').map(x => x.trim().toUpperCase()).filter(x => validCodes.has(x));
  return { profilo, profiloTipo };
}

// Normalizza l'anno scolastico: "2025" → "2025/26", "2025-26"/"2025/2026" → "2025/26";
// vuoto → anno in corso
function normAnno(a) {
  let s = String(a || '').trim().replace(/-/g, '/');
  if (!s) return DB.currentAnno();
  if (/^\d{4}$/.test(s)) { const y = +s; return `${y}/${String((y + 1) % 100).padStart(2, '0')}`; }
  if (/^\d{4}\/\d{4}$/.test(s)) return s.slice(0, 5) + s.slice(7);
  return s;
}

// Parser CSV minimale: separatore ; o , (il più frequente), intestazione opzionale
// Colonne: Nome;Cognome;Classe;Anno;Profilo;Tipologia
function parseStudentsCSV(text) {
  const nSemi = (text.match(/;/g) || []).length;
  const nComma = (text.match(/,/g) || []).length;
  const delim = nSemi >= nComma ? ';' : ',';
  const rows = text.split(/\r?\n/)
    .map(l => l.trim()).filter(Boolean)
    .map(l => l.split(delim).map(c => c.trim().replace(/^"|"$/g, '')));
  if (!rows.length) return [];

  const head = rows[0].map(c => c.toLowerCase());
  const hasHeader = head.some(c => c.includes('nome') || c.includes('class'));
  if (hasHeader) {
    const iNome = head.findIndex(c => c.includes('nome') && !c.includes('cognome'));
    const iCogn = head.findIndex(c => c.includes('cognome'));
    const iClas = head.findIndex(c => c.includes('class'));
    const iAnno = head.findIndex(c => c.includes('anno'));
    const iProf = head.findIndex(c => c.includes('profilo'));
    const iTipo = head.findIndex(c => c.includes('tipolog'));
    return rows.slice(1).map(r => ({
      nome: iNome >= 0 ? (r[iNome] || '') : '',
      cognome: iCogn >= 0 ? (r[iCogn] || '') : '',
      classe: iClas >= 0 ? (r[iClas] || '') : '',
      anno: normAnno(iAnno >= 0 ? r[iAnno] : ''),
      ...normProfilo(iProf >= 0 ? r[iProf] : '', iTipo >= 0 ? r[iTipo] : ''),
    }));
  }
  return rows.map(r => ({
    nome: r[0] || '', cognome: r[1] || '', classe: r[2] || '',
    anno: normAnno(r[3]),
    ...normProfilo(r[4], r[5]),
  }));
}

// Modello CSV scaricabile dalla modale
document.getElementById('csv-template').addEventListener('click', () => {
  const anno = DB.currentAnno();
  const righe = [
    'Nome;Cognome;Classe;Anno;Profilo;Tipologia',
    `Mario;Rossi;3A;${anno};ND;`,
    `Lucia;Bianchi;3A;${anno};PDP;F81.0/F90`,
    `Marco;Verdi;3A;${anno};PEI;VIS`,
  ].join('\r\n');
  downloadBlob('﻿' + righe, 'modello-alunni.csv', 'text/csv;charset=utf-8');
});

document.getElementById('csv-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const list = parseStudentsCSV(text).filter(r => r.nome || r.cognome);
    if (!list.length) { uiAlert('Nessun alunno trovato nel file.'); return; }
    if (!await uiConfirm(`Importare ${list.length} alunni?`)) return;
    const docs = list.map(r => {
      const s = DB.newStudent(r.nome, r.cognome);
      DB.enroll(s, r.anno, r.classe);
      s.profilo = r.profilo;
      s.profiloTipo = r.profiloTipo;
      return s;
    });
    await DB.putMany(docs);
    docs.forEach(s => { if (!state.students.includes(s)) state.students.push(s); });
    closeCsv();
    renderAll();
    uiAlert(`Importati ${docs.length} alunni.`);
  } catch (err) {
    uiAlert('File non valido: ' + err.message);
  }
});

// ── Import voti (CSV o PDF "Elenco Valutazioni per Classe" di Argo) ──
// pdf.js: worker richiesto dal file caricato in app.html
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const votiImportOverlay = document.getElementById('voti-import-overlay');
const votiPreviewOverlay = document.getElementById('voti-preview-overlay');
let votiPendingRows = null; // righe validate in attesa di conferma nell'anteprima

function closeVotiImport() { votiImportOverlay.classList.add('hidden'); }
function closeVotiPreview() { votiPreviewOverlay.classList.add('hidden'); votiPendingRows = null; }

document.getElementById('btn-import-voti').addEventListener('click', () => votiImportOverlay.classList.remove('hidden'));
document.getElementById('voti-import-close').addEventListener('click', closeVotiImport);
document.getElementById('voti-preview-close').addEventListener('click', closeVotiPreview);
document.getElementById('voti-preview-cancel').addEventListener('click', closeVotiPreview);

// Normalizza un nome per il confronto (case/accenti/spazi non contano)
function normName(s) {
  return String(s || '').trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ');
}

// "GG/MM/AAAA" → "AAAA-MM-GG" (formato usato internamente per i voti)
function normDataVoto(s) {
  s = String(s || '').trim();
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return s || todayISO();
}

function normTipoVoto(s) {
  return String(s || '').trim().toLowerCase() || 'scritto';
}

// Voto "da registro": accetta 8, 8.5, 8,5, 8- (=7,75), 8+ (=8,25), 8½ (=8,5), 8/9 (media=8,5)
function parseVotoArgo(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return null;
  const slash = s.match(/^(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/);
  if (slash) {
    const a = parseFloat(slash[1].replace(',', '.'));
    const b = parseFloat(slash[2].replace(',', '.'));
    return Math.round((a + b) / 2 * 4) / 4;
  }
  let mod = 0;
  if (s.endsWith('½')) { mod = 0.5; s = s.slice(0, -1); }
  else if (s.endsWith('+')) { mod = 0.25; s = s.slice(0, -1); }
  else if (s.endsWith('-')) { mod = -0.25; s = s.slice(0, -1); }
  s = s.trim().replace(',', '.');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n + mod : null;
}

// Trova l'alunno per cognome+nome (case/accenti-insensitive) o lo crea al volo,
// iscrivendolo a anno/classe. `newlyCreated` accumula i nuovi tra alunni omonimi
// nello stesso import, per non duplicarli.
function findOrCreateStudent(cognome, nome, anno, classe, newlyCreated) {
  const key = normName(cognome) + '|' + normName(nome);
  let s = state.students.find(x => normName(x.cognome) + '|' + normName(x.nome) === key)
    || newlyCreated.find(x => normName(x.cognome) + '|' + normName(x.nome) === key);
  if (!s) { s = DB.newStudent(nome, cognome); newlyCreated.push(s); }
  DB.enroll(s, anno, classe || undefined);
  return s;
}

// ── CSV voti ──────────────────────────────────────────────────────────
// Colonne: Cognome;Nome;Classe;Anno;Materia;Giorno;Voto;Tipo;Argomento;Commento
function parseVotiCSV(text) {
  const nSemi = (text.match(/;/g) || []).length;
  const nComma = (text.match(/,/g) || []).length;
  const delim = nSemi >= nComma ? ';' : ',';
  const rows = text.split(/\r?\n/)
    .map(l => l.trim()).filter(Boolean)
    .map(l => l.split(delim).map(c => c.trim().replace(/^"|"$/g, '')));
  if (!rows.length) return [];

  const head = rows[0].map(c => c.toLowerCase());
  const hasHeader = head.some(c => c.includes('cognome') || c.includes('voto'));
  const idx = name => head.findIndex(c => c.includes(name));
  let get, start;
  if (hasHeader) {
    const iCogn = idx('cognome');
    const iNome = head.findIndex(c => c.includes('nome') && !c.includes('cognome'));
    const iClasse = idx('classe');
    const iAnno = idx('anno');
    const iMateria = idx('materia');
    const iGiorno = head.findIndex(c => c.includes('giorno') || c.includes('data'));
    const iVoto = idx('voto');
    const iTipo = idx('tipo');
    const iArg = head.findIndex(c => c.includes('argoment'));
    const iComm = head.findIndex(c => c.includes('comment'));
    get = r => ({
      cognome: iCogn >= 0 ? r[iCogn] : '', nome: iNome >= 0 ? r[iNome] : '',
      classe: iClasse >= 0 ? r[iClasse] : '', anno: iAnno >= 0 ? r[iAnno] : '',
      materia: iMateria >= 0 ? r[iMateria] : '', giorno: iGiorno >= 0 ? r[iGiorno] : '',
      voto: iVoto >= 0 ? r[iVoto] : '', tipo: iTipo >= 0 ? r[iTipo] : '',
      argomento: iArg >= 0 ? r[iArg] : '', commento: iComm >= 0 ? r[iComm] : '',
    });
    start = 1;
  } else {
    get = r => ({
      cognome: r[0], nome: r[1], classe: r[2], anno: r[3], materia: r[4],
      giorno: r[5], voto: r[6], tipo: r[7], argomento: r[8], commento: r[9],
    });
    start = 0;
  }

  return rows.slice(start).map(get).filter(r => r.cognome).map(r => ({
    cognome: r.cognome || '', nome: r.nome || '',
    classe: r.classe || '', anno: normAnno(r.anno),
    materia: r.materia || '', data: normDataVoto(r.giorno),
    voto: parseVotoArgo(r.voto), tipo: normTipoVoto(r.tipo),
    desc: r.argomento || '', commento: r.commento || '',
  }));
}

document.getElementById('voti-csv-template').addEventListener('click', () => {
  const anno = DB.currentAnno();
  const righe = [
    'Cognome;Nome;Classe;Anno;Materia;Giorno;Voto;Tipo;Argomento;Commento',
    `Rossi;Mario;3A;${anno};Matematica;15/10/2025;7;scritto;Equazioni;`,
    `Bianchi;Lucia;3A;${anno};Matematica;15/10/2025;8-;scritto;Equazioni;`,
    `Verdi;Marco;3A;${anno};Matematica;20/11/2025;8½;orale;Interrogazione;Buona esposizione`,
  ].join('\r\n');
  downloadBlob('﻿' + righe, 'modello-voti.csv', 'text/csv;charset=utf-8');
});

document.getElementById('voti-csv-choose').addEventListener('click', () => document.getElementById('voti-csv-file').click());
document.getElementById('voti-csv-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const rows = parseVotiCSV(text);
    openVotiPreview(rows, `CSV — ${file.name}`);
  } catch (err) {
    uiAlert('File non valido: ' + err.message);
  }
});

// ── PDF Argo ("Elenco Valutazioni per Classe") ─────────────────────────
// Ricostruisce le celle della tabella dalla posizione X di ogni frammento
// di testo rispetto alle colonne dell'intestazione (Alunno/Giorno/Voto/
// Tipo/Commento/Argomenti): un semplice testo "a righe" non basta perché
// Commento e Argomenti sono due colonne separate che vanno a capo in modo
// indipendente, e concatenarle in ordine di lettura le mescolerebbe.
async function parseArgoPDF(file) {
  if (!window.pdfjsLib) throw new Error('Libreria PDF non caricata (ricarica la pagina).');
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;

  let sheetClasse = '', sheetIstituto = '', sheetAnno = '', sheetMateria = '';
  const rows = [];
  let curRecord = null;
  let lastSeenName = ''; // persiste tra pagine: gli alunni proseguono da una pagina all'altra

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const items = content.items
      .map(it => ({ str: it.str, x: it.transform[4], y: Math.round(it.transform[5]) }))
      .filter(it => it.str.trim() !== '');
    if (!items.length) continue;

    // Raggruppa in righe per Y (tolleranza per piccoli disallineamenti di font)
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    for (const it of items) {
      let line = lines.find(l => Math.abs(l.y - it.y) <= 3);
      if (!line) { line = { y: it.y, items: [] }; lines.push(line); }
      line.items.push(it);
    }
    lines.forEach(l => l.items.sort((a, b) => a.x - b.x));

    // Metadati foglio (una volta sola: restano costanti su tutte le pagine).
    // "Classe:" contiene sia il codice classe che il nome della scuola (es.
    // "3A LICEO SCIENTIFICO N. ROSA (LI02)"): il primo token è la classe, il
    // resto è l'istituto (l'indirizzo ministeriale va scelto a parte).
    if (!sheetClasse) {
      for (const l of lines) {
        const t = l.items.map(i => i.str).join(' ');
        const mC = t.match(/Classe:\s*(.+?)\s+Anno:\s*(\S+)/);
        if (mC) {
          const full = mC[1].trim();
          const mSplit = full.match(/^(\S+)\s+(.+)$/);
          sheetClasse = mSplit ? mSplit[1] : full;
          sheetIstituto = mSplit ? mSplit[2] : '';
          sheetAnno = mC[2].trim();
        }
        const mM = t.match(/Materia:\s*(.+)$/);
        if (mM) sheetMateria = mM[1].trim();
      }
    }

    // Colonne dalla riga di intestazione della tabella. I dati non sono
    // sempre allineati esattamente sotto la label della colonna (es. "Giorno"
    // può iniziare qualche punto più a destra dei valori data effettivi):
    // il confine tra due colonne è il punto medio tra le rispettive label,
    // non la posizione della label stessa.
    const headerLine = lines.find(l => {
      const t = l.items.map(i => i.str).join(' ');
      return /Alunno/.test(t) && /Giorno/.test(t) && /Voto/.test(t);
    });
    if (!headerLine) continue; // pagina senza tabella riconoscibile (es. copertina)

    const colOrder = ['Alunno', 'Giorno', 'Voto', 'Tipo', 'Commento', 'Argomenti'];
    const colX = {};
    headerLine.items.forEach(it => { const k = it.str.trim(); if (colOrder.includes(k)) colX[k] = it.x; });
    const present = colOrder.filter(c => colX[c] != null);
    const bounds = present.map((name, i) => ({
      name,
      x0: i === 0 ? -Infinity : (colX[present[i - 1]] + colX[name]) / 2,
      x1: i === present.length - 1 ? Infinity : (colX[name] + colX[present[i + 1]]) / 2,
    }));
    function bucket(x) {
      for (const b of bounds) if (x >= b.x0 && x < b.x1) return b.name;
      return present[present.length - 1] || 'Alunno';
    }

    for (const line of lines) {
      const t = line.items.map(i => i.str).join(' ').trim();
      if (!t) continue;
      if (/^Elenco Valutazioni|^Classe:|^Docente:|^Alunno\s+Giorno\s+Voto/.test(t)) continue;

      const cells = { Alunno: '', Giorno: '', Voto: '', Tipo: '', Commento: '', Argomenti: '' };
      line.items.forEach(it => {
        const col = bucket(it.x);
        cells[col] += (cells[col] ? ' ' : '') + it.str;
      });

      // Le righe "Media ..." vanno ignorate (le ricalcola l'app), ma senza
      // perdere eventuale testo di Commento/Argomenti sulla stessa riga: la
      // cella Alunno di quella riga viene solo svuotata, non l'intera riga.
      if (/^Media\s/i.test(cells.Alunno.trim())) cells.Alunno = '';
      if (cells.Alunno.trim()) lastSeenName = cells.Alunno.trim();

      const isDataRow = /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(cells.Giorno.trim());
      if (isDataRow) {
        curRecord = {
          studente: lastSeenName,
          giorno: cells.Giorno.trim(), voto: cells.Voto.trim(), tipo: cells.Tipo.trim(),
          commento: cells.Commento.trim(), argomenti: cells.Argomenti.trim(),
        };
        rows.push(curRecord);
      } else if (curRecord && curRecord.giorno && !cells.Alunno.trim()) {
        // riga di continuazione (testo andato a capo nella stessa cella)
        if (cells.Commento) curRecord.commento += (curRecord.commento ? ' ' : '') + cells.Commento.trim();
        if (cells.Argomenti) curRecord.argomenti += (curRecord.argomenti ? ' ' : '') + cells.Argomenti.trim();
      }
    }
  }

  const cap = w => w.charAt(0) + w.slice(1).toLowerCase();
  const materiaCap = sheetMateria ? sheetMateria.split(' ').map(cap).join(' ') : '';
  const grades = rows.filter(r => r.studente && r.giorno).map(r => {
    const words = r.studente.trim().split(/\s+/);
    const nomeW = words.pop();
    return {
      cognome: words.map(cap).join(' '), nome: cap(nomeW),
      classe: sheetClasse, istituto: sheetIstituto, anno: normAnno(sheetAnno),
      materia: materiaCap, data: normDataVoto(r.giorno),
      voto: parseVotoArgo(r.voto), tipo: normTipoVoto(r.tipo),
      desc: r.argomenti || '', commento: r.commento || '',
    };
  });
  return grades;
}

document.getElementById('voti-pdf-choose').addEventListener('click', () => document.getElementById('voti-pdf-file').click());
document.getElementById('voti-pdf-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  try {
    const rows = await parseArgoPDF(file);
    if (!rows.length) { uiAlert('Nessun voto riconosciuto nel PDF. Verifica che sia l\'export "Elenco Valutazioni per Classe" di Argo.'); return; }
    openVotiPreview(rows, `PDF — ${file.name}`);
  } catch (err) {
    uiAlert('Impossibile leggere il PDF: ' + err.message);
  }
});

// ── Anteprima comune (CSV e PDF) prima di scrivere su Firestore ───────
function openVotiPreview(rows, fonte) {
  const valid = rows.filter(r => r.cognome && r.materia && r.anno && Number.isFinite(r.voto));
  const invalid = rows.length - valid.length;
  if (!valid.length) { uiAlert('Nessun voto valido trovato (controlla Cognome, Materia, Anno e Voto).'); return; }

  const seen = new Map();
  valid.forEach(r => {
    const key = normName(r.cognome) + '|' + normName(r.nome);
    if (seen.has(key)) return;
    const exists = state.students.some(x => normName(x.cognome) + '|' + normName(x.nome) === key);
    seen.set(key, exists);
  });
  const nEsistenti = [...seen.values()].filter(Boolean).length;
  const nNuovi = seen.size - nEsistenti;
  const classi = [...new Set(valid.map(r => r.classe).filter(Boolean))];
  const materie = [...new Set(valid.map(r => r.materia))];
  const anni = [...new Set(valid.map(r => r.anno))];

  const sample = valid.slice(0, 12);
  document.getElementById('voti-preview-body').innerHTML = `
    <div class="stat-grid" style="margin-bottom:14px">
      <div class="stat-card"><div class="stat-label">Fonte</div><div class="stat-value" style="font-size:14px">${escHtml(fonte)}</div></div>
      <div class="stat-card"><div class="stat-label">Voti trovati</div><div class="stat-value">${valid.length}</div>${invalid ? `<div class="stat-sub">${invalid} righe scartate (dati mancanti)</div>` : ''}</div>
      <div class="stat-card"><div class="stat-label">Alunni</div><div class="stat-value">${seen.size}</div><div class="stat-sub">${nEsistenti} esistenti, ${nNuovi} nuovi</div></div>
      <div class="stat-card"><div class="stat-label">Classe / Anno / Materia</div><div class="stat-value" style="font-size:13px">${escHtml(classi.join(', ') || '—')}</div><div class="stat-sub">${escHtml(anni.join(', '))} · ${escHtml(materie.join(', '))}</div></div>
    </div>
    <div class="table-wrap">
      <table class="voti-table">
        <thead><tr><th>Alunno</th><th>Classe</th><th>Materia</th><th>Data</th><th>Voto</th><th>Tipo</th></tr></thead>
        <tbody>
          ${sample.map(r => `
          <tr>
            <td>${escHtml(r.cognome)} ${escHtml(r.nome)}</td>
            <td>${escHtml(r.classe || '—')}</td>
            <td>${escHtml(r.materia)}</td>
            <td class="vt-mono">${escHtml(fmtData(r.data))}</td>
            <td class=""><span class="voto ${gradeClass(r.voto)}">${fmt(r.voto)}</span></td>
            <td>${escHtml(r.tipo)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    ${valid.length > sample.length ? `<p class="stat-sub" style="margin-top:8px">… e altri ${valid.length - sample.length} voti.</p>` : ''}`;

  votiPendingRows = valid;
  closeVotiImport();
  votiPreviewOverlay.classList.remove('hidden');
}

document.getElementById('voti-preview-confirm').addEventListener('click', async () => {
  if (!votiPendingRows) return;
  const rows = votiPendingRows;
  const btn = document.getElementById('voti-preview-confirm');
  btn.disabled = true;
  try {
    const newlyCreated = [];
    const touched = new Map();
    rows.forEach(r => {
      const s = findOrCreateStudent(r.cognome, r.nome, r.anno, r.classe, newlyCreated);
      DB.addGrade(s, r.anno, r.materia, { voto: r.voto, tipo: r.tipo, data: r.data, desc: r.desc, commento: r.commento });
      touched.set(s.id, s);
    });
    const changed = [...touched.values()];
    await DB.putMany(changed);
    newlyCreated.forEach(s => { if (!state.students.includes(s)) state.students.push(s); });

    // Se il PDF Argo riportava un istituto, lo salva per la classe
    // (solo se non già impostato, per non sovrascrivere una scelta manuale)
    const istitutiRilevati = new Map();
    rows.forEach(r => {
      if (r.istituto && r.classe && r.anno) istitutiRilevati.set(r.anno + '|' + r.classe, r.istituto);
    });
    for (const [key, istituto] of istitutiRilevati) {
      const [anno, classe] = key.split('|');
      const meta = DB.getClasseMeta(anno, classe);
      if (!meta.istituto) await DB.setClasseMeta(anno, classe, { istituto, indirizzo: meta.indirizzo, materie: meta.materie });
    }

    closeVotiPreview();
    renderAll();
    uiAlert(`Importati ${rows.length} voti su ${changed.length} alunni (${newlyCreated.length} nuovi).`);
  } catch (err) {
    uiAlert('Errore durante l\'import: ' + err.message);
  } finally {
    btn.disabled = false;
  }
});

// ── Azioni di gruppo: "Modifica" nella barra floating ────────────────
// Le tabelle non hanno pulsanti modifica/elimina in riga: si seleziona la
// riga e si agisce dalla barra in basso. "Modifica" compare solo con
// esattamente un elemento selezionato (l'eliminazione resta anche multipla).
function syncBulkEdit(bar, n) {
  bar.querySelector('.bulk-edit-btn')?.classList.toggle('hidden', n !== 1);
}
function onBulkEdit(key, selected, open) {
  document.getElementById(`btn-${key}-modifica-bulk`).addEventListener('click', () => {
    const [only] = [...selected()];
    if (only !== undefined) open(only);
  });
}
// Chiave "anno|id" → [anno, id] (l'anno contiene "/", mai "|")
const annoIdOf = k => { const i = k.lastIndexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; };
onBulkEdit('voti', () => state.votiSelected, k => {
  const [sid, anno, ...rest] = k.split('|'); // "sid|anno|materia|gid"
  const gradeId = rest.pop();
  openForm('grade', { editing: { sid, anno, materia: rest.join('|'), gradeId } });
});
onBulkEdit('rubriche', () => state.rubricheSelected, id => openRubricaModal(DB.getRubriche().find(r => r.id === id)));
onBulkEdit('bes', () => state.besSelected, id => openBesModal(state.students.find(s => s.id === id)));
onBulkEdit('lezioni', () => state.lezioniSelected, k => openLezione(...annoIdOf(k)));
onBulkEdit('compiti', () => state.compitiSelected, k => openLezione(...annoIdOf(k)));
onBulkEdit('todo', () => state.todoSelected, id => openTodoModal(DB.getTodos().find(t => t.id === id)));
onBulkEdit('eventi', () => state.eventiSelected, k => {
  const { tipo, anno, id } = eventoKeyParts(k);
  openCalEvent({ tipo, anno, id });
});
onBulkEdit('materiale', () => state.materialeSelected, id => {
  const rec = materialeAll().find(r => r.id === id);
  if (rec) openMaterialeModal(rec);
});

// ── Export / Import backup ──────────────────────────────────────────
document.getElementById('btn-export').addEventListener('click', async () => {
  const json = await DB.exportJSON();
  downloadBlob(json, `scuola-backup-${todayISO()}.json`, 'application/json');
});

document.getElementById('btn-import').addEventListener('click', () => document.getElementById('import-file').click());
document.getElementById('import-file').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  const text = await file.text();
  // Prima era un await uiConfirm() dove "Annulla" voleva dire "unisci": non c'era modo
  // di tirarsi indietro. Ora tre uscite esplicite, e Annulla annulla davvero.
  const mode = await uiChoice({
    title: 'Come vuoi importare il backup?',
    message: `${file.name}\n\nUnisci aggiunge solo ciò che manca, senza cancellare né sovrascrivere nulla. Sostituisci cancella i dati attuali e mette al loro posto quelli del backup.`,
    choices: [
      { label: 'Sostituisci tutto', value: 'replace', danger: true },
      { label: 'Unisci', value: 'merge', primary: true },
    ],
  });
  if (!mode) { e.target.value = ''; return; }
  const replace = mode === 'replace';
  try {
    const { nuovi, aggiornati } = await DB.importJSON(text, { replace });
    state.students = await DB.all();
    renderAll();
    uiAlert(replace
      ? `Ripristinati ${nuovi} alunni.`
      : `Aggiunti ${nuovi} alunni nuovi, integrati ${aggiornati} alunni esistenti (voti/iscrizioni mancanti).`);
  } catch (err) {
    uiAlert('File non valido: ' + err.message);
  }
  e.target.value = '';
});

// ── Conflitto con un altro dispositivo (vedi _writePack in db.js) ──────
// La scrittura è stata rifiutata per non sovrascrivere modifiche fatte
// altrove: si ricarica tutto da Firestore. Il messaggio d'errore lo mostra
// già chi stava salvando; qui un avviso in più per i salvataggi "silenziosi".
let conflictReloading = false;
window.addEventListener('sm-conflict', async () => {
  if (conflictReloading) return;
  conflictReloading = true;
  try {
    state.students = await DB.reload();
    renderAll();
    uiAlert('', { title: 'Dati ricaricati', message: 'Li avevi modificati da un altro dispositivo: ora vedi la versione più recente.' });
  } catch (err) {
    uiAlert('Impossibile ricaricare i dati: ' + err.message);
  } finally { conflictReloading = false; }
});

// ── Auth + avvio ────────────────────────────────────────────────────
document.getElementById('btn-logout').addEventListener('click', async () => {
  await firebase.auth().signOut();
  window.location.replace('login.html');
});

// ── Stato Google Calendar in header: l'access token OAuth (scope
//    calendar.events, ottenuto tramite Google Identity Services — vedi
//    gcal.js, non più Firebase Auth) dura circa un'ora — quando manca o è
//    scaduto il pulsante permette di riconnettersi. Lo stato mostrato
//    riflette una verifica reale (GCal.verify, una chiamata di prova
//    all'API), non solo "il token è presente": così l'icona non dice
//    "connesso" mentre la sync fallisce in silenzio a ogni salvataggio.
function updateGCalStatus(connected) {
  document.querySelector('#gcal-status .sb-act-t').textContent = `Google Calendar: ${connected ? 'collegato' : 'non collegato'}`;
}
GCal.onStatusChange(updateGCalStatus);
// Il corpo delle risposte di errore di Google è JSON ({error:{message,...}});
// mostrarlo per esteso evita di dover aprire la console per capire la causa
// esatta di un 403/altro errore (API non abilitata vs scope insufficiente
// vs altro sono tutti "forbidden" qui, ma il messaggio le distingue).
function gcalDetailMessage(check) {
  if (!check.detail) return '';
  try { return JSON.parse(check.detail)?.error?.message || check.detail; } catch { return check.detail; }
}
function gcalErrorMessage(check) {
  if (check.reason === 'forbidden') {
    const detail = gcalDetailMessage(check);
    return 'Permesso ottenuto, ma Google ha rifiutato la richiesta verso Calendar (403).\n\n'
      + (detail ? `Messaggio di Google: "${detail}"\n\n` : '')
      + 'Causa più probabile: la "Google Calendar API" non è abilitata nel progetto Google Cloud collegato a questo account Firebase — vai su console.cloud.google.com, sezione "API e servizi" → "Libreria", cerca "Google Calendar API" e abilitala per il progetto, poi riprova a collegare.';
  }
  if (check.reason === 'no-token' || check.reason === 'gis-not-loaded') {
    return check.reason === 'gis-not-loaded'
      ? 'La libreria di Google (accounts.google.com/gsi/client) non è ancora pronta. Attendi qualche secondo e riprova.'
      : 'Google non ha restituito alcun permesso di accesso a Calendar.\n\nCausa più probabile: il Client ID OAuth configurato in gcal.js non è corretto, oppure il dominio di questo sito non è tra le "Authorized JavaScript origins" del client OAuth — controlla su console.cloud.google.com → API e servizi → Credenziali.';
  }
  if (check.reason === 'unauthorized') return 'Il permesso è scaduto o non valido. Riprova a collegare.';
  if (check.reason === 'network') return 'Google Calendar non è raggiungibile in questo momento (rete). Riprova più tardi.';
  if (check.reason === 'popup_closed' || check.reason === 'popup_closed_by_user') return null; // annullato dall'utente: nessun avviso
  return `Google Calendar non risponde correttamente (${check.reason}). Riprova più tardi.`;
}
document.getElementById('gcal-status').addEventListener('click', async () => {
  const result = await GCal.requestAccessToken();
  if (!result.ok) {
    const msg = gcalErrorMessage(result);
    if (msg) uiAlert(msg);
    return;
  }
  const check = await GCal.verify();
  if (check.ok) {
    uiAlert('Google Calendar collegato: colloqui e appuntamenti verranno sincronizzati automaticamente.');
  } else {
    // Il token resta valido su un rifiuto "forbidden" (es. API non ancora
    // abilitata lato Google Cloud): può iniziare a funzionare senza un
    // nuovo consenso, appena risolto lato Google — non lo scarta qui.
    if (check.reason !== 'forbidden') GCal.setToken('');
    updateGCalStatus(false);
    const msg = gcalErrorMessage(check);
    if (msg) uiAlert(msg);
  }
});

smAuthReady.then(user => {
  if (!smIsAllowed(user)) { window.location.replace('login.html'); return; }
  const av = document.getElementById('user-avatar');
  if (user.photoURL) { av.src = user.photoURL; av.classList.remove('hidden'); }
  av.title = user.email;
  updateGCalStatus(GCal.hasToken());
  // Il token può essere sopravvissuto in sessionStorage da prima ma essere nel
  // frattempo scaduto/revocato: verifica in background e corregge l'icona se
  // non funziona davvero, invece di lasciarla "connesso" a torto.
  if (GCal.hasToken()) GCal.verify().then(check => { if (!check.ok && check.reason !== 'network') updateGCalStatus(false); });
  load().catch(err => uiAlert('Errore caricamento dati: ' + err.message));
});

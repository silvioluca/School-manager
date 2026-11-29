// ── Store su Firestore (anagrafica + pacchetti per anno) ────────────
// La classe di un alunno CAMBIA con l'anno scolastico: la verità sta
// dentro l'anno, non sull'alunno. Struttura su Firestore:
//
//   users/{uid}/packs/anagrafica     → { json: [ {id, nome, cognome, profilo, profiloTipo, note, createdAt, updatedAt}, … ] }
//   users/{uid}/packs/a-2024_25      → { json: { [idAlunno]: { classe: "3A", materie: {...} } } }
//   users/{uid}/packs/a-2025_26      → { json: { [idAlunno]: { classe: "4A", materie: {...} } } }
//   users/{uid}/packs/classi-meta    → { json: { "2025/26|3A": { istituto: "Liceo Scientifico N. Rosa (LI02)",
//                                        indirizzo: "Liceo Scientifico opzione Scienze Applicate",
//                                        materie: ["Matematica","Fisica"] }, … } }
//                                        istituto (scuola) + indirizzo ministeriale + materie
//                                        insegnate dall'utente in quella classe/anno (info di
//                                        classe, non di alunno)
//   users/{uid}/packs/orario         → { json: { "2025/26": {
//                                          slots: [ {id, giorno, ora, materia, classe,
//                                            dataInizio, dataFine}, … ] (dataInizio/dataFine
//                                            opzionali: una stessa cella giorno/ora può avere
//                                            più fasce con periodi diversi, es. orario che
//                                            cambia a gennaio; vuote = valida tutto l'anno),
//                                          periodi: { "1": {inizio: "08:00", fine: "09:00"}, … },
//                                          sabato: false
//                                        }, … } }
//                                        orario settimanale del docente, ricorrente per anno scolastico
//                                        (giorno: 1=Lun..6=Sab, ora: numero dell'ora di lezione).
//                                        periodi è per "ora" (vale per tutti i giorni), non per slot.
//                                        sabato: false nasconde la colonna del sabato (default true).
//   users/{uid}/packs/lez-2025_26    → { json: [ {id, data, ora, classe, materia, argomento, note,
//                                        compiti, scadenza}, … ] }
//                                        registro delle lezioni svolte (una data specifica, non ricorrente).
//                                        compiti/scadenza (testo + data di consegna) alimentano la
//                                        sezione Compiti, che li aggrega e ordina per scadenza.
//   users/{uid}/packs/rubriche       → { json: [ {id, nome, indicatori: [
//                                          {id, nome, min, max, step, livelli: [
//                                            {id, numero, label, descrizione}, … ]}, … ]}, … ] }
//                                        libreria di griglie di valutazione: ogni indicatore ha un
//                                        punteggio minimo/massimo/step propri (alcuni indicatori non
//                                        possono scendere a 0: min riflette quel vincolo) e una serie
//                                        di livelli con descrittore testuale, a scopo di riferimento.
//   users/{uid}/packs/coll-2025_26   → { json: [ {id, data, ora, studenteId, partecipanti, note,
//                                        meetLink, gcalEventId}, … ] }
//                                        colloqui/ricevimento genitori (per anno scolastico): un incontro
//                                        specifico su un alunno. L'orario ricorrente di ricevimento
//                                        (giorno/ora fisso) vive invece dentro l'orario del docente
//                                        (slot con materia "Colloqui", classe vuota).
//   users/{uid}/packs/appt-2025_26   → { json: [ {id, tipo, data, ora, oraFine, modalita, classe,
//                                        oggetto, luogo, note, meetLink, gcalEventId}, … ] }
//                                        appuntamenti istituzionali (per anno scolastico): collegi
//                                        docenti, consigli di classe, incontri anche pomeridiani/online.
//                                        tipo: 'collegio' | 'consiglio' | 'incontro'; modalita: 'presenza'
//                                        | 'online' (vedi TIPI_APPUNTAMENTO in app.js).
//                                        meetLink/gcalEventId (su entrambi coll-/appt-): link Meet
//                                        inserito a mano e id dell'evento gemello creato su Google
//                                        Calendar dalla sincronizzazione automatica (vedi gcal.js) —
//                                        '' finché non sincronizzato o senza link.
//   users/{uid}/packs/todos          → { json: [ {id, titolo, descrizione, stato, scadenza}, … ] }
//                                        to-do del docente, elenco globale (non legato all'anno
//                                        scolastico): stato è 'da_fare' | 'in_corso' | 'fatto'
//                                        (vedi TODO_STATI in app.js).
//
// Un caricamento costa 1 lettura (anagrafica) + 1 per anno scolastico.
// Ogni salvataggio riscrive SOLO i pacchetti effettivamente cambiati
// (diff sui json caricati): aggiungere un voto = 1 scrittura sul
// pacchetto dell'anno; modificare l'anagrafica = 1 scrittura.
// Cache in sessionStorage: 0 letture ai reload nella stessa sessione.
//
// In memoria l'app lavora sul documento ricomposto:
// {
//   id, nome, cognome,
//   profilo: "ND" | "PDP" | "PEI",      // profilo inclusione
//   profiloTipo: [],                    // codici tipologia, anche più di uno (PDP: F81.0 ecc. — PEI: VIS/UDI/... vedi PROFILO_TIPI in app.js)
//   note: "",
//   anni: {
//     "2023/24": { classe: "3A", materie: { "Matematica": [ {id, voto, data, tipo, desc, commento, griglia}, … ] } },
//       griglia (facoltativa, da "Verifiche"): [ {a,b,c}, … ] un elemento per esercizio
//     "2024/25": { classe: "4A", materie: { … } }
//   },
//   createdAt, updatedAt
// }
//
// NB: un pacchetto non può superare 1 MB (limite doc Firestore): un anno
// con ~100 alunni e voti di una materia resta nell'ordine dei 100 KB.

const DB = (() => {
  const APP = 'school-manager';
  const CACHE_KEY = 'sm-cache-v5';

  let _cache = null;    // array alunni ricomposti (stesso riferimento usato dall'app)
  let _loaded = {};     // id → { anag: jsonStr, anni: { anno: jsonStr } } — stato salvato, per il diff
  let _classiMeta = {}; // "anno|classe" → { istituto, indirizzo, materie: [...] } — info di classe, non di alunno
  // "anno|classe" → { columns: [{id,tipo,nome}], values: { [studentId]: { [colId]: valore } } }
  // Tabella di coordinamento: colonne definite dall'utente (checkbox/data/
  // testo/numero), una riga per alunno della classe (il roster non si
  // duplica qui, si legge sempre da s.anni[anno].classe).
  let _coordinamento = {};
  // "anno|classe" → { progetti, educazioneCivica, clil } (testo libero) —
  // vedi sezione Progettazione
  let _progettazione = {};
  let _orario = {};     // anno → [ {id, giorno, ora, materia, classe}, … ] — orario settimanale del docente
  let _lezioni = {};    // anno → [ {id, data, ora, classe, materia, argomento, note}, … ] — registro lezioni
  let _rubriche = [];   // [ {id, nome, indicatori: [...]}, … ] — libreria griglie di valutazione
  let _colloqui = {};   // anno → [ {id, data, ora, studenteId, partecipanti, note}, … ] — colloqui genitori
  let _appuntamenti = {}; // anno → [ {id, tipo, data, ora, oraFine, modalita, classe, oggetto, note}, … ] — collegi/consigli/incontri
  let _uscite = {};      // anno → [ {id, titolo, data, oraInizio, oraFine, classe}, … ] — uscite didattiche
  let _todos = [];      // [ {id, titolo, descrizione, stato, scadenza}, … ] — to-do, globale (non per anno)
  let _vacanze = [];    // [ {id, da, a, descrizione}, … ] — chiusure della scuola (date ISO, estremi inclusi), globale
  // Materiale: la libreria base (MATERIALE_LIST, in materiale-data.js) è
  // statica, importata una tantum dall'indice del Drive. Le modifiche
  // dell'utente vivono qui come overlay, per non dover riscrivere il file
  // statico ad ogni aggiunta/modifica/eliminazione:
  // - added: elementi nuovi, creati interamente dall'utente
  // - edited: { [id elemento statico]: {titolo, categoria, materia, argomento, link} } sovrascritture parziali
  // - deleted: id di elementi statici nascosti (eliminazione "soft", il seed originale resta intatto)
  let _materialeUser = { added: [], edited: {}, deleted: [] };

  function _db() { return firebase.firestore(); }

  function _base() {
    const u = firebase.auth().currentUser;
    if (!u) throw new Error('Utente non autenticato');
    return 'users/' + u.uid;
  }

  function packs() { return _db().collection(_base() + '/packs'); }

  // ── Controllo conflitti fra dispositivi ───────────────────────────
  // Ogni pacchetto ha un numero di versione `v`, incrementato a ogni
  // scrittura. Si scrive solo se su Firestore c'è ancora la versione letta
  // (transazione): se nel frattempo un altro dispositivo l'ha cambiato, la
  // scrittura viene rifiutata invece di cancellarne silenziosamente le
  // modifiche, e l'app ricarica i dati aggiornati (evento "sm-conflict").
  let _versions = {};   // docId → versione nota (letta o scritta per ultima)
  let _writeQueue = Promise.resolve(); // scritture in fila: mai due insieme sullo stesso pacchetto
  function _enqueue(fn) {
    const p = _writeQueue.then(fn);
    _writeQueue = p.catch(() => {});
    return p;
  }
  function _conflict(id) {
    const err = new Error('i dati sono stati modificati nel frattempo da un altro dispositivo. Ho ricaricato la versione aggiornata: ripeti l\'ultima modifica.');
    err.code = 'sm-conflict';
    err.pack = id;
    window.dispatchEvent(new CustomEvent('sm-conflict', { detail: { pack: id } }));
    return err;
  }
  // Scrive (json) o elimina (json === null) un pacchetto; force salta il
  // controllo (ripristino da backup "sostituisci")
  function _writePack(id, json, { force = false } = {}) {
    return _enqueue(() => _db().runTransaction(async t => {
      const ref = packs().doc(id);
      const snap = await t.get(ref);
      const cur = snap.exists ? (snap.data().v || 0) : 0;
      if (!force && cur !== (_versions[id] || 0)) throw _conflict(id);
      if (json === null) { if (snap.exists) t.delete(ref); return 0; }
      t.set(ref, { json, v: cur + 1 });
      return cur + 1;
    }).then(v => { _versions[id] = v; }));
  }
  function _putPack(id, json, opts) { return _writePack(id, json, opts); }
  function _dropPack(id, opts) { return _writePack(id, null, opts); }

  function annoDocId(anno) { return 'a-' + String(anno).replace(/\//g, '_'); }
  function annoFromDocId(id) { return id.slice(2).replace(/_/g, '/'); }
  function lezDocId(anno) { return 'lez-' + String(anno).replace(/\//g, '_'); }
  function lezAnnoFromDocId(id) { return id.slice(4).replace(/_/g, '/'); }
  function colDocId(anno) { return 'coll-' + String(anno).replace(/\//g, '_'); }
  function colAnnoFromDocId(id) { return id.slice(5).replace(/_/g, '/'); }
  function apptDocId(anno) { return 'appt-' + String(anno).replace(/\//g, '_'); }
  function apptAnnoFromDocId(id) { return id.slice(5).replace(/_/g, '/'); }
  function uscDocId(anno) { return 'usc-' + String(anno).replace(/\//g, '_'); }
  function uscAnnoFromDocId(id) { return id.slice(4).replace(/_/g, '/'); }

  // Anno scolastico corrente: settembre–agosto (es. a luglio 2026 → "2025/26")
  function currentAnno() {
    const d = new Date();
    const y = d.getMonth() + 1 >= 9 ? d.getFullYear() : d.getFullYear() - 1;
    return `${y}/${String((y + 1) % 100).padStart(2, '0')}`;
  }

  // Data odierna in ora locale (mai .toISOString(): in Italia sposterebbe
  // indietro di un giorno vicino alla mezzanotte, perché converte in UTC)
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function uid() {
    return (crypto.randomUUID && crypto.randomUUID()) ||
      'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  }

  function _stamp(doc) {
    doc.updatedAt = new Date().toISOString();
    if (!doc.createdAt) doc.createdAt = doc.updatedAt;
    return doc;
  }

  // Parte anagrafica del documento (tutto tranne `anni`)
  function anagOf(s) {
    const { anni, ...rest } = s;
    return rest;
  }

  // Classe più recente dell'alunno (ultimo anno presente)
  function classeCorrente(s) {
    const ys = Object.keys(s.anni || {}).sort();
    return ys.length ? (s.anni[ys[ys.length - 1]].classe || '') : '';
  }

  // ── Cache sessione ────────────────────────────────────────────────
  function _cacheLoad() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return false;
      const p = JSON.parse(raw);
      _cache = p.students || [];
      _loaded = p.loaded || {};
      _classiMeta = p.classiMeta || {};
      _coordinamento = p.coordinamento || {};
      _progettazione = p.progettazione || {};
      _orario = p.orario || {};
      _lezioni = p.lezioni || {};
      _rubriche = p.rubriche || [];
      _colloqui = p.colloqui || {};
      _appuntamenti = p.appuntamenti || {};
      _uscite = p.uscite || {};
      _todos = p.todos || [];
      _vacanze = p.vacanze || [];
      _materialeUser = p.materialeUser || { added: [], edited: {}, deleted: [] };
      _versions = p.versions || {};
      return true;
    } catch { return false; }
  }
  function _cacheSave() {
    try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ students: _cache, loaded: _loaded, classiMeta: _classiMeta, coordinamento: _coordinamento, progettazione: _progettazione, orario: _orario, lezioni: _lezioni, rubriche: _rubriche, colloqui: _colloqui, appuntamenti: _appuntamenti, uscite: _uscite, todos: _todos, vacanze: _vacanze, materialeUser: _materialeUser, versions: _versions })); } catch {}
  }
  function _cacheDrop() {
    try { sessionStorage.removeItem(CACHE_KEY); } catch {}
  }

  // ── Scrittura pacchetti (ricostruiti dallo stato in memoria) ──────
  async function _saveAnagrafica() {
    const arr = (_cache || []).map(anagOf);
    const json = JSON.stringify(arr);
    if (json.length > 900000) console.warn(`Anagrafica vicina al limite di 1 MB (${json.length} byte)`);
    await _putPack('anagrafica', json);
  }

  async function _saveAnno(anno) {
    const map = {};
    (_cache || []).forEach(s => { if (s.anni && s.anni[anno]) map[s.id] = s.anni[anno]; });
    const id = annoDocId(anno);
    if (!Object.keys(map).length) { await _dropPack(id); return; }
    const json = JSON.stringify(map);
    if (json.length > 900000) console.warn(`Pacchetto ${anno} vicino al limite di 1 MB (${json.length} byte)`);
    await _putPack(id, json);
  }

  // Registra lo stato salvato di un alunno (per i diff successivi)
  function _markLoaded(s) {
    _loaded[s.id] = {
      anag: JSON.stringify(anagOf(s)),
      anni: Object.fromEntries(Object.entries(s.anni || {}).map(([y, v]) => [y, JSON.stringify(v)])),
    };
  }

  // Pacchetti da riscrivere per allineare Firestore allo stato di `doc`
  function _dirtyOf(doc) {
    const prev = _loaded[doc.id] || { anag: null, anni: {} };
    const dirty = { anag: false, anni: new Set() };
    if (JSON.stringify(anagOf(doc)) !== prev.anag) dirty.anag = true;
    const anni = new Set([...Object.keys(doc.anni || {}), ...Object.keys(prev.anni)]);
    anni.forEach(y => {
      const now = doc.anni && doc.anni[y] ? JSON.stringify(doc.anni[y]) : null;
      if (now !== (prev.anni[y] ?? null)) dirty.anni.add(y);
    });
    return dirty;
  }

  // ── Migrazione dai vecchi schemi ──────────────────────────────────
  // v0: users/{uid}/students (1 doc per alunno) — v1: packs/c-{classe}.
  // In entrambi la classe era sull'alunno: se mancano gli anni, la
  // classe corrente diventa l'iscrizione all'anno scolastico in corso.
  async function _migrateIfNeeded(snap) {
    const hasNew = snap.docs.some(d => d.id === 'anagrafica' || d.id.startsWith('a-'));
    if (hasNew) return false;

    const legacyStudents = [];
    // v1: pacchetti per classe
    snap.docs.filter(d => d.id.startsWith('c-')).forEach(d => {
      legacyStudents.push(...JSON.parse(d.data().json));
    });
    // v0: doc singoli
    const legacySnap = await _db().collection(_base() + '/students').get();
    legacySnap.docs.forEach(d => legacyStudents.push(JSON.parse(d.data().json)));
    if (!legacyStudents.length) return false;

    legacyStudents.forEach(s => {
      s.anni = s.anni || {};
      if (s.classe && !Object.keys(s.anni).length) {
        s.anni[currentAnno()] = { classe: s.classe, materie: {} };
      }
      Object.values(s.anni).forEach(y => { y.classe = y.classe || s.classe || ''; });
      delete s.classe;
    });

    _cache = legacyStudents;
    await _saveAnagrafica();
    const anni = new Set();
    legacyStudents.forEach(s => Object.keys(s.anni).forEach(y => anni.add(y)));
    for (const y of anni) await _saveAnno(y);

    // Cancella i vecchi documenti
    const olds = [...snap.docs.filter(d => d.id.startsWith('c-')), ...legacySnap.docs];
    for (let i = 0; i < olds.length; i += 450) {
      const batch = _db().batch();
      olds.slice(i, i + 450).forEach(d => batch.delete(d.ref));
      await batch.commit();
    }
    return true;
  }

  // ── API ───────────────────────────────────────────────────────────
  async function all() {
    if (_cacheLoad()) return _cache;
    let snap = await packs().get();
    if (await _migrateIfNeeded(snap)) snap = await packs().get();

    const anagDoc = snap.docs.find(d => d.id === 'anagrafica');
    const list = anagDoc ? JSON.parse(anagDoc.data().json) : [];
    const byId = {};
    list.forEach(s => { s.anni = {}; byId[s.id] = s; });

    snap.docs.filter(d => d.id.startsWith('a-')).forEach(d => {
      const anno = annoFromDocId(d.id);
      const map = JSON.parse(d.data().json);
      Object.entries(map).forEach(([id, v]) => { if (byId[id]) byId[id].anni[anno] = v; });
    });

    const metaDoc = snap.docs.find(d => d.id === 'classi-meta');
    if (metaDoc) {
      _classiMeta = JSON.parse(metaDoc.data().json);
      // Migrazione dal vecchio schema {indirizzo, materie}: quel campo "indirizzo"
      // in realtà conteneva il nome della scuola (es. da un import PDF Argo) →
      // diventa "istituto"; il nuovo "indirizzo" (lista ministeriale) parte vuoto.
      let migrated = false;
      Object.values(_classiMeta).forEach(v => {
        if (v.istituto === undefined) { v.istituto = v.indirizzo || ''; v.indirizzo = ''; migrated = true; }
      });
      if (migrated) await _putPack('classi-meta', JSON.stringify(_classiMeta), { force: true });
    } else {
      // Migrazione dal vecchio pack 'materie' (solo array, senza istituto/indirizzo)
      const legacyMateria = snap.docs.find(d => d.id === 'materie');
      _classiMeta = {};
      if (legacyMateria) {
        const old = JSON.parse(legacyMateria.data().json);
        Object.entries(old).forEach(([key, materie]) => { _classiMeta[key] = { istituto: '', indirizzo: '', materie }; });
        await _putPack('classi-meta', JSON.stringify(_classiMeta), { force: true });
        await _dropPack('materie', { force: true });
      }
    }

    const coordDoc = snap.docs.find(d => d.id === 'coordinamento');
    _coordinamento = coordDoc ? JSON.parse(coordDoc.data().json) : {};

    const progDoc = snap.docs.find(d => d.id === 'progettazione');
    _progettazione = progDoc ? JSON.parse(progDoc.data().json) : {};

    const orarioDoc = snap.docs.find(d => d.id === 'orario');
    _orario = orarioDoc ? JSON.parse(orarioDoc.data().json) : {};

    _lezioni = {};
    snap.docs.filter(d => d.id.startsWith('lez-')).forEach(d => {
      _lezioni[lezAnnoFromDocId(d.id)] = JSON.parse(d.data().json);
    });

    const rubricheDoc = snap.docs.find(d => d.id === 'rubriche');
    _rubriche = rubricheDoc ? JSON.parse(rubricheDoc.data().json) : [];

    _colloqui = {};
    snap.docs.filter(d => d.id.startsWith('coll-')).forEach(d => {
      _colloqui[colAnnoFromDocId(d.id)] = JSON.parse(d.data().json);
    });

    _appuntamenti = {};
    snap.docs.filter(d => d.id.startsWith('appt-')).forEach(d => {
      _appuntamenti[apptAnnoFromDocId(d.id)] = JSON.parse(d.data().json);
    });

    _uscite = {};
    snap.docs.filter(d => d.id.startsWith('usc-')).forEach(d => {
      _uscite[uscAnnoFromDocId(d.id)] = JSON.parse(d.data().json);
    });

    const todosDoc = snap.docs.find(d => d.id === 'todos');
    _todos = todosDoc ? JSON.parse(todosDoc.data().json) : [];

    const vacanzeDoc = snap.docs.find(d => d.id === 'vacanze');
    _vacanze = vacanzeDoc ? JSON.parse(vacanzeDoc.data().json) : [];

    const materialeUserDoc = snap.docs.find(d => d.id === 'materiale-user');
    _materialeUser = materialeUserDoc ? JSON.parse(materialeUserDoc.data().json) : { added: [], edited: {}, deleted: [] };

    _versions = {};
    snap.docs.forEach(d => { _versions[d.id] = d.data().v || 0; });
    _cache = list;
    _loaded = {};
    list.forEach(_markLoaded);
    _cacheSave();
    return _cache;
  }

  // ── Info di classe: istituto + indirizzo ministeriale + materie ────
  function classeMetaKey(anno, classe) { return anno + '|' + classe; }
  function getClasseMeta(anno, classe) {
    return _classiMeta[classeMetaKey(anno, classe)] || { istituto: '', indirizzo: '', materie: [] };
  }
  function materieOf(anno, classe) { return getClasseMeta(anno, classe).materie; }
  function indirizzoOf(anno, classe) { return getClasseMeta(anno, classe).indirizzo; }
  function istitutoOf(anno, classe) { return getClasseMeta(anno, classe).istituto; }
  function materieMapAll() {
    const out = {};
    Object.entries(_classiMeta).forEach(([k, v]) => { out[k] = v.materie || []; });
    return out;
  }
  function allIstituti() {
    return [...new Set(Object.values(_classiMeta).map(v => v.istituto).filter(Boolean))].sort();
  }

  // Colori scelti a mano in quell'anno: { classe: '#rrggbb' }. Le classi senza
  // colore scelto non compaiono (lo assegna l'app, vedi coloreClasse).
  function coloriScelti(anno) {
    const out = {};
    Object.entries(_classiMeta).forEach(([k, v]) => {
      const i = k.indexOf('|');
      if (k.slice(0, i) === anno && v.colore) out[k.slice(i + 1)] = v.colore;
    });
    return out;
  }

  // `colore` non indicato (es. import dei voti) = resta quello già scelto;
  // stringa vuota = torna automatico
  async function setClasseMeta(anno, classe, { istituto, indirizzo, materie, colore }) {
    if (!_cache) await all();
    const key = classeMetaKey(anno, classe);
    const col = colore === undefined ? (_classiMeta[key]?.colore || '') : colore;
    const hasContent = (istituto && istituto.trim()) || (indirizzo && indirizzo.trim()) || (materie && materie.length) || col;
    if (hasContent) _classiMeta[key] = { istituto: istituto || '', indirizzo: indirizzo || '', materie: materie || [], ...(col ? { colore: col } : {}) };
    else delete _classiMeta[key];
    await _putPack('classi-meta', JSON.stringify(_classiMeta));
    _cacheDrop();
  }

  // ── Coordinamento: una o più tabelle libere per classe (nome + colonne
  // definite dall'utente, una riga per alunno) ─────────────────────────
  function getCoordinamento(anno, classe) {
    return _coordFromRaw(_coordinamento[classeMetaKey(anno, classe)]);
  }
  function _coordFromRaw(raw) {
    if (!raw) return { tables: [] };
    if (raw.tables) return raw;
    // Retrocompatibilità: il formato precedente aveva un'unica tabella
    // implicita (columns/values direttamente sull'oggetto)
    return { tables: [{ id: 'legacy', nome: 'Tabella', columns: raw.columns || [], values: raw.values || {} }] };
  }
  async function saveCoordinamento(anno, classe, data) {
    if (!_cache) await all();
    const key = classeMetaKey(anno, classe);
    const hasContent = data.tables && data.tables.length;
    if (hasContent) _coordinamento[key] = { tables: data.tables };
    else delete _coordinamento[key];
    await _putPack('coordinamento', JSON.stringify(_coordinamento));
    _cacheDrop();
  }

  // ── Progettazione: Progetti / Educazione civica / CLIL per classe,
  // vista a colonne (una classe per colonna) per un colpo d'occhio su tutte
  // insieme — testo libero, non strutturato come Coordinamento
  function getProgettazione(anno, classe) {
    return _progettazione[classeMetaKey(anno, classe)] || { progetti: '', educazioneCivica: '', clil: '' };
  }
  async function saveProgettazione(anno, classe, data) {
    if (!_cache) await all();
    const key = classeMetaKey(anno, classe);
    const progetti = data.progetti || '', educazioneCivica = data.educazioneCivica || '', clil = data.clil || '';
    if (progetti || educazioneCivica || clil) _progettazione[key] = { progetti, educazioneCivica, clil };
    else delete _progettazione[key];
    await _putPack('progettazione', JSON.stringify(_progettazione));
    _cacheDrop();
  }

  // Sposta i metadati di classe da una coppia (anno,classe) a un'altra, se la
  // destinazione non ha ancora nulla impostato (usato dalla promozione: porta
  // avanti istituto/indirizzo, lascia le materie da riconfigurare). Il colore
  // scelto segue gli alunni, se la destinazione non ne ha già uno e se in
  // quell'anno nessun'altra classe ha scelto lo stesso.
  function _carryClasseMeta(fromAnno, fromClasse, toAnno, toClasse) {
    const from = getClasseMeta(fromAnno, fromClasse);
    const toKey = classeMetaKey(toAnno, toClasse);
    const to = _classiMeta[toKey];
    const usato = Object.entries(coloriScelti(toAnno)).some(([c, col]) => c !== toClasse && col === from.colore);
    const colore = to?.colore || (from.colore && !usato ? from.colore : '');
    const giaConfigurata = to && (to.istituto || to.indirizzo || (to.materie || []).length);
    if (giaConfigurata) { // istituto, indirizzo e materie non si sovrascrivono
      if (colore) to.colore = colore;
      return;
    }
    if (from.istituto || from.indirizzo || colore) {
      _classiMeta[toKey] = { istituto: from.istituto, indirizzo: from.indirizzo, materie: [], ...(colore ? { colore } : {}) };
    }
  }

  // ── Orario/i del docente (ricorrenti, per anno scolastico) ──────────
  // Più orario possono coesistere nello stesso anno, ciascuno con un titolo
  // e una validità (dataInizio/dataFine, entrambe facoltative = vale tutto
  // l'anno) — es. "Orario provvisorio" a settembre, poi "Orario definitivo"
  // da ottobre. Scelto in UI con una select, non più un solo orario per anno.
  // { configs: [ { id, titolo, dataInizio, dataFine,
  //     slots: [ {id, giorno, ora, materia, classe}, … ],
  //     periodi: { [ora]: {inizio, fine} }, sabato: true|false }, … ] }
  // periodi è per "ora" (vale per tutti i giorni di quell'orario): la fascia
  // oraria di una riga non cambia da un giorno all'altro, si imposta una
  // volta sola. sabato: false nasconde la colonna del sabato per quell'orario.
  function _normalizeOrario(anno) { return _orarioFromRaw(_orario[anno]); }
  function _orarioFromRaw(v) {
    if (!v) return { configs: [] };
    if (Array.isArray(v)) // retrocompat: schema iniziale, un array di slot nudo
      return { configs: [{ id: 'legacy', titolo: 'Orario', dataInizio: '', dataFine: '', slots: v, periodi: {}, sabato: true }] };
    if (v.configs) return v;
    // retrocompat: schema intermedio, un solo orario senza titolo/validità
    return { configs: [{ id: 'legacy', titolo: 'Orario', dataInizio: '', dataFine: '', slots: v.slots || [], periodi: v.periodi || {}, sabato: v.sabato !== false }] };
  }
  function getOrarioConfigs(anno) { return _normalizeOrario(anno).configs; }
  function getOrarioConfig(anno, id) {
    const configs = getOrarioConfigs(anno);
    return configs.find(c => c.id === id) || null;
  }
  async function _saveOrario() {
    await _putPack('orario', JSON.stringify(_orario));
  }
  async function addOrarioConfig(anno, { titolo, dataInizio, dataFine }) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    const config = { id: uid(), titolo: titolo || 'Orario', dataInizio: dataInizio || '', dataFine: dataFine || '', slots: [], periodi: {}, sabato: true };
    cur.configs.push(config);
    _orario[anno] = cur;
    await _saveOrario();
    _cacheDrop();
    return config;
  }
  async function updateOrarioConfigMeta(anno, id, { titolo, dataInizio, dataFine }) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    const config = cur.configs.find(c => c.id === id);
    if (!config) return;
    Object.assign(config, { titolo: titolo || 'Orario', dataInizio: dataInizio || '', dataFine: dataFine || '' });
    _orario[anno] = cur;
    await _saveOrario();
    _cacheDrop();
  }
  async function removeOrarioConfig(anno, id) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    cur.configs = cur.configs.filter(c => c.id !== id);
    if (cur.configs.length) _orario[anno] = cur;
    else delete _orario[anno];
    await _saveOrario();
    _cacheDrop();
  }
  async function setOrarioConfigSlots(anno, id, slots) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    const config = cur.configs.find(c => c.id === id);
    if (!config) return;
    config.slots = slots;
    _orario[anno] = cur;
    await _saveOrario();
    _cacheDrop();
  }
  async function setOrarioConfigPeriodo(anno, id, ora, times) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    const config = cur.configs.find(c => c.id === id);
    if (!config) return;
    if (times.inizio || times.fine) config.periodi[ora] = times;
    else delete config.periodi[ora];
    _orario[anno] = cur;
    await _saveOrario();
    _cacheDrop();
  }
  async function setOrarioConfigSabato(anno, id, include) {
    if (!_cache) await all();
    const cur = _normalizeOrario(anno);
    const config = cur.configs.find(c => c.id === id);
    if (!config) return;
    config.sabato = !!include;
    _orario[anno] = cur;
    await _saveOrario();
    _cacheDrop();
  }

  // ── Registro lezioni (per anno scolastico, una data specifica ciascuna) ──
  function getLezioni(anno) { return _lezioni[anno] || []; }
  async function _saveLezioni(anno) {
    const arr = _lezioni[anno] || [];
    const id = lezDocId(anno);
    if (!arr.length) { await _dropPack(id); return; }
    const json = JSON.stringify(arr);
    if (json.length > 900000) console.warn(`Lezioni ${anno} vicino al limite di 1 MB (${json.length} byte)`);
    await _putPack(id, json);
  }
  function _newLezione(l) {
    return {
      id: uid(), data: l.data || '', ora: l.ora || '', classe: l.classe || '',
      materia: l.materia || '', argomento: l.argomento || '', note: l.note || '',
      compiti: l.compiti || '', scadenza: l.scadenza || '',
      // '' = lezione normale, 'verifica' | 'interrogazione' = alimenta l'avviso
      // proattivo in dashboard (Lezioni)
      tipo: l.tipo || '',
    };
  }
  async function addLezione(anno, lezione) {
    if (!_cache) await all();
    (_lezioni[anno] ||= []).push(_newLezione(lezione));
    await _saveLezioni(anno);
    _cacheDrop();
  }
  async function updateLezione(anno, id, attrs) {
    if (!_cache) await all();
    const arr = _lezioni[anno] || [];
    const idx = arr.findIndex(l => l.id === id);
    if (idx < 0) return;
    Object.assign(arr[idx], attrs);
    await _saveLezioni(anno);
    _cacheDrop();
  }
  async function removeLezione(anno, id) {
    if (!_cache) await all();
    _lezioni[anno] = (_lezioni[anno] || []).filter(l => l.id !== id);
    await _saveLezioni(anno);
    _cacheDrop();
  }
  // Import CSV: più lezioni (anche su anni diversi), un solo salvataggio per anno coinvolto
  async function addLezioniBulk(lezioniPerAnno) {
    if (!_cache) await all();
    const anni = new Set();
    Object.entries(lezioniPerAnno).forEach(([anno, list]) => {
      (_lezioni[anno] ||= []).push(...list.map(_newLezione));
      anni.add(anno);
    });
    for (const anno of anni) await _saveLezioni(anno);
    _cacheDrop();
  }
  // Raggruppa una lista di chiavi [anno, id] per anno (usato dalle azioni di
  // gruppo, per fare un solo salvataggio per anno invece che uno per riga)
  function _groupByAnno(keys) {
    const perAnno = {};
    keys.forEach(([anno, id]) => { (perAnno[anno] ||= new Set()).add(id); });
    return perAnno;
  }
  // Elimina più lezioni in blocco (anche su anni diversi): un solo
  // salvataggio per anno coinvolto, così l'intero gruppo selezionato viene
  // rimosso in un'unica scrittura invece di una sequenza di scritture
  // separate sullo stesso pacchetto (che si sovrascrivevano a vicenda).
  async function removeLezioniBulk(keys) {
    if (!_cache) await all();
    const perAnno = _groupByAnno(keys);
    for (const [anno, ids] of Object.entries(perAnno)) {
      _lezioni[anno] = (_lezioni[anno] || []).filter(l => !ids.has(l.id));
      await _saveLezioni(anno);
    }
    _cacheDrop();
  }
  // Stessi campi su più lezioni di un anno, un solo salvataggio (es. cella
  // d'orario cambiata → lezioni future di quella cella)
  async function updateLezioniBulk(anno, ids, attrs) {
    if (!_cache) await all();
    const set = new Set(ids);
    (_lezioni[anno] || []).forEach(l => { if (set.has(l.id)) Object.assign(l, attrs); });
    await _saveLezioni(anno);
    _cacheDrop();
  }
  // Azzera compiti/scadenza su più lezioni in blocco, un solo salvataggio per anno
  async function clearCompitiBulk(keys) {
    if (!_cache) await all();
    const perAnno = _groupByAnno(keys);
    for (const [anno, ids] of Object.entries(perAnno)) {
      (_lezioni[anno] || []).forEach(l => { if (ids.has(l.id)) { l.compiti = ''; l.scadenza = ''; } });
      await _saveLezioni(anno);
    }
    _cacheDrop();
  }

  // ── Rubriche valutative (libreria di griglie, globale) ─────────────
  function getRubriche() { return _rubriche; }
  async function saveRubriche(list) {
    if (!_cache) await all();
    _rubriche = list;
    await _putPack('rubriche', JSON.stringify(_rubriche));
    _cacheDrop();
  }

  // ── To-do (elenco globale, non legato all'anno scolastico) ─────────
  // ── Vacanze: periodi di chiusura della scuola (elenco globale) ─────
  function getVacanze() { return _vacanze; }
  async function saveVacanze(list) {
    if (!_cache) await all();
    _vacanze = list;
    await _putPack('vacanze', JSON.stringify(_vacanze));
    _cacheDrop();
  }

  function getTodos() { return _todos; }
  async function saveTodos(list) {
    if (!_cache) await all();
    _todos = list;
    await _putPack('todos', JSON.stringify(_todos));
    _cacheDrop();
  }

  // ── Materiale (overlay utente sopra MATERIALE_LIST statico) ────────
  function getMaterialeUser() { return _materialeUser; }
  async function saveMaterialeUser(obj) {
    if (!_cache) await all();
    _materialeUser = obj;
    await _putPack('materiale-user', JSON.stringify(_materialeUser));
    _cacheDrop();
  }

  // ── Colloqui (per anno scolastico) ──────────────────────────────────
  function getColloqui(anno) { return _colloqui[anno] || []; }
  // Anni con almeno un colloquio salvato: gli appuntamenti generati in blocco
  // possono cadere in un anno senza ancora alunni iscritti (allYears() in
  // app.js guarda solo le iscrizioni), altrimenti sparirebbero dall'elenco
  // quando il filtro Anno è su "Tutti gli anni"
  function getColloquiAnni() { return Object.keys(_colloqui); }
  async function _saveColloqui(anno) {
    const arr = _colloqui[anno] || [];
    const id = colDocId(anno);
    if (!arr.length) { await _dropPack(id); return; }
    await _putPack(id, JSON.stringify(arr));
  }
  function _newColloquio(c) {
    return {
      id: uid(), data: c.data || '', ora: c.ora || '', studenteId: c.studenteId || '',
      partecipanti: c.partecipanti || '', note: c.note || '', meetLink: c.meetLink || '',
      // id dell'evento gemello su Google Calendar (sincronizzazione automatica,
      // vedi gcal.js): '' finché non è mai stato sincronizzato con successo
      gcalEventId: c.gcalEventId || '',
    };
  }
  async function addColloquio(anno, c) {
    if (!_cache) await all();
    const rec = _newColloquio(c);
    (_colloqui[anno] ||= []).push(rec);
    await _saveColloqui(anno);
    _cacheDrop();
    return rec;
  }
  async function updateColloquio(anno, id, attrs) {
    if (!_cache) await all();
    const arr = _colloqui[anno] || [];
    const idx = arr.findIndex(c => c.id === id);
    if (idx < 0) return;
    Object.assign(arr[idx], attrs);
    await _saveColloqui(anno);
    _cacheDrop();
  }
  async function removeColloquio(anno, id) {
    if (!_cache) await all();
    _colloqui[anno] = (_colloqui[anno] || []).filter(c => c.id !== id);
    await _saveColloqui(anno);
    _cacheDrop();
  }
  // Generazione automatica di più appuntamenti (uno per settimana su un
  // periodo Da/A): un solo salvataggio per anno coinvolto, come addLezioniBulk
  async function addColloquiBulk(colloquiPerAnno) {
    if (!_cache) await all();
    const anni = new Set();
    Object.entries(colloquiPerAnno).forEach(([anno, list]) => {
      (_colloqui[anno] ||= []).push(...list.map(_newColloquio));
      anni.add(anno);
    });
    for (const anno of anni) await _saveColloqui(anno);
    _cacheDrop();
  }

  // ── Appuntamenti: collegi, consigli di classe, incontri (per anno) ──
  function getAppuntamenti(anno) { return _appuntamenti[anno] || []; }
  function getAppuntamentiAnni() { return Object.keys(_appuntamenti); }
  async function _saveAppuntamenti(anno) {
    const arr = _appuntamenti[anno] || [];
    const id = apptDocId(anno);
    if (!arr.length) { await _dropPack(id); return; }
    await _putPack(id, JSON.stringify(arr));
  }
  function _newAppuntamento(a) {
    return {
      id: uid(), tipo: a.tipo || 'incontro', data: a.data || '', ora: a.ora || '',
      oraFine: a.oraFine || '', modalita: a.modalita || 'presenza', classe: a.classe || '',
      oggetto: a.oggetto || '', luogo: a.luogo || '', note: a.note || '', meetLink: a.meetLink || '',
      // id dell'evento gemello su Google Calendar (sincronizzazione automatica,
      // vedi gcal.js): '' finché non è mai stato sincronizzato con successo
      gcalEventId: a.gcalEventId || '',
    };
  }
  async function addAppuntamento(anno, a) {
    if (!_cache) await all();
    const rec = _newAppuntamento(a);
    (_appuntamenti[anno] ||= []).push(rec);
    await _saveAppuntamenti(anno);
    _cacheDrop();
    return rec;
  }
  async function updateAppuntamento(anno, id, attrs) {
    if (!_cache) await all();
    const arr = _appuntamenti[anno] || [];
    const idx = arr.findIndex(a => a.id === id);
    if (idx < 0) return;
    Object.assign(arr[idx], attrs);
    await _saveAppuntamenti(anno);
    _cacheDrop();
  }
  async function removeAppuntamento(anno, id) {
    if (!_cache) await all();
    _appuntamenti[anno] = (_appuntamenti[anno] || []).filter(a => a.id !== id);
    await _saveAppuntamenti(anno);
    _cacheDrop();
  }

  // ── Uscite didattiche (per anno) ────────────────────────────────────
  function getUscite(anno) { return _uscite[anno] || []; }
  function getUsciteAnni() { return Object.keys(_uscite); }
  async function _saveUscite(anno) {
    const arr = _uscite[anno] || [];
    const id = uscDocId(anno);
    if (!arr.length) { await _dropPack(id); return; }
    await _putPack(id, JSON.stringify(arr));
  }
  function _newUscita(u) {
    return {
      id: uid(), titolo: u.titolo || '', data: u.data || '',
      oraInizio: u.oraInizio || '', oraFine: u.oraFine || '', luogo: u.luogo || '', note: u.note || '',
      // Array (una o più classi contemporaneamente); retrocompatibile con il
      // vecchio campo singolo "classe" dei record creati prima di questo cambio
      classi: Array.isArray(u.classi) ? u.classi : (u.classe ? [u.classe] : []),
    };
  }
  async function addUscita(anno, u) {
    if (!_cache) await all();
    const rec = _newUscita(u);
    (_uscite[anno] ||= []).push(rec);
    await _saveUscite(anno);
    _cacheDrop();
    return rec;
  }
  async function updateUscita(anno, id, attrs) {
    if (!_cache) await all();
    const arr = _uscite[anno] || [];
    const idx = arr.findIndex(u => u.id === id);
    if (idx < 0) return;
    Object.assign(arr[idx], attrs);
    await _saveUscite(anno);
    _cacheDrop();
  }
  async function removeUscita(anno, id) {
    if (!_cache) await all();
    _uscite[anno] = (_uscite[anno] || []).filter(u => u.id !== id);
    await _saveUscite(anno);
    _cacheDrop();
  }

  async function get(id) {
    if (!_cache) await all();
    return _cache.find(s => s.id === id) || null;
  }

  async function put(doc) {
    if (!_cache) await all();
    _stamp(doc);
    if (!_cache.some(s => s.id === doc.id)) _cache.push(doc);
    const dirty = _dirtyOf(doc);
    if (dirty.anag) await _saveAnagrafica();
    for (const y of dirty.anni) await _saveAnno(y);
    _markLoaded(doc);
    _cacheDrop();
    return doc;
  }

  // Scrittura in blocco (import CSV/backup): ogni pacchetto riscritto una volta sola
  async function putMany(docs) {
    if (!_cache) await all();
    let anagDirty = false;
    const anniDirty = new Set();
    docs.forEach(doc => {
      _stamp(doc);
      if (!_cache.some(s => s.id === doc.id)) _cache.push(doc);
      const dirty = _dirtyOf(doc);
      if (dirty.anag) anagDirty = true;
      dirty.anni.forEach(y => anniDirty.add(y));
    });
    if (anagDirty) await _saveAnagrafica();
    for (const y of anniDirty) await _saveAnno(y);
    docs.forEach(_markLoaded);
    _cacheDrop();
    return docs.length;
  }

  // Elimina una classe per un dato anno: disiscrive tutti gli alunni di quella
  // classe/anno (i loro voti in quell'anno vengono persi, l'anagrafica e gli
  // altri anni restano intatti) e rimuove i metadati (istituto/indirizzo/materie).
  async function deleteClasse(anno, classe) {
    if (!_cache) await all();
    const affected = _cache.filter(s => s.anni?.[anno]?.classe === classe);
    affected.forEach(s => { delete s.anni[anno]; });
    await putMany(affected);
    const key = classeMetaKey(anno, classe);
    if (_classiMeta[key]) {
      delete _classiMeta[key];
      await _putPack('classi-meta', JSON.stringify(_classiMeta));
      _cacheDrop();
    }
    if (_coordinamento[key]) {
      delete _coordinamento[key];
      await _putPack('coordinamento', JSON.stringify(_coordinamento));
      _cacheDrop();
    }
    if (_progettazione[key]) {
      delete _progettazione[key];
      await _putPack('progettazione', JSON.stringify(_progettazione));
      _cacheDrop();
    }
    return affected.length;
  }

  // Promuove una classe all'anno successivo: gli alunni in `nonPromossiIds`
  // non vengono toccati (restano dove sono, nell'anno corrente — se l'anno
  // prossimo ripeteranno andrà gestito a parte, quando quell'anno esiste
  // davvero). Solo i promossi vengono iscritti a `nextClasse`/`nextAnno`.
  // Porta avanti istituto/indirizzo se non già impostati.
  async function promuoviClasse(anno, classe, nextAnno, nextClasse, nonPromossiIds) {
    if (!_cache) await all();
    const affected = _cache
      .filter(s => s.anni?.[anno]?.classe === classe)
      .filter(s => !nonPromossiIds.has(s.id));
    affected.forEach(s => { enroll(s, nextAnno, nextClasse); });
    _carryClasseMeta(anno, classe, nextAnno, nextClasse);
    await _putPack('classi-meta', JSON.stringify(_classiMeta));
    await putMany(affected);
    return affected.length;
  }

  async function remove(id) {
    if (!_cache) await all();
    const prev = _loaded[id];
    _cache = _cache.filter(s => s.id !== id);
    await _saveAnagrafica();
    if (prev) for (const y of Object.keys(prev.anni)) await _saveAnno(y);
    delete _loaded[id];
    _cacheDrop();
  }

  async function clear() {
    const snap = await packs().get();
    for (let i = 0; i < snap.docs.length; i += 450) {
      const batch = _db().batch();
      snap.docs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
      await batch.commit();
    }
    _loaded = {};
    _versions = {};
    _cacheDrop();
  }

  // Ricarica tutto da Firestore (dopo un conflitto): scarta la cache
  async function reload() {
    _cacheDrop();
    _cache = null;
    return all();
  }

  // ── Helper documento ──────────────────────────────────────────────
  function newStudent(nome, cognome) {
    return {
      id: uid(),
      nome: nome || '',
      cognome: cognome || '',
      profilo: 'ND',
      profiloTipo: [],
      note: '',
      // Piano BES (facoltativo, ha senso solo con profilo PDP/PEI): strumenti
      // compensativi/dispensativi/valutativi e obiettivi, testo libero.
      besPiano: { compensativi: '', dispensativi: '', valutativi: '', obiettivi: '' },
      // Bonus/Malus: piccoli riconoscimenti/note comportamentali svincolati
      // dall'anno scolastico (come profilo/besPiano), non dai voti.
      bonusMalus: [],
      anni: {},
      createdAt: null,
      updatedAt: null,
    };
  }

  // Iscrive l'alunno a un anno scolastico (muta e ritorna il doc, non salva)
  function enroll(doc, anno, classe) {
    if (!doc.anni[anno]) doc.anni[anno] = { classe: classe || '', materie: {} };
    else if (classe !== undefined) doc.anni[anno].classe = classe;
    return doc;
  }

  // Aggiunge un voto al documento (muta e ritorna il doc, non salva).
  // Se l'anno non esiste ancora, l'alunno viene iscritto ereditando
  // la classe più recente.
  function addGrade(doc, anno, materia, grade) {
    if (!doc.anni[anno]) doc.anni[anno] = { classe: classeCorrente(doc), materie: {} };
    if (!doc.anni[anno].materie[materia]) doc.anni[anno].materie[materia] = [];
    doc.anni[anno].materie[materia].push({
      id: grade.id || uid(),
      voto: grade.voto,
      data: grade.data || todayISO(),
      tipo: grade.tipo || 'scritto',
      desc: grade.desc || '',
      commento: grade.commento || '',
      // Dati di "Verifiche" (facoltativi, per poter riaprire e modificare una
      // verifica già salvata): griglia = [{a,b,c}, …] un elemento per
      // esercizio; verificaEsercizi = [{max}, …] i punteggi massimi usati;
      // verificaPercentuali = [percentuale 0-100, …] di questo alunno.
      // Tutti nello stesso ordine degli esercizi al momento del salvataggio.
      griglia: grade.griglia || null,
      verificaEsercizi: grade.verificaEsercizi || null,
      verificaPercentuali: grade.verificaPercentuali || null,
    });
    return doc;
  }

  // Bonus/Malus (muta e ritorna il doc, non salva — stesso pattern di
  // addGrade/removeGrade: il chiamante fa DB.put(doc) per persistere)
  function addBonusMalus(doc, tipo) {
    (doc.bonusMalus ||= []).push({ id: uid(), tipo, data: todayISO() });
    return doc;
  }
  function removeBonusMalus(doc, id) {
    doc.bonusMalus = (doc.bonusMalus || []).filter(b => b.id !== id);
    return doc;
  }

  function removeGrade(doc, anno, materia, gradeId) {
    const arr = doc.anni?.[anno]?.materie?.[materia];
    if (!arr) return doc;
    doc.anni[anno].materie[materia] = arr.filter(g => g.id !== gradeId);
    if (!doc.anni[anno].materie[materia].length) delete doc.anni[anno].materie[materia];
    // L'anno resta anche senza voti: conserva l'iscrizione (classe)
    return doc;
  }

  // Modifica un voto esistente (muta e ritorna il doc, non salva). Se anno o
  // materia cambiano rispetto all'originale, il voto viene spostato mantenendo
  // lo stesso id (per non perdere continuità con eventuali riferimenti esterni).
  function editGrade(doc, oldAnno, oldMateria, gradeId, newAnno, newMateria, attrs) {
    const arr = doc.anni?.[oldAnno]?.materie?.[oldMateria];
    const idx = arr ? arr.findIndex(g => g.id === gradeId) : -1;
    if (idx < 0) return doc;
    const original = arr[idx];
    arr.splice(idx, 1);
    if (!arr.length) delete doc.anni[oldAnno].materie[oldMateria];
    addGrade(doc, newAnno, newMateria, {
      id: gradeId,
      voto: attrs.voto, data: attrs.data || original.data, tipo: attrs.tipo || original.tipo,
      desc: attrs.desc ?? original.desc, commento: attrs.commento ?? original.commento,
      griglia: attrs.griglia !== undefined ? attrs.griglia : original.griglia,
      verificaEsercizi: attrs.verificaEsercizi !== undefined ? attrs.verificaEsercizi : original.verificaEsercizi,
      verificaPercentuali: attrs.verificaPercentuali !== undefined ? attrs.verificaPercentuali : original.verificaPercentuali,
    });
    return doc;
  }

  // Export / import JSON per backup (include anche orario e registro lezioni)
  async function exportJSON() {
    const data = await all();
    return JSON.stringify({
      app: APP, exportedAt: new Date().toISOString(),
      students: data, orario: _orario, lezioni: _lezioni, rubriche: _rubriche, colloqui: _colloqui, appuntamenti: _appuntamenti, uscite: _uscite, todos: _todos, vacanze: _vacanze,
      materialeUser: _materialeUser, coordinamento: _coordinamento, progettazione: _progettazione,
      classiMeta: _classiMeta,
    }, null, 2);
  }

  // ── Import backup ─────────────────────────────────────────────────
  // "Sostituisci": prima scrive TUTTI i pacchetti del backup (set sovrascrive),
  // e solo alla fine elimina i documenti rimasti che il backup non contiene.
  // Così un errore a metà (es. rete) non lascia l'utente senza dati: nel
  // peggiore dei casi restano in parte i vecchi pacchetti, mai un vuoto.
  // "Unisci": aggiunge soltanto, non sovrascrive né cancella nulla di ciò che
  // c'è già (record confrontati per id; campi esistenti vuoti riempiti dal backup).

  function _isEmptyVal(v) {
    return v == null || v === '' || v === 'ND' || (Array.isArray(v) && !v.length);
  }
  // Aggiunge a `target` gli elementi di `incoming` con id non ancora presente.
  // Ritorna quanti ne ha aggiunti.
  function _mergeById(target, incoming) {
    const ids = new Set(target.map(x => x.id));
    let n = 0;
    (incoming || []).forEach(x => {
      if (x.id ? ids.has(x.id) : target.some(t => JSON.stringify(t) === JSON.stringify(x))) return;
      const item = x.id ? x : { ...x, id: uid() };
      target.push(item);
      ids.add(item.id);
      n++;
    });
    return n;
  }
  // Riempie i campi vuoti di `cur` con quelli (non vuoti) di `inc`
  function _fillEmpty(cur, inc, skip = []) {
    let changed = false;
    Object.entries(inc || {}).forEach(([k, v]) => {
      if (skip.includes(k) || _isEmptyVal(v)) return;
      if (_isEmptyVal(cur[k])) { cur[k] = v; changed = true; }
    });
    return changed;
  }
  // Unisce un alunno del backup a quello già presente: iscrizioni/voti/
  // bonus-malus mancanti vengono aggiunti, l'anagrafica esistente resta (salvo
  // campi vuoti). Ritorna true se qualcosa è cambiato.
  function _mergeStudent(cur, inc) {
    const before = JSON.stringify(cur);
    _fillEmpty(cur, inc, ['id', 'anni', 'bonusMalus', 'besPiano', 'createdAt', 'updatedAt']);
    if (inc.besPiano) _fillEmpty(cur.besPiano ||= {}, inc.besPiano);
    _mergeById(cur.bonusMalus ||= [], inc.bonusMalus);
    // I voti di vecchi backup potrebbero non avere id: confronto sul contenuto
    const gradeKey = g => g.id || `${g.data}|${g.voto}|${g.tipo}|${g.desc}`;
    Object.entries(inc.anni || {}).forEach(([anno, v]) => {
      if (!cur.anni[anno]) { cur.anni[anno] = v; return; }
      const y = cur.anni[anno];
      if (!y.classe && v.classe) y.classe = v.classe;
      y.materie ||= {};
      Object.entries(v.materie || {}).forEach(([mat, grades]) => {
        const arr = (y.materie[mat] ||= []);
        const keys = new Set(arr.map(gradeKey));
        grades.forEach(g => { if (!keys.has(gradeKey(g))) { arr.push(g); keys.add(gradeKey(g)); } });
      });
    });
    return JSON.stringify(cur) !== before;
  }

  // Scrive tutti i pacchetti dallo stato in memoria; ritorna gli id scritti
  async function _writeAllPacks() {
    const docs = { anagrafica: _cache.map(anagOf) };
    const anni = new Set();
    _cache.forEach(s => Object.keys(s.anni).forEach(y => anni.add(y)));
    anni.forEach(anno => {
      const map = {};
      _cache.forEach(s => { if (s.anni[anno]) map[s.id] = s.anni[anno]; });
      docs[annoDocId(anno)] = map;
    });
    const perAnno = (obj, idOf) => Object.entries(obj).forEach(([anno, arr]) => { if (arr && arr.length) docs[idOf(anno)] = arr; });
    perAnno(_lezioni, lezDocId);
    perAnno(_colloqui, colDocId);
    perAnno(_appuntamenti, apptDocId);
    perAnno(_uscite, uscDocId);
    Object.assign(docs, {
      'classi-meta': _classiMeta, coordinamento: _coordinamento, progettazione: _progettazione,
      orario: _orario, rubriche: _rubriche, todos: _todos, vacanze: _vacanze, 'materiale-user': _materialeUser,
    });
    for (const [id, value] of Object.entries(docs)) {
      const json = JSON.stringify(value);
      if (json.length > 900000) console.warn(`Pacchetto ${id} vicino al limite di 1 MB (${json.length} byte)`);
      await _putPack(id, json, { force: true });
    }
    return new Set(Object.keys(docs));
  }

  function _normalizeImported(list) {
    list.forEach(s => {
      if (!s.id) s.id = uid();
      s.anni = s.anni || {};
      // Compatibilità con vecchi backup: classe sull'alunno → iscrizione
      if (s.classe) {
        if (!Object.keys(s.anni).length) s.anni[currentAnno()] = { classe: s.classe, materie: {} };
        delete s.classe;
      }
    });
  }

  async function _importReplace(list, b) {
    const before = await packs().get();
    list.forEach(_stamp);
    _cache = list;
    _orario = b.orario || {};
    _lezioni = b.lezioni || {};
    _rubriche = b.rubriche || [];
    _colloqui = b.colloqui || {};
    _appuntamenti = b.appuntamenti || {};
    _uscite = b.uscite || {};
    _todos = b.todos || [];
    _vacanze = b.vacanze || [];
    _materialeUser = b.materialeUser || { added: [], edited: {}, deleted: [] };
    _coordinamento = b.coordinamento || {};
    _progettazione = b.progettazione || {};
    _classiMeta = b.classiMeta || {};
    const written = await _writeAllPacks();
    const stale = before.docs.filter(d => !written.has(d.id));
    for (let i = 0; i < stale.length; i += 450) {
      const batch = _db().batch();
      stale.slice(i, i + 450).forEach(d => batch.delete(d.ref));
      await batch.commit();
      stale.slice(i, i + 450).forEach(d => { delete _versions[d.id]; });
    }
    _loaded = {};
    list.forEach(_markLoaded);
    return { nuovi: list.length, aggiornati: 0 };
  }

  async function _importMerge(list, b) {
    let nuovi = 0, aggiornati = 0;
    const changed = [];
    list.forEach(inc => {
      const cur = _cache.find(s => s.id === inc.id);
      if (!cur) { changed.push(inc); nuovi++; }
      else if (_mergeStudent(cur, inc)) { changed.push(cur); aggiornati++; }
    });
    if (changed.length) await putMany(changed);

    const perAnno = async (store, incoming, save) => {
      for (const [anno, arr] of Object.entries(incoming || {})) {
        if (_mergeById(store[anno] ||= [], arr)) await save(anno);
        if (!store[anno].length) delete store[anno];
      }
    };
    await perAnno(_lezioni, b.lezioni, _saveLezioni);
    await perAnno(_colloqui, b.colloqui, _saveColloqui);
    await perAnno(_appuntamenti, b.appuntamenti, _saveAppuntamenti);
    await perAnno(_uscite, b.uscite, _saveUscite);

    if (_mergeById(_rubriche, b.rubriche))
      await _putPack('rubriche', JSON.stringify(_rubriche));
    if (_mergeById(_todos, b.todos))
      await _putPack('todos', JSON.stringify(_todos));
    if (_mergeById(_vacanze, b.vacanze))
      await _putPack('vacanze', JSON.stringify(_vacanze));

    if (b.materialeUser) {
      // "deleted" del backup NON viene unito: nasconderebbe elementi oggi visibili
      const mu = _materialeUser;
      let n = _mergeById(mu.added ||= [], b.materialeUser.added);
      Object.entries(b.materialeUser.edited || {}).forEach(([id, v]) => {
        if (!(mu.edited ||= {})[id]) { mu.edited[id] = v; n++; }
      });
      if (n) await _putPack('materiale-user', JSON.stringify(mu));
    }

    if (b.orario) {
      let n = 0;
      Object.entries(b.orario).forEach(([anno, raw]) => {
        if (!_orario[anno]) { _orario[anno] = raw; n++; return; }
        const cur = _normalizeOrario(anno);
        if (_mergeById(cur.configs, _orarioFromRaw(raw).configs)) { _orario[anno] = cur; n++; }
      });
      if (n) await _saveOrario();
    }

    if (b.coordinamento) {
      let n = 0;
      Object.entries(b.coordinamento).forEach(([key, raw]) => {
        if (!_coordinamento[key]) { _coordinamento[key] = raw; n++; return; }
        const cur = _coordFromRaw(_coordinamento[key]);
        if (_mergeById(cur.tables, _coordFromRaw(raw).tables)) { _coordinamento[key] = cur; n++; }
      });
      if (n) await _putPack('coordinamento', JSON.stringify(_coordinamento));
    }

    if (b.progettazione) {
      let n = 0;
      Object.entries(b.progettazione).forEach(([key, v]) => {
        if (!_progettazione[key]) { _progettazione[key] = v; n++; }
        else if (_fillEmpty(_progettazione[key], v)) n++;
      });
      if (n) await _putPack('progettazione', JSON.stringify(_progettazione));
    }

    if (b.classiMeta) {
      let n = 0;
      Object.entries(b.classiMeta).forEach(([key, v]) => {
        const cur = _classiMeta[key];
        if (!cur) { _classiMeta[key] = v; n++; return; }
        if (_fillEmpty(cur, v, ['materie'])) n++;
        const materie = [...new Set([...(cur.materie || []), ...(v.materie || [])])];
        if (materie.length !== (cur.materie || []).length) { cur.materie = materie; n++; }
      });
      if (n) await _putPack('classi-meta', JSON.stringify(_classiMeta));
    }

    return { nuovi, aggiornati };
  }

  // Ritorna il numero di alunni { nuovi, aggiornati }
  async function importJSON(json, { replace = false } = {}) {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    const list = Array.isArray(parsed) ? parsed : (parsed.students || []);
    const b = Array.isArray(parsed) ? {} : parsed;
    _normalizeImported(list);
    if (!_cache) await all();
    const res = replace ? await _importReplace(list, b) : await _importMerge(list, b);
    _cacheDrop();
    return res;
  }

  return {
    all, reload, get, put, putMany, remove, clear, uid,
    newStudent, enroll, addGrade, removeGrade, editGrade, addBonusMalus, removeBonusMalus,
    currentAnno, classeCorrente,
    getClasseMeta, materieOf, indirizzoOf, istitutoOf, materieMapAll, allIstituti, coloriScelti, setClasseMeta,
    getCoordinamento, saveCoordinamento,
    getProgettazione, saveProgettazione,
    deleteClasse, promuoviClasse,
    getOrarioConfigs, getOrarioConfig, addOrarioConfig, updateOrarioConfigMeta, removeOrarioConfig,
    setOrarioConfigSlots, setOrarioConfigPeriodo, setOrarioConfigSabato,
    getLezioni, addLezione, updateLezione, removeLezione, addLezioniBulk,
    removeLezioniBulk, clearCompitiBulk, updateLezioniBulk,
    getRubriche, saveRubriche,
    getColloqui, getColloquiAnni, addColloquio, updateColloquio, removeColloquio, addColloquiBulk,
    getAppuntamenti, getAppuntamentiAnni, addAppuntamento, updateAppuntamento, removeAppuntamento,
    getUscite, getUsciteAnni, addUscita, updateUscita, removeUscita,
    getTodos, saveTodos,
    getVacanze, saveVacanze,
    getMaterialeUser, saveMaterialeUser,
    exportJSON, importJSON,
  };
})();

---
name: Scuola Manager
description: One teacher's school year in black and white. Colour is used only for classes, event types, failing grades and the hatched bars of grade charts.
colors:
  ink: "#000000"
  ground: "#ffffff"
  ink-dark: "#ffffff"
  ground-dark: "#000000"
  class-yellow: "#f5c40d"
  class-cyan: "#81fbff"
  class-pink: "#fd80c4"
  class-violet: "#ba93fb"
  class-orange: "#f68c11"
  class-cream: "#ede7b1"
  class-blue: "#a0c6ff"
  class-lime: "#c5fa5f"
  class-rose: "#f3b8c3"
  class-green: "#94c883"
  class-ink: "#000000"
  event-colloquio: "#1a49ee"
  event-appuntamento: "#a21caf"
  event-uscita: "#09816b"
  event-ink: "#ffffff"
  fail: "#d4002a"
  fail-ink: "#ffffff"
  fail-dark: "#ff5c6c"
  fail-ink-dark: "#000000"
  pass: "#0f7a35"
  pass-dark: "#4ade80"
typography:
  class-record:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: "48px"
    letterSpacing: "-0.02em"
  class-name:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "32px"
    fontWeight: 600
    lineHeight: "40px"
    letterSpacing: "-0.02em"
  page-title:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  modal-title:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "20px"
    fontWeight: 600
    lineHeight: 1.3
  group-title:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.2
  section-title:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.3
  figure:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "40px"
    fontWeight: 400
    lineHeight: "48px"
    letterSpacing: "-0.03em"
  figure-record:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "24px"
    fontWeight: 400
    lineHeight: "32px"
    letterSpacing: "-0.03em"
  body:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  control:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
  field-label:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.45
  table-head:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.45
  note:
    fontFamily: "'M PLUS 1 Code', ui-monospace, 'Cascadia Mono', Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
spacing:
  "4": "4px"
  "8": "8px"
  "12": "12px"
  "16": "16px"
  "24": "24px"
  "32": "32px"
  "48": "48px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "36px"
  button-primary-hover:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  button-ghost:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "36px"
  button-ghost-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  button-disabled:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  segment:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "36px"
  segment-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  nav-item:
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "30px"
  nav-item-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "36px"
  class-chip:
    textColor: "{colors.class-ink}"
    rounded: "{rounded.none}"
    padding: "0 8px"
  class-block:
    textColor: "{colors.class-ink}"
    typography: "{typography.class-name}"
    rounded: "{rounded.none}"
    padding: "4px 12px"
  class-block-record:
    textColor: "{colors.class-ink}"
    typography: "{typography.class-record}"
    rounded: "{rounded.none}"
    padding: "16px 20px"
  event-label-colloquio:
    backgroundColor: "{colors.event-colloquio}"
    textColor: "{colors.event-ink}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  event-label-appuntamento:
    backgroundColor: "{colors.event-appuntamento}"
    textColor: "{colors.event-ink}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  event-label-uscita:
    backgroundColor: "{colors.event-uscita}"
    textColor: "{colors.event-ink}"
    rounded: "{rounded.none}"
    padding: "1px 6px"
  grade-pass:
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 4px"
  grade-near:
    textColor: "{colors.fail}"
    rounded: "{rounded.none}"
    padding: "0 4px"
  grade-fail:
    backgroundColor: "{colors.fail}"
    textColor: "{colors.fail-ink}"
    rounded: "{rounded.none}"
    padding: "0 4px"
  lesson-card:
    textColor: "{colors.class-ink}"
    rounded: "{rounded.none}"
    padding: "6px 8px"
  lesson-card-now:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  lesson-row-now:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    padding: "20px 12px"
  modal:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
    width: "880px"
  dialog:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
    width: "480px"
---

# Design System: Scuola Manager

## Overview

**Creative North Star: "The School Year as a Data Field"**

A school year is a data set, and this app prints it. The interface uses two values, ink and ground. Colour is used only as information: which class, which type of event, and which grade is failing. Grade charts also use green for passing grades. Classes have coloured names and blocks, grades are bars as tall as their value, and school closures are ink bands as long as they last. Login is the one exception, with three class colours used as decoration.

The app is a working tool for long sessions at a desk and quick checks on a phone. It is dense and calm. One monospace face keeps figures aligned. Hierarchy comes from type size, weight, line thickness and inversion. Layout, navigation and controls stay standard: a sidebar, one header line, words on actions, and an arrangement that fits each page. Sections sit directly on the page, divided by lines. Borders go only around single things: controls, lessons, timetable cells, to-dos, grades, modals and menus.

The look stays still. There is no flashing and no background animation. Light and dark swap the two interface values. Class and event colours stay the same, while red and green change to suit the surface behind them. Light is the default, and only the user switches theme, with "Tema scuro" / "Tema chiaro". The system preference is not followed. The choice is remembered and applied before the first paint. `login.html` uses the same interface values and face, with its three colour blocks above the form. `index.html` only paints the chosen ground while it redirects.

**Key Characteristics:**
- A black and white interface that inverts between light and dark.
- Colour only for classes, event types, failing grades and grade bars. Login is the one decorative exception.
- A colour and the written name for every class, the same in both themes.
- One look for all event types, with only the colour changing.
- Inversion for chosen, current or pressed items. Selecting a row never moves it.
- Solid lines between parts, dotted lines between rows, and no boxes around sections.
- M PLUS 1 Code throughout, with square corners and no elevation shadows.

## Colors

The interface is black and white. Flat colours identify classes, event types and failing grades. In grade charts, green and red hatching shows passing and failing grades. The app's own class colours are light with black text, and event colours are dark with white text. The user can choose any other class colour, and its text is black or white, whichever reads better.

### Class colours
`CLASS_COLORS` has ten light colours, in this order: **yellow** (`class-yellow`), **cyan** (`class-cyan`), **pink** (`class-pink`), **violet** (`class-violet`), **orange** (`class-orange`), **cream** (`class-cream`), **blue** (`class-blue`), **lime** (`class-lime`), **rose** (`class-rose`) and **green** (`class-green`). They identify classes, their lessons and their non-failing bars. The text is always black (`class-ink`), with contrast of at least 8.6:1. `clsStyle()` sets the colour as `--cls` and its text as `--cls-ink`. Neither changes with the theme or inversion.

Login also uses `class-blue`, `class-yellow` and `class-pink` for three wide blocks with no names. This is the only decorative use of colour.

### Event colours
- **Colloquio** (`event-colloquio`, `--ev-colloquio` in CSS): blue.
- **Appuntamento** (`event-appuntamento`, `--ev-appuntamento` in CSS): purple.
- **Uscita** (`event-uscita`, `--ev-uscita` in CSS): green.

These colours are the same in both themes. Event labels and blocks use white text (`event-ink`), with contrast of at least 4.8:1. Lists and filters use a square in the event colour beside text in the interface colour.

### Failing colour
- **Failing red** (`fail` on white, `fail-dark` on black): failing grades, their chart marks and the large failing-grade counts. Text on red uses `fail-ink` or `fail-ink-dark`. Each red and its text colour have contrast of at least 5.4:1.

In CSS, `--fail-0` and `--fail-ink-0` suit the theme's ground, while `--fail-1` and `--fail-ink-1` suit its opposite. The local `--fail` and `--fail-ink` start with the -0 values. Inverted elements switch them to the -1 values. Deadlines never use this red.

- **Passing green** (`pass` on white, `pass-dark` on black): only the bars of grade charts, from 6 up, and always hatched. Never use it for grade numbers, buttons or messages. Its contrast with the ground is at least 5.4:1. In CSS, `--pass-0` suits the theme's ground and `--pass-1` its opposite. Inverted elements switch the local `--pass` to the -1 value. For some colour-blind people this green and red look close, so their lines slope in opposite directions.

### Neutral
- **Ink** (`ink`, `ink-dark` in the dark theme): interface text, lines, icons, chart axes and average curves, primary buttons and the background of inverted elements. In CSS the theme value is `--ink-0`.
- **Ground** (`ground`, `ground-dark` in the dark theme): the page, sidebar, modals, menus, and text on ink. In CSS the theme value is `--ground-0`.

`--ink-0` and `--ground-0` hold the theme values and change only with the theme. `--ink` and `--ground` are the local values that components use. An inverted element sets `--ink` to `--ground-0` and `--ground` to `--ink-0`. It also changes the dropdown arrow, `--chev`, to `--chev-1`, and the failing and passing colours to their -1 values. Everything inside inherits these changes. Dotted, solid and heavy lines use `currentColor`, so they follow too. Class and event colours do not change. The tint behind modals uses the theme ground because it belongs to the page.

Control edges shared by normal and inverted neighbours use `--ink-0`, including buttons, segments, year tabs, class toggles and event types. Those edges stay continuous when one control inverts. Chart.js reads ink, ground, passing green and failing red from the root, so a theme switch must redraw visible charts.

Placeholder text is full-strength ink. In a form field, a dashed edge marks it as an example. The optional account photo is the only part of the interface that can contain grey: it is shown in high-contrast greyscale (`grayscale(1) contrast(1.4)`). Browser smoothing of text and curves, and the colour fades described under Motion, can also produce grey pixels. None of these is a design colour.

### Named Rules
**The Two Values Rule.** Build the interface with `--ink` and `--ground`. Use `--ink-0` and `--ground-0` only for something that belongs to the page or must stay fixed next to inverted elements. Never use grey or transparent text.

**The Information Colour Rule.** Use colour only for a class and its lessons, an event type, failing grades, or the bars of grade charts. Never use it for buttons, menus or general headings. A class name may keep its colour when it is the heading. The three login blocks are the only decorative exception.

**The Inversion Rule.** Swap `--ink` and `--ground`, and change `--chev`, `--fail`, `--fail-ink` and `--pass` with them, for the element and everything inside it. Class and event colours stay the same. Inversion sets the opposite of the theme. It does not toggle its parent, so inverting an element inside an inverted one does not turn it back. Nested controls need a different hover, such as an underline or a `currentColor` border.

**The Focus Ink Rule.** Choose the focus colour by what the outline sits on. Outside an inverted control, use the page ink (`--ink-0`). Inside an inverted row, card or container, or when the outline is drawn inside the control, use local ink (`--ink`). Inverted rows and cards, and outlines drawn inside controls, use a -4px offset. The undo message keeps the normal 2px offset around "Annulla".

## Typography

**Font:** M PLUS 1 Code, with `ui-monospace`, Cascadia Mono, Consolas and `monospace` as fallbacks

**Character:** One monospace face, for both text and figures. The two self-hosted variable files cover Latin and extended Latin, weights 100 to 700. The Latin file is preloaded, and both use `font-display: swap`. Figures are tabular, and the `calt` and `liga` features are off.

### Hierarchy
- **Class record** (`class-record`): the class block in Scheda classe and Coordinamento. In Verifiche, the block text is 24px on a 32px line.
- **Class name** (`class-name`): class blocks in Classi, the class picker and Progettazione, at every width.
- **Page title** (`page-title`): one `h1` per page, such as "Oggi" or "Scheda classe", 24px on phones. Visible record names use the same size and weight at line-height 1.15, and also become 24px on phones. In Verifiche, the test name is 20px with normal letter-spacing.
- **Modal title** (`modal-title`): modal and dialog titles. A full-page note title is 32px, weight 500.
- **Group title** (`group-title`): a title above a group of rows. A class name there becomes a 28px-high colour block at weight 600. Empty-state headings also use 20px at weight 500.
- **Section title** (`section-title`): page sections, form groups, subjects and board columns.
- **Figure** (`figure`): the four numbers on Oggi, 32px on phones. Record headers use `figure-record` at every width.
- **Body** (`body`): most text, table cells and navigation. Lesson titles on Oggi are 16px. The current one is 20px on a 28px line, or 18px on phones.
- **Control** (`control`): buttons. Segments use the same size at weight 400, or 500 when active. Form fields use 14px text at weight 500, or 16px on phones. Filters and search also use 16px there, but inline table fields stay at 14px.
- **Field label** (`field-label`): labels above fields. Subject names, dates and supporting text also use 13px.
- **Table head** (`table-head`) and **note** (`note`): table headings, counts, captions and chart labels. 12px is the smallest visible text.

Weight 400 is for text and large figures, 500 for names, controls, values and page titles, and 600 for section headings, class names, failing grades and today. Titles use -0.02em letter-spacing and figures -0.03em. Labels keep normal case with no added spacing. Explanatory text stops at 72ch, formatted notes at 75ch, and empty states at 64ch.

### Named Rules
**The One Face Rule.** Use M PLUS 1 Code everywhere, including charts and login. Build hierarchy from size and weights 400, 500 and 600.

**The Exact Number Rule.** Show grades and averages with two decimals and an Italian comma ("6,84"). Keep figures tabular. Show counts and percentages plainly.

## Layout

The app has a fixed 248px sidebar and a main area with 32px sides and 64px below. At the top of the main area is one header line, at least 72px tall, with the page title at the left. The filters and the solid "Nuovo evento" button are at the right. Most pages follow it with a toolbar at least 56px high and a dotted line below. Views come first in the toolbar and actions are at the right. Content begins below it on a page-specific layout.

The main gaps are 4, 8, 12, 16, 24, 32 and 48px. Dense parts also use smaller measures, such as 2px between lines or 6px inside lesson cards. Every button, dropdown and single-line field is exactly `--control` high: 36px on desktop, 40px at 1024px and below, and 44px at 768px and below. This includes icon buttons, colour swatches, fields and delete buttons inside table rows, dialog buttons, and the menu arrow. Text areas, checkboxes, text links and month days have their own sizes, and so do items that act as rows or tabs, such as menu links, register headings, day tabs and saved tests.

**The One Height Rule.** Give every button, dropdown and single-line field the height `--control`, wherever it is. Never set another height. Table rows with fields are `--control` high too, so nothing is squeezed. If a mark inside a field must be smaller, such as the red on an editable grade, draw it smaller inside a full-height field.

### Page structures
- **Oggi:** lessons take two thirds and "In arrivo" one third, with a vertical line between them. The lessons column has the day strip, today's lessons and four figures. Widgets below sit on a four-column grid with 90px rows. "Personalizza" lets the user move and resize them.
- **Scheda classe:** identity and figures, then the full-width grade field, then the register beside a 304px column of charts.
- **Scheda alunno:** identity, then the grade field, then grades by subject beside their summary. It has initials in an outlined 80px square.
- **Verifiche:** when the page area is at least 1080px wide, a 248px list of saved tests sits beside the open test, with a vertical line between them. The selected test is inverted. In narrower page areas, the toolbar's test menu, up to 560px wide, replaces the list, and the two never show together. This depends on the page area, not the window, so closing the app menu can bring the list back. The toolbar always has the number of tests and "Nuova verifica". An existing test shows its charts above its form and grades.
- **Materiale:** a 280px category list beside the chosen items, with a vertical line between them.
- **Calendario and Orario:** the grid beside a 304px column for filters and upcoming events, or weekly hours. "Ore svolte" is two equal columns, 48px apart.
- **Lezioni:** a full-width week, month or list. Calendario also has Settimana, Mese, Agenda and Elenco views.
- **Voti, "Per prova":** test details in 232px beside student grades in columns at least 224px wide. Rubriche and BES put names in 320px and details at the right.
- **Classi:** coloured class names beside each class's 96px grade field.
- **To-do and Progettazione:** vertical lines divide columns. To-do has three. Progettazione has two views. "Colonne" scrolls sideways with columns at least 280px wide. "Elenco" is a table with Classe, Progetti, Educazione civica and CLIL, and on phones each class becomes a stack of labelled fields. Coordinamento puts its tables beside a side column, like a record page.

### Responsive behaviour
- **1280px and below:** page sides are 24px, side columns 264px and list columns 240px. The Classi list moves the subject names under each class.
- **1024px and below:** the sidebar becomes a drawer up to 320px or 86% of the screen. A 56px top bar holds the menu button and an inverted "+" for a new event. The main and side columns stack and the vertical line becomes a horizontal one. Materiale categories scroll sideways.
- **900px and below:** Oggi stacks as lessons, In arrivo and figures. Widgets stack and "Personalizza" is hidden. To-do, Rubriche, BES and grades by test also become one column.
- **768px and below:** the bottom bar shows Oggi, Lezioni, Alunni, Classi and Voti. Its height is 64px plus the safe area. Page sides are 16px. Filters sit behind one button that names the chosen filter. On Alunni, Voti, Scheda classe and Scheda alunno, secondary actions move into "Azioni". Escape or a click outside closes it. Icons leave the segmented controls, and the segments share the width on most pages.

Below 769px, table rows are at least 44px high. Less important columns move into a detail row that opens with a tap. The test menu in Verifiche takes a full row. Lezioni never scrolls sideways. Its week shows one day at a time: buttons for the days, each with one class-coloured square per lesson, then that day's periods with full-width lessons and "Aggiungi lezione" buttons. Its month shows only the class name for each lesson, and tapping a day opens it. The calendar week (at least 640px wide) and the timetable (720px) still scroll sideways. Modals fill the width and start below the 56px top bar.

Both exercise score tables in Verifiche can also scroll sideways at any width. "Punteggi esercizi (%)" is at least 504px wide plus 88px for each exercise. "Griglia di valutazione" is at least 376px plus 176px for each exercise. The student column stays on the left. It is 184px wide, or 136px on phones. The other columns scroll under its ground-coloured background.

On desktop, closing the menu lets the page use the full width and makes the title line sticky. See Navigation.

## Elevation & Depth

The app is flat. Nothing casts a shadow. A hovered colour swatch gets a 1px outer line. Inset shadows only thicken an edge or draw a line: a double frame inside the chosen colour swatch, 1px on focused fields and hovered cards, 3px above a hovered month day, 4px under a closed day in the small calendar, and 5px under today in the lessons week.

Behind modals, dialogs, "Vai a" and the open drawer, the page is blurred by 8px under a 40% ground tint. If blur is unavailable, plain ground covers it. A modal or dialog has a 2px border, or only top and bottom borders on phones. While one is open, the page cannot scroll. The scrollbar's space is always reserved, so the page does not shift sideways. The bulk-action bar has a 2px border and an 8px margin. The undo message uses an inverted surface and a 4px margin. Dropdown menus use only a 1px border.

### Named Rules
**The Blurred Backdrop Rule.** Blur the page behind every blocking layer with an 8px static blur and a 40% ground tint. Never put lines or patterns there, and never animate it. If blur is unavailable, use the plain ground.

**The Same Start Rule.** Start every modal and dialog at `--modal-top`, whatever its content: 40px from the top, or just below the 56px top bar on phones. Opening one must not move it. Never show a scrollbar inside it, so use wide, multi-column forms. If the window is still too short, it can scroll without a scrollbar, and footer actions stay visible.

## Shapes

Every corner is square (`rounded.none`). Icons are outlined SVGs with square ends, mitred joins and 1.75px strokes. They are 16px in navigation, and 20px in the bottom bar and event types. Icons sit beside words in normal actions. On their own, they are for compact, familiar actions such as close, copy, or previous and next. They need an accessible name.

### Lines and textures
- **Solid line** (1px): divides parts, including the header, sidebar, columns, table headings, sections and form footers.
- **Dotted line** (`--dots`, 1px ink every 4px): divides repeated rows and toolbars. It also marks sidebar groups, form group headings, free periods and days outside the month. A row's dotted line becomes solid on hover.
- **Diagonal hatching** (`--hatch-up` "/" and `--hatch-down` "\"): the fill of grade bars, 1.5px lines that repeat every 7px across. It is never used for anything else. Each one is a 7px tile, so all its lines are drawn alike. The canvas charts draw the same lines, every 5px in bars under 6px wide.
- **Heavy bars** (`--heavy`, 6px ink and 4px gap): a 16px strip above error dialogs and dialogs that delete something.
- **Backdrop:** no texture, only the blur described above.
- **Solid ink bands:** school closures. They never use a class or event colour. Month views use 8px bands that continue across the gaps between days, with the name at the start of the closure and each week. Week headings use an 8px bar. The Vacanze year strip shows each closure across its dates, at least 3px wide, between dotted month lines. A 2px "oggi" line marks today.

### Dashed borders
A dashed edge always means "not set, available or settled". Check these meanings before adding a new use:
- A form field that is empty except for its example. The edge becomes solid when focused or filled in.
- A disabled button or pager, or the disabled login button.
- A lesson still to come, on its period number in Oggi and its border in the lessons week. Today's lesson without a set start and end time also counts as still to come.
- An empty timetable cell under the pointer.
- A widget while "Personalizza" is on, a to-do being dragged, and the column where it can be dropped.

Charts also use dashes to tell subjects apart. These dashes do not mean "not set".

### Named Rules
**The Line Rule.** A solid line divides two parts. A dotted line divides two rows. Never put either kind of line around a whole section.

## Components

### Class colours
Every class has a flat colour. Text on it is black on the app's ten colours, and `coloreTesto` picks black or white on any other, for at least 4.5:1. A class's colour is the same in both themes and, like event colours, stays the same when its row is inverted.

- **Class names:** `nomeClasseNorm` ignores capitals, extra spaces and the "ª" or "°" sign. "3A", "3 A" and "3ª a" are therefore the same class.
- **Preferred colour:** `classeColorePreferito` uses only the name. For years 1 to 5 with a one-letter section, it uses both. For other names, it uses the whole text. The same name always has the same first choice.
- **Chosen colours:** Modifica classe shows one 72px rectangle with the current colour. Clicking it opens a panel just below, over the form, with the ten app colours, "Automatico", a hex field and "Altre tinte" (the browser's colour picker). The swatches are plain, and their names are in tooltips and accessible names. The rectangle and the hex code change at once, but nothing is saved until Salva. With "Automatico", they show the colour the class will get. A line says if another class keeps the same colour, or if an automatic class will change colour. The hex field also accepts 3 digits, capitals, or no #. A wrong code shows what is needed, keeps the previous colour and stops Salva. Escape, a click outside, the rectangle, or Enter on a valid code closes only the panel. A choice is saved as `colore` in that class's information for that school year. It is in backups and stays when grades are imported. Promotion copies it to the new class, unless that class already has one or another class chose the same colour for that year. Deleting the class removes it. The app uses choices for the filtered year, or the current year when all years are shown. Only `#rrggbb` values are used.
- **Automatic colours:** `classColorMap` uses classes from student records. It also uses timetables from those school years and the current one. Chosen colours come first. Then it starts with the newest year, sorts new classes by name and gives each its preferred colour. If a class it shares any school year with already has that colour, it takes the next free one.
- **Repeated colours:** in the newest year, up to ten automatic classes all get different colours. Older years avoid repeats too. The exception is when the classes a class has shared years with already use all ten colours: then only its newest year is checked. With more than ten classes, colours repeat. A class found only in other data, such as lessons, keeps its preferred colour even if another class uses it. The user may also choose the same colour for two classes.
- **Changes:** a chosen colour changes only when the user changes it, the class is deleted, a backup is restored, or a different school year is shown. Automatic colours are worked out again from current data and are not saved, so adding, removing, renaming or choosing a colour for a class can change another automatic one.

**Where the colour appears:**
- **Class chip** (`.classe-chip`): the name at weight 600 on a 20px line. Rows, tables, "Vai a" and weekly hours use it. In Oggi's lesson rows, chips are at least 48px wide, except on phones.
- **Class block** (`.cls-block`): the 32px name in Classi, the class picker and Progettazione. Including its padding, it is 48px high. Above grouped rows, the name is 20px with 8px at each side.
- **Record block** (`.rec-block`): at least 80px wide, with a 40px name. With its padding, it is 80px high. In Verifiche, its text is 24px and it is 48px high. In Scheda classe it is the visible title, with a heading for screen readers. Coordinamento also shows the class name beside it.
- **Day block** (`.ds-block`): fills its period and is 72px high, with a 24px name. On phones, it is 48px high, with an 18px name. A lesson without a class says "Lezione" in an outlined block.
- **Lessons and timetable:** a class's lessons and filled timetable cells use its colour, with a 1px page-ink border. Without a class, they use the ground. A lesson always has "Classe - Materia" (for example, "3A - Fisica") at weight 600 on its first line, and its title below. If the title does not already say that it is a test or an oral exam, it starts with "Verifica" or "Interrogazione". Month labels in Lezioni use the same two lines, without a border. On phones, they show only the class name. Without a class, they have a 1px border and no fill.
- **Class picker in "Uscita":** this is the one place where the name sits beside its colour. An unselected class has a 12px swatch beside its name. A selected class fills with its colour, and a check replaces the swatch.

**The Class Colour Rule.** Get the colour from `coloreClasse` through `clsStyle`, use `--cls-ink` for text on it, and always show the class name. In charts, the name can be on a chip next to the bar. Never rely on colour alone to identify a class, or hard-code a colour for a class: only the user chooses one, in Modifica classe.

### Day strip and lessons of the day
The strip summarises the day, and the list below shows the details. It always covers at least five periods. Screen readers skip the strip because the list says the same. Each lesson has a block with its class name and colour, while a free period has a dotted line at the top. A 5px progress line fills as the period passes. The label below shows the period number or "Libera", and the start time if it is set. During a lesson, this label is inverted and the block keeps its colour. The strip is hidden if none of today's lessons has a period number.

Lessons below are divided by dotted lines. The period number is filled when the lesson is over, dashed when it is still to come, and outlined during the lesson. The current lesson becomes one large inverted row with an "in corso" label, and its class chip keeps its colour. In the week view, the current lesson is an inverted card with the colour only behind its class name. Its position in the day is marked by a 3px line with ground-coloured edges. A past lesson keeps its full class colour and solid border.

### Grades
- **6 and above** (`grade-pass`): plain, weight 500.
- **5 to 5,99** (`grade-near`): red text in a 1px red outline, weight 600.
- **Below 5** (`grade-fail`): filled red with its matching text colour, weight 600. Averages follow the same rules.

The code uses the stored value, before rounding. Grade values are at least 48px wide, so they line up. Editable grades use the same code. In score tables and the overall average of "Orali e scritti", 5 to 5,99 is red text at weight 600 without an outline. Below 5 is still filled. A double underline means that the percentage grade and rubric grade differ. The large average on Oggi and averages in running text have no mark. In Oggi and Scheda classe, the large failing-grade count is red text when it is above zero. Other counts are plain, including the one below the passing ratio.

Deadlines share class names with grades but have their own style. A late date is weight 600 with a 2px line under it, and today's date is weight 600 only. To-do dates use a text underline. A date field cannot be underlined, so late Compiti dates use a 76×2px background line. Compiti marks late dates only when rows are grouped by class. When they are grouped by due date, the "Già scaduti" heading already says it. Today's date is marked in both cases. These deadline styles stay in the interface colour and never use red.

**The Grade Code Rule.** Use filled and outlined red only for grades and averages. Keep 5 to 5,99 as red text in the current score cells. A large failing-grade count may be red text, but never filled or outlined.

### Charts
Charts use real grades, dotted grid lines, ink axes and no animation. Tooltips are square and inverted, with no arrow. Standard charts are 240px high, or 200px on phones. Small charts are 144px high. Grade bars are never solid: green lines sloping up ("/") from 6, and red lines sloping down ("\") below 6, with a 1px outline in the same colour. Explain the chart code in words, as in "Verde da 6 in su, rosso sotto il 6."

- **Grade field:** one bar per dated grade, in date order, on a scale from 0 to 10. The bar's height is the grade, and all bars have the same hatching and colours. `drawCampo` makes them 60% of their space, up to 16px wide. Under 6px, they keep only the line at the top. When each grade has less than 5px, the bars touch. The month is named at its first grade.
- **Moving average:** shown with six grades or more. It averages one eighth of them, rounded, with a minimum of 3 and a maximum of 15. The curve begins once there are enough grades. It is 2px wide inside a 7px ground-coloured outline.
- **Student field:** with more than one subject, each has its own line instead. The lines use different dashes and point shapes, with a legend. The first four combinations are unique, then they repeat.
- **Fields in rows:** `campoSvg` uses two hatched backgrounds, one green and one red, cut to the shape of the bars with `clip-path`. The hatching therefore keeps its size at any width. An SVG above them draws the 1px outlines and a 1.5px ink curve inside a 5px outline. With more than 40 grades, the bars touch and keep only the line at the top. Student rows have no curve and reserve up to 12px per grade.
- **Distributions:** `drawDistribuzione` groups grades by their whole number, so 5,5 stays with 5. Student averages and the horizontal test chart use the same colours and hatching.
- **Passing ratio:** `ratioHtml` shows two 24px parts, 4px apart. The passing part has green hatching and the failing part has red. Both counts and the passing percentage are written below.
- **Bars for each class:** on Oggi, class averages use green or red hatching, and the class colour is only on the chip above. Weekly hours in Orario are not grades. Their bars use the solid class colour with an ink outline, and items that are not classes use an empty outline.

`BARRE_NETTE` replaces Chart.js drawing for datasets with a `nette` setting. It places their edges on whole screen pixels, and `barraTratteggiata` draws the hatching inside. Only the diagonal lines are smoothed. The lines follow the canvas, so they continue from one touching bar to the next. SVG outlines use `shape-rendering: crispEdges` instead.

**The Below Six Rule.** In grade charts, red always means below 6, including 5 to 5,99, and green always means 6 or more. Fill both with diagonal lines and never with a solid colour: green slopes up and red slopes down, so they can be told apart without colour. Never use either colour for anything else in a chart. Class colours are only for bars that are not about grades, such as weekly hours.

### Signature interaction: choosing a test in the class register
In Scheda classe, each test is a column and each student is a row. Vertical headings are buttons. Choosing one:
1. Opens its column to at least 264px, with lines on both sides. Its inverted heading is now horizontal and shows the date, title, subject and average.
2. Shows each grade at 16px beside a 16px-high bar on a dotted line. The bar's width is the first grade out of 10, with the same green or red hatching.
3. Turns every other grade into a small bar, 9px wide, with the same green or red hatching. Each bar is 2px high per grade point. The numbers remain available to screen readers, and the cell's tooltip shows the test. Student averages stay visible.

Choosing the same heading again or pressing Escape brings all the values back. Focus returns to the heading, which stays in view. The layout changes at once, with no animation. Combined classes have numbered columns instead of choices. At 768px and below, the test columns are hidden. A row opens to show that student's grades instead, so this interaction is for wider screens. The hint there says "Tocca un alunno per vedere tutti i suoi voti." Wider screens keep the hint for the current register view.

### Events and to-do status
Colour is the only difference between event types in the same view. Their labels and blocks share the same size, padding, type weight and square corners. The only exception is an "Uscita" inside a Lezioni week period, which has more padding than labels in the extra rows. Its text style and colour do not change.

- **Labels:** "Mese", event labels in Lezioni's month, and events in its week grid use 12px text. They look the same inside and outside lesson periods. In Lezioni's one-day phone view, they use larger 14px text. "Settimana" in Calendario uses larger 13px blocks with more padding. The "Elenco" type label is 13px on a 20px line. All use a dark event colour and white text.
- **Event squares:** every event type has the same filled square. Squares are 10px, or 8px in the small calendar. Agenda, upcoming events and the filters show them beside text. In the small calendar, screen readers are told the event type.
- **"Cosa mostrare" filters:** a coloured square and a name show the type. A separate 14px interface-colour box shows whether it is on. When a filter is off, the coloured square is only outlined and the box is empty. These filters choose event types. They do not select rows.
- **To-do squares:** these show status without colour. "Da fare" is empty, "In corso" is half filled and "Fatto" is solid.

Lessons use class colours instead. Lesson, test and PDP labels are outlined, and PEI is inverted. Tests and oral exams by class appear as boxed initials, explained by "S scritto, O orale, P pratico".

**The Same Event Look Rule.** In each view, only the colour changes between event types. Never give an event type its own symbol, border, text style or square shape.

### Buttons
- **Primary:** inverted, for the main action, such as "Nuovo evento" or "Salva lezione". Hover swaps it back and keeps the border.
- **Ghost:** ground, ink text and a 1px border. Hover inverts it.
- **Destructive:** the same look as primary. Its wording, the heavy strip and "Annulla" as the starting focus make the risk clear. Delete buttons outside dialogs look like other ghost buttons.
- **Icon:** a `--control` square, usually with no visible border. Hover inverts it. Icon buttons with labels have a border.
- **Segments and year tabs:** joined edges. The selected one is inverted.
- **Disabled:** the normal theme values with a dashed edge and full-strength text. Disabled pager arrows hide their icon, and disabled to-do arrows are hidden.
- **Link:** 13px, weight 500, underlined. The underline becomes 2px on hover.
- **Focus:** a 2px outline, 2px from the edge. Some sidebar, list and register buttons draw it 4px inside instead. Text fields and filters have a 1px inner line.

### Fields and filters
Labels are above fields at 13px. Fields have a 1px border, and focus adds a 1px inner line. A dashed edge means that only an example is showing. Fields in other editable tables stay borderless until hover or focus. Score and date fields in Verifiche always have a 1px border, even when empty.

Filters have only a bottom line at rest. Their full border appears on hover and focus, and focus adds the inner line. Field and filter menus use the inherited `--chev` arrow. Classes for an "Uscita" are `--control`-high toggles, as described under Class colours.

### Tables, lists and selection
Table headings have a solid line below. Rows are usually `--control` high, or at least 32px in the register, and have dotted lines. Hover makes the row's line solid and, for names that open something, underlines the name. Selected rows, grades and to-dos are inverted. There are no selection checkboxes in lists. Clicking outside a row's fields and links selects or clears it, and selecting items opens the bulk-action bar at the bottom. Text and columns never move: table rows, grades and names by test always have 8px on the left, and to-do cards keep the same padding.

At 900px and below, tapping a row in Alunni, Classi, the Voti and Lezioni lists, or Compiti opens its details instead. In other lists, a tap still selects the row. Checkboxes remain in forms, modals, notes and editable data tables, where they set a value.

**The Still Selection Rule.** Show selection by inverting the item. Never add a selection checkbox, move its content, or change its padding or column widths.

Materiale categories and "Vai a" results also have dotted lines, and the selected one is inverted. Empty sections use a short sentence. Larger empty states are aligned left, with a 20px heading and no illustration. A class choice uses a class block with its name.

### Lessons, timetable and calendar
Lessons and filled timetable cells use the class colour, its text colour and a 1px page-ink border. Hover adds a 1px inner line in the text colour. An empty lesson space shows "+" on hover and inverts. A future lesson keeps its class colour and has a dashed border. The current one is inverted, with its colour only behind the class name.

Month days have a solid line above, or a dotted one outside the month. Today's number is inverted. In the week view, a 5px line marks today, and in the small calendar it has an outline. The selected day in the small calendar is inverted. A closed day uses a band, as described under Shapes. A lesson cannot be added from an empty week cell on a closed day.

### Navigation
The sidebar has the same ground as the page and a solid line on its right. From top to bottom, it holds "Scuola Manager" with its arrow, the year and student count, "Vai a" (Ctrl K), and Oggi. Below these are "Didattica", "Valutazione", "Classi e alunni" and "Organizzazione". Links are 30px high, with counts at the right when useful. Hover underlines a page name. The current page is inverted, with text at weight 500. Dotted lines divide the groups, which fold and stay that way.

"Collegamenti" opens the external links. The footer has Google Calendar, the theme, Backup and Esci.

On screens at least 1025px wide, the arrow beside the name (`.sb-arrow#sb-toggle`) closes and opens the menu. The page then uses the full width, and the choice is remembered. When closed (`.nav-mini`), the name, arrow, and year and student count stay in the same place. The account photo also stays, if there is one. "Vai a", all links and icons, and the footer are hidden. There is no icon strip or tooltip. The arrow points the other way, and its accessible name changes between "Chiudi il menu" and "Apri il menu". `aria-expanded` shows whether the menu is open. The title moves right of the name, starting 272px from the window edge. The title line stays at the top while scrolling, so the arrow is always available. At 1024px and below, the drawer and menu button replace this arrow.

"Vai a" uses one field to find pages, classes and students. The selected result is inverted, and class results keep their coloured chips. On phones, the bottom bar covers the five main pages and inverts the current one.

### Modals and messages
Modals are up to 560, 720, 880 or 1040px wide, depending on their content. Where the form has footer actions, they stay visible. With the demo data, all 24 modals and dialogs checked fit without scrolling in a 1350×650px window, but longer content can still scroll. On phones, longer forms scroll without a scrollbar. "Nuovo evento" begins with four types, the selected one inverted. On desktop, its groups are in two columns. Modifica classe and the grade and BES forms also use columns. Form groups have 16px headings and a dotted line. Changing type keeps the same modal, so it does not move again.

Messages and questions use `uiAlert`, `uiConfirm` or `uiChoice`, never the browser's own. Dialogs are up to 480px wide. Errors say what happened and what to do. Technical details, if any, are in a separate 12px line. Error and delete dialogs have the heavy strip. Delete dialogs start with focus on "Annulla". The undo message appears at the bottom right for six seconds. On phones, it fills the width above the bottom bar.

### Motion
Motion shows a change in state or where something comes from. One easing curve is used: `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Control colours** (120ms): text, background and border colours on buttons, pagers, segments, navigation links, filters, search, year tabs, class toggles and event types. Login changes its text and background.
- **Modals and dialogs** (160ms): the box reveals its last 12% downwards, without moving or fading. "Nuovo evento" does not repeat this when its type changes. The blur does not animate.
- **Drawer and menu icon** (160ms): the drawer slides in from the left, and the menu lines turn into a cross. The drawer's visibility uses the same time.
- **Everything else:** chart, register, row, and theme changes have no animation of their own. Theme changes still use the 120ms fade on controls that have it. The menu opens and closes at once, and all its arrows change direction at once. The sticky title line also has no animation.

During the 120ms fade, black and white briefly pass through grey. Class toggles can also pass through shades between their old and new colours. This happens only in the transition, and no resting control uses these shades. When reduced motion is on, `style.css` changes all app transitions and animations to 1ms. Login turns off its button transition.

## Do's and Don'ts

### Do:
- **Do** use `--ink` and `--ground` for the interface, swapped between light and dark. Use colour only for classes, event types, failing grades and grade bars.
- **Do** let only the user change the theme, and redraw visible charts when they do.
- **Do** change `--ink`, `--ground`, `--chev`, `--fail`, `--fail-ink` and `--pass` together on inverted elements, and keep class and event colours the same.
- **Do** get class colours from `clsStyle()`, use `--cls-ink` for text on them, and always show the class name.
- **Do** start every modal at the same height, and make it wide enough to fit without scrolling.
- **Do** show lessons as "Classe - Materia" with the title below.
- **Do** give all event types the same look in each view, with white text on colour. Change only the colour.
- **Do** use a solid line between parts and a dotted line between rows.
- **Do** keep grades plain from 6, outlined in red from 5 to 5,99 and filled red below 5. Keep the red text without an outline where score cells already use it.
- **Do** use green hatching from 6 up and red hatching below 6 in grade charts, with opposite slopes. Explain it in words, and keep the edges of Chart.js bars on whole pixels.
- **Do** show selection by inversion, with the same padding and column widths before and after.
- **Do** keep the menu arrow available when the menu is closed, and the student column fixed when score tables scroll.
- **Do** keep a visible border on empty score and date fields in Verifiche.
- **Do** choose the focus colour from the surface under the outline, especially around or inside inverted elements.
- **Do** give every button, dropdown and single-line field the height `--control`.
- **Do** put words on actions, and give an icon-only button an accessible name.
- **Do** use `uiAlert`, `uiConfirm` or `uiChoice` for messages, with the page blurred behind them.
- **Do** keep all visible text at 12px or larger, and use 16px for form fields on phones.

### Don't:
- **Don't** add grey, transparent text, blended gradients or coloured buttons, menus or general headings. A class name can keep its colour in a heading. Don't add colour as decoration beyond the three login blocks. Hard-edged gradients are only for lines, grade hatching, half-filled to-do squares and simple state marks.
- **Don't** use a class colour without its name, choose it by hand, or say that every class in every year has a unique or permanent colour.
- **Don't** use different symbols, shapes, borders or text styles to tell event types apart.
- **Don't** use red for deadlines, passing grades, delete buttons or other warnings, or green for anything except hatched grade bars.
- **Don't** fill grade bars with a solid colour, or show all the colour swatches before the user opens the choice.
- **Don't** put filled or outlined grade marks on counts. Large failing-grade counts use only red text.
- **Don't** add selection checkboxes to lists, or move text or columns when something is selected.
- **Don't** leave an icon strip when the desktop menu is closed, or show the Verifiche side list when the page area is under 1080px wide.
- **Don't** make any Lezioni view scroll sideways on a phone.
- **Don't** rely on inversion inside another inverted element, because it does not turn back.
- **Don't** use a dashed border as decoration. It means something is not set, available or settled.
- **Don't** add rounded corners, elevation shadows or boxes around whole sections.
- **Don't** add flashing, background animation or chart animation.
- **Don't** use `alert()`, `confirm()` or `prompt()`.
- **Don't** put lines or patterns behind a modal or the drawer, or show a scrollbar inside a modal.

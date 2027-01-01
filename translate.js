/*
 * Questo file gestisce:
 * 1) il widget Google Translate,
 * 2) il cambio di tema in base alla data,
 * 3) il cambio del favicon per eventi speciali.
 *
 * 
 * Come funziona:
 * - `events` è un array di festività (priorità bassa, sovrascrivono il tema default).
 * - `holidays` è un array di eventi (priorità alta, sovrascrivono festività e tema default).
 * - Ogni elemento usa `month` per il mese singolo, e `startDay` + `endDay` per un intervallo di giorni nello stesso mese.
 * - Per un singolo giorno, usa `month` e `day`.
 * - Se la data corrisponde, viene aggiunta la classe CSS al body
 *   (`body.classList.add(event.className)`) e viene aggiornato il favicon.
 * - Priorità: eventi > festività > tema default.
 *
 * 
 * Come aggiungere una nuova festività o evento:
 * 1) Scegli l'array appropriato: `events` per festività (priorità bassa), `holidays` per eventi (priorità alta).
 * 2) Aggiungi un nuovo oggetto:
 *      {
 *          id: 'nome-evento',
 *          month: 3, // mese (1-12)
 *          day: 1, // singolo giorno (opzionale se intervallo)
 *          startDay: 1, // inizio intervallo giorni (opzionale)
 *          endDay: 3, // fine intervallo giorni (opzionale)
 *          className: 'nome-evento',
 *          iconPath: 'images/icons/nome-evento/favicon.ico'
 *      }
 *
 * 2) in `style.css`, aggiungi gli stili per:
 * Nota: il tema normale rimane definito in `body::before` e `body`. Il tema evento deve sovrascriverlo con `body.nome-evento::before` e classi specifiche, in modo che il layout standard resti disponibile nei giorni normali. esempi: body.nome-evento header
 *      body.nome-evento::before
 *      body.nome-evento::after
 *      body.nome-evento header
 *      body.nome-evento nav a
 *      body.nome-evento .tag-filter
 *      ... ecc.
 *
 *
 * 3) se vuoi un comportamento JavaScript extra per l'evento,
 *    modifica la funzione `applySiteTheme()` e aggiungi un controllo su `event.id`.
 *
 * Note sul favicon:
 * - Se `iconPath` è impostato, il codice userà quel file.
 * - Puoi usare un `.ico` o uno `.png` sotto la cartella `images/icons`.
 *
 * Esempio rapido di un nuovo evento:
 * {
 *     id: 'halloween',
 *     month: 10,
 *     day: 31,
 *     className: 'halloween',
 *     iconPath: 'images/icons/favicon-halloween.ico'
 * }
 *
 * Importante:
 * - `month` va da 1 (gennaio) a 12 (dicembre).
 * - `className` deve essere usato anche nel CSS.
 * - Non serve cambiare il codice HTML delle pagine perché `translate.js`
 *   viene eseguito su tutte le pagine che lo importano.
 */

// Funzione per caricare e inizializzare il widget di Google Translate
function loadTranslateWidget() {
    if (document.body.classList.contains('maintenance-page')) {
        return;
    }

    if (document.getElementById('google_translate_element') || document.querySelector('script[src*="translate.google.com/translate_a/element.js"]')) {
        return;
    }

    // Crea e configura il container per il widget
    const googleDiv = document.createElement('div');
    googleDiv.id = 'google_translate_element';
    googleDiv.style.position = 'absolute';'fixed';
    googleDiv.style.top = '1.25rem';
    googleDiv.style.right = '4.25rem';
    googleDiv.style.zIndex = '1000';
    
    // Definizione degli stili personalizzati per il widget
    const style = document.createElement('style');
    style.textContent = `
        /* Stile del contenitore principale */
        .goog-te-gadget {
            position: relative;
            background-color: #2d2d2d;
            border-radius: 4px;
            padding: 8px;
            font-family: 'Minecraft', Arial, sans-serif !important;
            border: none;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            color: #ffffff !important;
        }

        /* Stili per il selettore della lingua */
        .goog-te-gadget-simple {
            background-color: transparent !important;
            border: none !important;
            padding: 0 !important;
        }

        /* Stili per il testo nel widget */
        .goog-te-gadget span, .goog-te-gadget-simple span {
            color: #ffffff !important;
            font-family: 'Minecraft', Arial, sans-serif !important;
        }

        /* Personalizzazione del menu a tendina */
        .goog-te-combo {
            background-color: #2d2d2d !important;
            color: #ffffff !important;
            border: none !important;
            padding: 8px 12px !important;
            font-family: 'Minecraft', Arial, sans-serif !important;
            cursor: pointer !important;
            border-radius: 4px !important;
            outline: none !important;
            width: 200px !important;
        }

        /* Effetto hover sul menu */
        .goog-te-combo:hover {
            background-color: #3d3d3d !important;
        }

        /* Stile delle opzioni nel menu */
        .goog-te-combo option {
            background-color: #1a1a1a !important;
            color: #ffffff !important;
            padding: 12px 16px !important;
            line-height: 2 !important;
            min-height: 30px !important;
            display: block !important;
            max-height: 300px !important;
        }

        /* Personalizzazione della freccia del menu a tendina */
        select.goog-te-combo {
            -webkit-appearance: none !important;
            -moz-appearance: none !important;
            appearance: none !important;
            background-image: url('data:image/svg+xml;utf8,<svg fill="%23ffffff" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M7 10l5 5 5-5z"/></svg>') !important;
            background-repeat: no-repeat !important;
            background-position: right 8px center !important;
            padding-right: 30px !important;
        }

        /* Nasconde elementi indesiderati di Google Translate */
        .goog-te-banner-frame,
        .goog-logo-link,
        .skiptranslate iframe {
            display: none !important;
        }

        .goog-te-gadget {
            width: 44px !important;
            height: 44px !important;
            box-sizing: border-box !important;
            margin: 0 !important;
            padding: 0 !important;
            display: grid !important;
            place-items: center !important;
            border: 2px solid #454545 !important;
            border-radius: 8px !important;
            background-color: #2d2d2d !important;
            background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='%23fff' d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.92 9H15.9a15.9 15.9 0 0 0-1.32-6.01A8.02 8.02 0 0 1 18.92 11zM12 4.02c1.12 1.25 1.91 3.53 2.16 6H9.84c.25-2.47 1.04-4.75 2.16-6zM5.08 13h3.02c.14 2.24.61 4.29 1.32 6.01A8.02 8.02 0 0 1 5.08 13zm3.02-2H5.08a8.02 8.02 0 0 1 4.34-6.01A15.9 15.9 0 0 0 8.1 11zm1.74 2h4.32c-.25 2.47-1.04 4.75-2.16 6-1.12-1.25-1.91-3.53-2.16-6zm4.58 4.01A15.9 15.9 0 0 0 15.9 13h3.02a8.02 8.02 0 0 1-4.58 4.01z'/%3E%3C/svg%3E") !important;
            background-repeat: no-repeat !important;
            background-position: center !important;
            background-size: 26px 26px !important;
            box-shadow: none !important;
        }

        .goog-te-gadget:hover,
        .goog-te-gadget:active,
        .goog-te-gadget:focus-within {
            color: #ffffff !important;
            background-color: #174ea5 !important;
            border-color: #4b8bf3 !important;
        }

        .goog-te-gadget-simple {
            width: 44px !important;
            height: 44px !important;
            position: relative !important;
            display: block !important;
        }

        .goog-te-gadget-simple span,
        .goog-te-gadget-simple img,
        .goog-te-gadget > span,
        .goog-te-gadget > img {
            display: none !important;
        }

        .goog-te-combo {
            position: absolute !important;
            inset: 0 !important;
            width: 44px !important;
            height: 44px !important;
            min-height: 44px !important;
            margin: 0 !important;
            padding: 0 !important;
            opacity: 0 !important;
            cursor: pointer !important;
        }

        @media (max-width: 768px) {
            #google_translate_element {
                top: 0.75rem !important;
                right: 3.75rem !important;
                width: 44px !important;
                height: 44px !important;
                margin: 0 !important;
                box-sizing: border-box !important;
            }
        }
    `;
    
    // Aggiunge gli stili e il container al documento
    document.head.appendChild(style);
    document.body.appendChild(googleDiv);

    // Carica lo script di Google Translate
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.body.appendChild(script);
}

// Lista delle festività (priorità alta, sovrascrivono eventi (events) e tema default). hanno priorità massima e sovrascrivono tutto.
const holidays = [
    
    // Prossimo aggiornamento di Minecraft. Marketing per lo sfondo.
    {
        id: 'coming-update',
        month: 11,
        startDay: 1,
        endDay: 31,
        className: 'coming-update',
        iconPath: 'images/icons/coming-update/favicon.ico'
    },

    // Capodanno: 31 dicembre e 1 gennaio.
    {
        id: 'new-year',
        month: 12,
        day: 31,
        className: 'new-year'
    },
    {
        id: 'new-year',
        month: 1,
        startDay: 1,
        endDay: 2,
        className: 'new-year'
    },

    // Christmas
    {
        id: 'christmas',
        month: 12,
        startDay: 24,
        endDay: 26,
        className: 'christmas',
        iconPath: 'images/icons/christmas/favicon-christmas.ico'
    },
    
    // April Fools'
    {
        id: 'april-fools',
        month: 4,
        startDay: 1,
        endDay: 3,
        className: 'april-fools',
        iconPath: 'images/icons/april_fools/favicon.ico'
    },

    // Halloween
    {
        id: 'halloween',
        month: 10,
        startDay: 30,
        endDay: 31,
        className: 'halloween'
    },
    
    // Compleanno Voidblock
    {
        id: 'voidblock-birthday',
        month: 11,
        startDay: 22,
        endDay: 24,
        className: 'voidblock-birthday',
        iconPath: 'images/icons/voidblock-birthday/favicon.ico'
    },

    // Compleanno di Minecraft
    {
        id: 'mc-birthday',
        month: 5,
        startDay: 13,
        endDay: 17,
        className: 'mc-birthday',
        iconPath: 'images/icons/mc-birthday/favicon.ico'
    }
];

// Lista degli eventi stagionali (priorità bassa, sovrascrivono il tema default).
// Generata in modo dinamico per evitare duplicati e correggere i range di mesi con lunghezza diversa.
const SEASONAL_MONTHS = [
    { label: 'gennaio', month: 1 },
    { label: 'febbraio', month: 2 },
    { label: 'marzo', month: 3 },
    { label: 'aprile', month: 4 },
    { label: 'maggio', month: 5 },
    { label: 'giugno', month: 6 },
    { label: 'luglio', month: 7 },
    { label: 'agosto', month: 8 },
    { label: 'settembre', month: 9 },
    { label: 'ottobre', month: 10 },
    { label: 'novembre', month: 11 },
    { label: 'dicembre', month: 12 }
];

function getMonthLastDay(month, year) {
    return new Date(year, month, 0).getDate();
}

const MAX_SEASON_DAY = 31;

function createSeasonalEvents() {
    return SEASONAL_MONTHS.flatMap(({ label, month }) => {
        const lastDay = getMonthLastDay(month, new Date().getFullYear());
        const firstRange = month === 1
            ? { startDay: 5, endDay: 15 }
            : { startDay: 1, endDay: Math.min(15, lastDay, MAX_SEASON_DAY) };

        return [
            {
                id: `${label}1-seasons`,
                month,
                startDay: firstRange.startDay,
                endDay: firstRange.endDay,
                className: `${label}1-seasons`,
                iconPath: 'images/icons/favicon.ico'
            },
            {
                id: `${label}2-seasons`,
                month,
                startDay: 16,
                endDay: Math.min(lastDay, MAX_SEASON_DAY),
                className: `${label}2-seasons`,
                iconPath: 'images/icons/favicon.ico'
            }
        ];
    });
}

const events = createSeasonalEvents();

// Template (può essere usato per aggiungere altri eventi o festività)
const template_dummy = { // NON USARE, SERVE SOLO COME SEPARATORE. aggiungere in const holidays/events
        id: 'template', // id univoco per identificare l'evento/festività
        month: 3, // mese (1 = gennaio, 2 = febbraio, ..., 12 = dicembre)
        day: 1, // giorno singolo (usa solo questo per eventi di un giorno)
        startDay: 24, // inizio intervallo giorni
        endDay: 26, // fine intervallo giorni
        className: 'template', // classe CSS da aggiungere al body (devi creare stili in style.css in uno custom)
        iconPath: 'images/icons/festivita/favicon.ico' // percorso al favicon (crea cartella e file .ico)
};

function isTodayInEventRange(event, today) {
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    // Se ha un singolo giorno
    if (typeof event.day === 'number') {
        return event.month === currentMonth && event.day === currentDay;
    }

    // Se ha un intervallo di giorni nello stesso mese
    if (typeof event.startDay === 'number' && typeof event.endDay === 'number') {
        return event.month === currentMonth && currentDay >= event.startDay && currentDay <= event.endDay;
    }

    return false;
}

// Prima controlla se c'è un evento attivo (priorità alta).
// Se non c'è, controlla se c'è una festività attiva (priorità bassa).
// Se niente, restituisce null e rimane il tema default.
function getTodayThemeEvent() {

    // TEST: forza data (commenta questa riga per disabilitare)
    // Per testare una data: Date usa i mesi JavaScript da 0 a 11.
    // const today = new Date(2026, 0, 1); // anno, mese JavaScript (0 = gennaio), giorno
    const today = new Date(); // usa questa per produzione
    
    // Prima cerca nelle festività (priorità alta)
    const activeEvent = holidays.find(event => isTodayInEventRange(event, today));
    if (activeEvent) return activeEvent;
    
    // Poi cerca negli eventi (priorità bassa)
    const activeHoliday = events.find(holiday => isTodayInEventRange(holiday, today));
    if (activeHoliday) return activeHoliday;
    
    return null;
}

function updateFaviconForEvent(event) {
    // Se troviamo il tag favicon e l'evento ha un icona dedicata,
    // la usiamo. Altrimenti manteniamo l'icona normale
    const icon = document.querySelector('link[rel~="icon"], link[rel="shortcut icon"]');
    if (!icon || !event) return;

    if (event.iconPath) {
        icon.type = 'image/x-icon';
        icon.href = event.iconPath;
        return;
    }

    // Se non è specificato un favicon evento, conserva quello di default già definito nel <head>.
    return;
}

// Crea i coriandoli condivisi tra i temi che li utilizzano.
function createConfettiOverlay(className, colors, count, getDelay, getDuration) {
    const overlay = document.createElement('div');
    overlay.className = className;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('span');
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.top = `${-10 - Math.random() * 10}%`;
        piece.style.width = `${6 + Math.random() * 10}px`;
        piece.style.height = piece.style.width;
        piece.style.backgroundColor = colors[i % colors.length];
        piece.style.animationDelay = getDelay();
        piece.style.animationDuration = getDuration();
        piece.style.opacity = `${0.8 + Math.random() * 0.2}`;
        overlay.appendChild(piece);
    }

    document.body.appendChild(overlay);
    return overlay;
}

// Mantiene i coriandoli attivi durante il Pesce d'Aprile.
function launchAprilFoolsConfetti() {
    createConfettiOverlay(
        'april-fools-confetti',
        ['#ffeb3b', '#ff4081', '#40c4ff', '#76ff03', '#ffffff'],
        36,
        () => `${-Math.random() * 5}s`,
        () => `${3 + Math.random() * 3}s`
    );
}

// Sostituisci # con la destinazione scelta per il link del Lucky Block.
const APRIL_FOOLS_LUCK_BLOCK_URL = '#';

// Mantiene i coriandoli attivi durante il compleanno di Voidblock.
function launchVoidblockBirthdayConfetti() {
    createConfettiOverlay(
        'voidblock-birthday-confetti',
        ['#39d353', '#39c5ff', '#7cff8b', '#8be9ff', '#ffffff'],
        36,
        () => `${-Math.random() * 5}s`,
        () => `${3 + Math.random() * 3}s`
    );
}

// Mantiene i coriandoli attivi durante il Capodanno.
function launchNewYearConfetti() {
    createConfettiOverlay(
        'new-year-confetti',
        ['#ffd76a', '#ffffff', '#40c4ff', '#ff4081', '#76ff03'],
        36,
        () => `${-Math.random() * 5}s`,
        () => `${3 + Math.random() * 3}s`
    );
}

// Mostra stalattiti prima di avviare la nevicata natalizia.
function launchChristmasIcicles() {
    const overlay = document.createElement('div');
    overlay.className = 'christmas-icicles';

    const icicleCount = 24;
    for (let i = 0; i < icicleCount; i++) {
        const icicle = document.createElement('span');
        icicle.className = 'christmas-icicle';
        icicle.style.left = `${(i / icicleCount) * 100 + Math.random() * (100 / icicleCount)}%`;
        icicle.style.setProperty('--icicle-width', `${5 + Math.random() * 6}px`);
        icicle.style.setProperty('--icicle-height', `${10 + Math.random() * 20}px`);
        icicle.style.setProperty('--icicle-delay', `${Math.random() * 0.7}s`);
        overlay.appendChild(icicle);
    }

    document.body.appendChild(overlay);
    window.setTimeout(launchChristmasSnow, 2300);
}

// Crea un effetto neve esclusivo per il Natale.
function launchChristmasSnow() {
    const overlay = document.createElement('div');
    overlay.className = 'christmas-snow';

    for (let i = 0; i < 60; i++) {
        const snowflake = document.createElement('span');
        snowflake.className = 'christmas-snowflake';
        snowflake.style.left = `${Math.random() * 100}%`;
        snowflake.style.width = `${4 + Math.random() * 6}px`;
        snowflake.style.height = snowflake.style.width;
        snowflake.style.opacity = `${0.5 + Math.random() * 0.5}`;
        snowflake.style.animationDelay = `${Math.random() * 10}s`;
        snowflake.style.animationDuration = `${8 + Math.random() * 6}s`;
        overlay.appendChild(snowflake);
    }

    document.body.appendChild(overlay);
}

// Applica il tema del sito in base alla data odierna, se c'è un evento corrispondente.
// Questa funzione viene chiamata al caricamento della pagina.
// Aggiunge la classe CSS al body, cambia il favicon e lancia effetti speciali.
function applySiteTheme() {
    // Cerca un evento che corrisponda alla data odierna.
    const event = getTodayThemeEvent();
    if (!event) return;

    // Applica la classe CSS dell'evento al body e aggiorna il favicon.
    document.body.classList.add(event.className);
    updateFaviconForEvent(event);

    // Aggiungi effetti speciali per eventi specifici.
    if (event.id === 'april-fools') {
        const title = document.querySelector('header h1');
        if (title) {
            const luckBlock = document.createElement('a');
            luckBlock.className = 'april-fools-luck-block';
            luckBlock.href = APRIL_FOOLS_LUCK_BLOCK_URL;
            luckBlock.setAttribute('aria-label', 'Lucky Block del Pesce d’Aprile');
            title.insertAdjacentElement('afterend', luckBlock);
        }
        launchAprilFoolsConfetti();
    }
    if (event.id === 'halloween') {
        const title = document.querySelector('header h1');
        if (title) {
            const pumpkin = document.createElement('span');
            pumpkin.className = 'halloween-pumpkin';
            pumpkin.setAttribute('role', 'img');
            pumpkin.setAttribute('aria-label', 'Zucca di Minecraft');
            title.insertAdjacentElement('afterend', pumpkin);
        }
    }
    if (event.id === 'mc-birthday') {
        const title = document.querySelector('header h1');
        if (title) {
            const subtitle = document.createElement('a');
            subtitle.className = 'mc-birthday-subtitle';
            subtitle.href = 'https://www.minecraft.net/';
            subtitle.target = '_blank';
            subtitle.rel = 'noopener noreferrer';
            subtitle.setAttribute('aria-label', 'Creeper');
            title.insertAdjacentElement('afterend', subtitle);
        }
    }
    if (event.id === 'voidblock-birthday') {
        const title = document.querySelector('header h1');
        if (title) {
            const greeting = document.createElement('span');
            greeting.className = 'voidblock-birthday-greeting';
            greeting.textContent = 'Happy Birthday! ';

            const voidName = document.createElement('span');
            voidName.className = 'voidblock-birthday-void';
            voidName.textContent = 'Void';

            const blockName = document.createElement('span');
            blockName.className = 'voidblock-birthday-block';
            blockName.textContent = 'Block!';

            title.replaceChildren(greeting, voidName, blockName);

            const birthday = new Date();
            const anniversary = new Date(birthday.getFullYear(), 10, 23);
            // L'età aumenta soltanto il 23 novembre.
            const years = birthday.getFullYear() - 2020 - (birthday < anniversary ? 1 : 0);
            const subtitle = document.createElement('p');
            subtitle.className = 'voidblock-birthday-subtitle';

            const ageNumber = document.createElement('span');
            ageNumber.className = 'voidblock-birthday-age';
            ageNumber.textContent = `${years} `;

            const yearsLabel = document.createElement('span');
            yearsLabel.className = 'voidblock-birthday-years';
            yearsLabel.textContent = 'Years ';

            const oldLabel = document.createElement('span');
            oldLabel.className = 'voidblock-birthday-old';
            oldLabel.textContent = 'Old!!!';

            subtitle.replaceChildren(ageNumber, yearsLabel, oldLabel);
            title.insertAdjacentElement('afterend', subtitle);

            // Ogni riga descrive un livello dell'isola; i simboli indicano il tipo di blocco.
            const islandPixels = [
                '....L....',
                '...LLL...',
                '....T....',
                '....T....',
                '.GGGGGGG.',
                '..DDDDD..',
                '...DDD...',
                '....S....'
            ];
            const pixelTypes = {
                L: 'leaves',
                T: 'trunk',
                G: 'grass',
                D: 'dirt',
                S: 'stone'
            };
            const island = document.createElement('a');
            island.className = 'voidblock-birthday-island';
            island.href = 'https://modrinth.com/datapack/voidblock-portable';
            island.setAttribute('aria-label', 'Visita Voidblock su CurseForge');

            for (const row of islandPixels) {
                for (const pixel of row) {
                    const block = document.createElement('span');
                    block.className = pixel === '.'
                        ? 'voidblock-birthday-island-empty'
                        : `voidblock-birthday-island-pixel voidblock-birthday-island-${pixelTypes[pixel]}`;
                    island.appendChild(block);
                }
            }

            subtitle.insertAdjacentElement('afterend', island);
        }
        launchVoidblockBirthdayConfetti();
    }
    if (event.id === 'christmas') {
        const title = document.querySelector('header h1');
        if (title) {
            const titleContent = title.querySelector('a') || title;
            const merry = document.createElement('span');
            merry.className = 'christmas-title-red';
            merry.textContent = 'Merry ';

            const christmas = document.createElement('span');
            christmas.className = 'christmas-title-green';
            christmas.textContent = 'Christmas!';

            titleContent.replaceChildren(merry, christmas);

            const snowman = document.createElement('div');
            snowman.className = 'christmas-snowman';
            snowman.setAttribute('role', 'img');
            snowman.setAttribute('aria-label', 'Pupazzo di neve');
            title.insertAdjacentElement('afterend', snowman);
        }
        launchChristmasIcicles();
    }
    if (event.id === 'new-year') {
        const title = document.querySelector('header h1');
        if (title) {
            title.replaceChildren(document.createTextNode('Happy New Year!'));

            const year = document.createElement('p');
            year.className = 'new-year-year';
            year.textContent = String(new Date().getFullYear());
            title.insertAdjacentElement('afterend', year);
        }
        launchNewYearConfetti();
    }
}

// Callback richiesta da Google Translate per inizializzare il widget.
window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({
        pageLanguage: 'it',
        layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
        autoDisplay: false,
        gaTrack: false
    }, 'google_translate_element');
};

// Al caricamento della pagina, applica il tema evento (se c'è) e poi carica il widget di traduzione.
document.addEventListener('DOMContentLoaded', function() {
    applySiteTheme();
    loadTranslateWidget();
});

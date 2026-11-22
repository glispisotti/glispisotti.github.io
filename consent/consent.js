/* =========================================================
   SPISOTTI CONSENT

   Gestione consensi per servizi esterni
========================================================= */

(function () {

    "use strict";


    /* =====================================================
       CONFIGURAZIONE GENERALE
    ===================================================== */

    const STORAGE_KEY = "spisottiConsent";


    /*
       Catalogo generale dei servizi che
       Spisotti Consent è in grado di gestire.
    */

    const SERVICES = {

        youtube: {
            name: "YouTube",
            category: "external",
            description: "Video incorporati da YouTube"
        },

        googlemaps: {
            name: "Google Maps",
            category: "external",
            description: "Mappe interattive fornite da Google Maps"
        },

        brevo: {
            name: "Brevo",
            category: "external",
            description: "Modulo di iscrizione alla newsletter"
        },

        supabase: {
            name: "Supabase (Salvataggio partita)",
            category: "functional",
            description: "Memorizzazione nel browser del codice alfanumerico per il recupero dei progressi"
        }

    };


    /* =====================================================
       CONFIGURAZIONE DEL SITO
    ===================================================== */

    /*
       Il sito deve dichiarare i servizi utilizzati PRIMA
       di caricare consent.js.

       Esempio:

       window.SpisottiConsentConfig = {
           version: 1,
           services: [
               "youtube"
           ]
       };
    */

    const CONFIG =
        window.SpisottiConsentConfig || {};


    const CONFIG_VERSION =
        CONFIG.version || 1;

    const SUPABASE_GAME_KEY =
        CONFIG.supabaseStorageKey || null;

    const SUPABASE_GAME_PREFIX =
        CONFIG.supabaseStoragePrefix ||
        (SUPABASE_GAME_KEY && SUPABASE_GAME_KEY.includes(".")
            ? SUPABASE_GAME_KEY.split(".")[0] + "."
            : null);

    const ACTIVE_SERVICES =
        Array.isArray(CONFIG.services)
            ? CONFIG.services
            : [];

    const PRIVACY_URL =
        CONFIG.privacyUrl || "/privacy.html";


    /* =====================================================
       LETTURA CONSENSI
    ===================================================== */

    function getConsent() {

        const saved =
            localStorage.getItem(
                STORAGE_KEY
            );


        if (!saved) {
            return {};
        }


        try {

            const consent =
                JSON.parse(saved);


            /*
               Vecchio formato:
               mancano timestamp o versione.

               Non possiamo sapere quando sia stata
               effettuata la scelta, quindi viene
               considerata non più valida.
            */

            if (
                !consent._timestamp ||
                consent._version === undefined
            ) {

                localStorage.removeItem(
                    STORAGE_KEY
                );

                return {};

            }


            /*
               La configurazione del sito è cambiata.
            */

            if (
                consent._version !==
                CONFIG_VERSION
            ) {

                localStorage.removeItem(
                    STORAGE_KEY
                );

                return {};

            }


            /*
               Calcola la scadenza:
               6 mesi di calendario dalla scelta.
            */

            const consentDate =
                new Date(
                    consent._timestamp
                );


            const expirationDate =
                new Date(
                    consentDate
                );


            expirationDate.setMonth(
                expirationDate.getMonth() + 6
            );


            /*
               Consenso scaduto.
            */

            if (
                new Date() >=
                expirationDate
            ) {

                localStorage.removeItem(
                    STORAGE_KEY
                );

                clearSupabaseGameStorage();

                return {};

            }


            return consent;


        } catch (error) {

            console.warn(
                "Spisotti Consent: impossibile leggere i consensi salvati.",
                error
            );


            localStorage.removeItem(
                STORAGE_KEY
            );


            return {};

        }

    }


    /* =====================================================
       SALVATAGGIO CONSENSI
    ===================================================== */

    function saveConsent(consent) {

        consent._timestamp =
            Date.now();


        consent._version =
            CONFIG_VERSION;


        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(consent)
        );


        /*
           Se Supabase non è autorizzato (es. revocato
           dal pannello preferenze o con "Rifiuta tutto"),
           rimuove subito il codice partita dal localStorage.
        */

        if (consent.supabase !== true) {
            clearSupabaseGameStorage();
        }

    }


    /* =====================================================
       CONSENSO SINGOLO SERVIZIO
    ===================================================== */

    function getServiceConsent(service) {

        const consent =
            getConsent();


        if (!(service in consent)) {
            return null;
        }


        return consent[service] === true;

    }


    function hasConsent(service) {

        return (
            getServiceConsent(service) === true
        );

    }


    function setConsent(
        service,
        value
    ) {

        const consent =
            getConsent();


        consent[service] =
            value === true;


        saveConsent(consent);

    }


    /* =====================================================
       CONTROLLO CONSENSI MANCANTI
    ===================================================== */

    function hasMissingConsent() {

        return ACTIVE_SERVICES.some(
            function (service) {

                const serviceInfo =
                    SERVICES[service];

                if (
                    serviceInfo &&
                    serviceInfo.category === "functional"
                ) {
                    return false;
                }

                return (
                    getServiceConsent(service) === null
                );

            }
        );

    }

    /* =====================================================
       SUPABASE (SALVATAGGIO PARTITA)
    ===================================================== */

    function handleSupabaseSave(options) {

        const settings =
            options || {};

        const container =
            settings.container || null;

        const gameCode =
            settings.code || "";

        const onSave =
            typeof settings.onSave === "function"
                ? settings.onSave
                : function () {};

        const onSkip =
            typeof settings.onSkip === "function"
                ? settings.onSkip
                : function () {};

        const currentStatus =
            getServiceConsent("supabase");

        /*
           Già autorizzato in precedenza:
           salva subito senza richiedere.
        */

        if (currentStatus === true) {

            if (SUPABASE_GAME_KEY && gameCode) {
                localStorage.setItem(
                    SUPABASE_GAME_KEY,
                    gameCode
                );
            }

            onSave(gameCode);
            return;

        }

        /*
           Già rifiutato in precedenza:
           non salva e non richiede per 6 mesi.
        */

        if (currentStatus === false) {

            clearSupabaseGameStorage();
            onSkip(gameCode);
            return;

        }

        /*
           Prima scelta (o scelta scaduta dopo 6 mesi):
           mostra il riquadro informativo.
        */

        if (!container) {
            console.warn(
                "Spisotti Consent: contenitore Supabase non trovato."
            );
            return;
        }

        container.innerHTML = `

            <div class="spisotti-consent-placeholder">

                <p>
                    Alla generazione del personaggio viene creato un codice
                    alfanumerico (oppure puoi sceglierlo tu secondo le
                    modalità indicate sul sito) per recuperare i progressi
                    salvati su <strong>Supabase</strong>.
                </p>

                <p>
                    Puoi annotarti il codice e impedire il salvataggio nel
                    <code>localStorage</code> del browser: il recupero della
                    partita funzionerà comunque inserendo il codice manualmente.
                    Se scegli di non salvarlo, la scelta resterà definitiva
                    per i <strong>6 mesi successivi</strong>.
                </p>

                <div class="spisotti-consent-warning">
                    <strong>Attenzione:</strong> non essendoci raccolta di dati
                    personali, <strong>se perdi il codice l'account non sarà
                    in alcun modo recuperabile</strong>.
                </div>

                <div class="spisotti-consent-placeholder-actions">

                    <button
                        type="button"
                        class="spisotti-consent-content-button
                               spisotti-consent-supabase-allow">

                        Salva codice nel browser

                    </button>

                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-secondary
                               spisotti-consent-supabase-reject">

                        Non salvare (me lo segno)

                    </button>

                </div>

            </div>

        `;

        container
            .querySelector(".spisotti-consent-supabase-allow")
            .addEventListener("click", function () {

                setConsent("supabase", true);

                if (SUPABASE_GAME_KEY && gameCode) {
                    localStorage.setItem(
                        SUPABASE_GAME_KEY,
                        gameCode
                    );
                }

                container.innerHTML = "";
                onSave(gameCode);

            });

        container
            .querySelector(".spisotti-consent-supabase-reject")
            .addEventListener("click", function () {

                setConsent("supabase", false);
                clearSupabaseGameStorage();

                container.innerHTML = "";
                onSkip(gameCode);

            });

    }

    /* =====================================================
       CANCELLA I DATI SU LOCALSTARAGE SE SI TOLGONO I CONSENSI A SUPABASE
    ===================================================== */    

    function clearSupabaseGameStorage() {

        if (SUPABASE_GAME_KEY) {
            localStorage.removeItem(
                SUPABASE_GAME_KEY
            );
        }

        if (SUPABASE_GAME_PREFIX) {
            Object.keys(localStorage).forEach(function (key) {
                if (key.startsWith(SUPABASE_GAME_PREFIX)) {
                    localStorage.removeItem(key);
                }
            });
        }

    }


    /* =====================================================
       ACCETTA TUTTO
    ===================================================== */

    function acceptAll() {

        const consent =
            getConsent();


        ACTIVE_SERVICES.forEach(
            function (service) {

                consent[service] = true;

            }
        );


        saveConsent(consent);

        /*
            Attiva subito Brevo se presente
            nella pagina.
        */

        if (
            ACTIVE_SERVICES.includes("brevo")
        ) {
            loadBrevo();
        }

    }


    /* =====================================================
       RIFIUTA TUTTO
    ===================================================== */

    function rejectAll() {

        const consent =
            getConsent();


        ACTIVE_SERVICES.forEach(
            function (service) {

                consent[service] = false;

            }
        );


        saveConsent(consent);

    }


    /* =====================================================
       YOUTUBE
    ===================================================== */

    function loadYouTube(
        video,
        videoId
    ) {

        const iframe =
            document.createElement(
                "iframe"
            );


        iframe.src =
            "https://www.youtube-nocookie.com/embed/" +
            videoId +
            "?autoplay=1";


        iframe.title =
            "Video YouTube";


        iframe.allow =
            "accelerometer; autoplay; clipboard-write; " +
            "encrypted-media; gyroscope; picture-in-picture; web-share";


        iframe.referrerPolicy =
            "strict-origin-when-cross-origin";


        iframe.allowFullscreen =
            true;


        video.innerHTML =
            "";


        video.appendChild(
            iframe
        );

    }


    function showYouTubeConsent(
        video,
        videoId
    ) {

        video.innerHTML = `

            <div
                class="spisotti-consent-placeholder">

                <p>
                    Per visualizzare questo video è necessario
                    consentire il caricamento di contenuti da YouTube.
                </p>

                <button
                    type="button"
                    class="spisotti-consent-content-button
                           spisotti-consent-allow-youtube">

                    Consenti YouTube e riproduci

                </button>

            </div>

        `;


        const allowButton =
            video.querySelector(
                ".spisotti-consent-allow-youtube"
            );


        allowButton.addEventListener(
            "click",
            function () {

                setConsent(
                    "youtube",
                    true
                );


                loadYouTube(
                    video,
                    videoId
                );

            }
        );

    }


    function initYouTube() {

        if (
            !ACTIVE_SERVICES.includes(
                "youtube"
            )
        ) {
            return;
        }


        const videos =
            document.querySelectorAll(
                ".spisotti-consent-youtube"
            );


        videos.forEach(
            function (video) {

                const videoId =
                    video.dataset.video;


                if (!videoId) {

                    console.warn(
                        "Spisotti Consent: video YouTube senza data-video."
                    );

                    return;

                }


                const button =
                    video.querySelector(
                        "button"
                    );


                if (!button) {
                    return;
                }


                button.addEventListener(
                    "click",
                    function () {

                        if (
                            hasConsent(
                                "youtube"
                            )
                        ) {

                            loadYouTube(
                                video,
                                videoId
                            );

                        } else {

                            showYouTubeConsent(
                                video,
                                videoId
                            );

                        }

                    }
                );

            }
        );

    }


    /* =====================================================
    GOOGLE MAPS
    ===================================================== */

    function loadGoogleMaps(
        map,
        mapUrl
    ) {

        const iframe =
            document.createElement(
                "iframe"
            );


        iframe.src =
            mapUrl;


        iframe.title =
            "Google Maps";


        iframe.loading =
            "lazy";


        iframe.referrerPolicy =
            "no-referrer-when-downgrade";


        iframe.allowFullscreen =
            true;


        map.innerHTML =
            "";


        map.appendChild(
            iframe
        );

    }


    function showGoogleMapsConsent(
        map,
        mapUrl
    ) {

        map.innerHTML = `

            <div
                class="spisotti-consent-placeholder">

                <p>
                    Per visualizzare questa mappa è necessario
                    consentire il caricamento di contenuti da Google Maps.
                </p>

                <button
                    type="button"
                    class="spisotti-consent-content-button
                        spisotti-consent-allow-googlemaps">

                    Consenti Google Maps e visualizza

                </button>

            </div>

        `;


        const allowButton =
            map.querySelector(
                ".spisotti-consent-allow-googlemaps"
            );


        allowButton.addEventListener(
            "click",
            function () {

                setConsent(
                    "googlemaps",
                    true
                );


                loadGoogleMaps(
                    map,
                    mapUrl
                );

            }
        );

    }


    function initGoogleMaps() {

        if (
            !ACTIVE_SERVICES.includes(
                "googlemaps"
            )
        ) {
            return;
        }


        const maps =
            document.querySelectorAll(
                ".spisotti-consent-googlemaps"
            );


        maps.forEach(
            function (map) {

                const mapUrl =
                    map.dataset.map;


                if (!mapUrl) {

                    console.warn(
                        "Spisotti Consent: mappa Google Maps senza data-map."
                    );

                    return;

                }


                const button =
                    map.querySelector(
                        "button"
                    );


                if (!button) {
                    return;
                }


                button.addEventListener(
                    "click",
                    function () {

                        if (
                            hasConsent(
                                "googlemaps"
                            )
                        ) {

                            loadGoogleMaps(
                                map,
                                mapUrl
                            );

                        } else {

                            showGoogleMapsConsent(
                                map,
                                mapUrl
                            );

                        }

                    }
                );

            }
        );

    }

    /* =====================================================
    BREVO
    ===================================================== */

    function loadBrevo() {

        const fakeModule =
            document.querySelector(
                ".spisotti-consent-brevo"
            );

        const template =
            document.getElementById(
                "spisotti-consent-brevo-template"
            );

        if (!template) {
            console.warn(
                "Spisotti Consent: template Brevo non trovato."
            );
            return;
        }

        /*
        Evita di caricare il modulo più volte.
        */

        if (
            document.getElementById(
                "spisotti-consent-brevo-real"
            )
        ) {
            return;
        }

        /*
            Carica il CSS di Brevo
            solo dopo il consenso.
        */

        if (
            !document.getElementById(
                "spisotti-consent-brevo-css"
            )
        ) {

            const brevoCss =
                document.createElement("link");

            brevoCss.id =
                "spisotti-consent-brevo-css";

            brevoCss.rel =
                "stylesheet";

            brevoCss.href =
                "https://sibforms.com/forms/end-form/build/sib-styles.css";

            document.head.appendChild(
                brevoCss
            );

        }

        /*
        Crea il contenitore del modulo reale.
        */

        const realModule =
            document.createElement("div");

        realModule.id =
            "spisotti-consent-brevo-real";

        /*
        Copia il contenuto del template.
        */

        realModule.appendChild(
            template.content.cloneNode(true)
        );

        /*
        Inserisce il modulo reale
        subito dopo il facsimile.
        */

        if (fakeModule) {

            /*
                Sostituisce il facsimile con
                il modulo Brevo reale.
            */

            fakeModule.replaceWith(
                realModule
            );

        } else {

            template.insertAdjacentElement(
                "beforebegin",
                realModule
            );

        }

        /*
            Carica lo script principale di Brevo
            solo dopo il consenso.
        */

        if (
            !document.getElementById(
                "spisotti-consent-brevo-script"
            )
        ) {

            const brevoScript =
                document.createElement("script");

            brevoScript.id =
                "spisotti-consent-brevo-script";

            brevoScript.src =
                "https://sibforms.com/forms/end-form/build/main.js";

            document.body.appendChild(
                brevoScript
            );

        }

        /*
            Carica Google reCAPTCHA
            solo dopo il consenso a Brevo.
        */

        if (
            !document.getElementById(
                "spisotti-consent-recaptcha-script"
            )
        ) {

            const recaptchaScript =
                document.createElement("script");

            recaptchaScript.id =
                "spisotti-consent-recaptcha-script";

            recaptchaScript.src =
                "https://www.google.com/recaptcha/api.js?hl=it";

            document.body.appendChild(
                recaptchaScript
            );

        }

    }

    function initBrevo() {

        if (
            !ACTIVE_SERVICES.includes(
                "brevo"
            )
        ) {
            return;
        }

        const fakeModule =
            document.querySelector(
                ".spisotti-consent-brevo"
            );

        const template =
            document.getElementById(
                "spisotti-consent-brevo-template"
            );

        /*
        Se questa pagina non contiene
        un modulo Brevo, non fare nulla.
        */

        if (!fakeModule || !template) {
            return;
        }

        /*
        Se Brevo è già stato autorizzato
        in precedenza, mostra subito
        il modulo reale.
        */

        if (hasConsent("brevo")) {

            loadBrevo();
            return;

        }

        /*
        Altrimenti collega il pulsante
        "Consenti e visualizza".
        */

        const allowButton =
            fakeModule.querySelector(
                ".spisotti-consent-allow-brevo"
            );

        if (!allowButton) {
            return;
        }

        allowButton.addEventListener(
            "click",
            function () {

                setConsent(
                    "brevo",
                    true
                );

                loadBrevo();

            }
        );

    }

    /* =====================================================
       GENERAZIONE ELENCO SERVIZI
    ===================================================== */

    function createServicesHtml() {

        let html = "";


        ACTIVE_SERVICES.forEach(
            function (serviceId) {

                const service =
                    SERVICES[serviceId];


                if (!service) {

                    console.warn(
                        "Spisotti Consent: servizio sconosciuto:",
                        serviceId
                    );

                    return;

                }


                html += `

                    <label
                        class="spisotti-consent-service">

                        <span
                            class="spisotti-consent-service-text">

                            <strong>
                                ${service.name}
                            </strong>

                            <span>
                                ${service.description}
                            </span>

                        </span>


                        <input
                            type="checkbox"
                            data-consent-service="${serviceId}">

                    </label>

                `;

            }
        );


        return html;

    }


    /* =====================================================
       CHIUSURA PANNELLO
    ===================================================== */

    function removeConsentPanel() {

        const panel =
            document.getElementById(
                "spisotti-consent-banner"
            );


        if (panel) {
            panel.remove();
        }

    }


    /* =====================================================
       PANNELLO INIZIALE COMPATTO
    ===================================================== */

    function showConsentBanner(
        forcePreferences = false
    ) {

        /*
           Nessun servizio configurato:
           nessun pannello necessario.
        */

        if (
            ACTIVE_SERVICES.length === 0
        ) {
            return;
        }


        /*
           Se non stiamo aprendo manualmente le preferenze
           e tutte le scelte sono già state effettuate,
           non mostrare nulla.
        */

        if (
            !forcePreferences &&
            !hasMissingConsent()
        ) {
            return;
        }


        /*
           Evita pannelli duplicati.
        */

        removeConsentPanel();


        const banner =
            document.createElement(
                "div"
            );


        banner.id =
            "spisotti-consent-banner";


        banner.className =
            "spisotti-consent-banner";


        document.body.appendChild(
            banner
        );


        if (forcePreferences) {

            showPreferences(
                banner
            );

        } else {

            showCompactBanner(
                banner
            );

        }

    }


    /* =====================================================
       VISTA COMPATTA
    ===================================================== */

    function showCompactBanner(
        banner
    ) {

        banner.innerHTML = `

            <div
                class="spisotti-consent-panel
                       spisotti-consent-panel-compact">

                <h2>
                    Preferenze privacy
                </h2>

                <p class="spisotti-consent-text">
                    Alcuni contenuti esterni richiedono il tuo consenso
                    prima di essere caricati.
                </p>

                <a
                    href="${PRIVACY_URL}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="spisotti-consent-privacy-link">
                    Informativa privacy
                </a>


                <div
                    class="spisotti-consent-actions
                           spisotti-consent-actions-compact">

                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="reject">

                        Rifiuta

                    </button>


                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="preferences">

                        Personalizza

                    </button>


                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="accept">

                        Accetta

                    </button>

                </div>

            </div>

        `;


        /* RIFIUTA */

        banner
            .querySelector(
                '[data-action="reject"]'
            )
            .addEventListener(
                "click",
                function () {

                    rejectAll();

                    removeConsentPanel();

                }
            );


        /* PERSONALIZZA */

        banner
            .querySelector(
                '[data-action="preferences"]'
            )
            .addEventListener(
                "click",
                function () {

                    showPreferences(
                        banner
                    );

                }
            );


        /* ACCETTA */

        banner
            .querySelector(
                '[data-action="accept"]'
            )
            .addEventListener(
                "click",
                function () {

                    acceptAll();

                    removeConsentPanel();

                }
            );

    }


    /* =====================================================
       VISTA PREFERENZE
    ===================================================== */

    function showPreferences(
        banner
    ) {

        const servicesHtml =
            createServicesHtml();


        banner.innerHTML = `

            <div
                class="spisotti-consent-panel
                       spisotti-consent-panel-preferences">

                <div
                    class="spisotti-consent-header">

                    <h2>
                        Preferenze privacy
                    </h2>

                    <button
                        type="button"
                        class="spisotti-consent-close"
                        aria-label="Chiudi preferenze privacy">

                        ×

                    </button>

                </div>


                <p
                    class="spisotti-consent-intro">

                    Scegli quali servizi esterni
                    possono essere caricati.

                </p>


                <p
                    class="spisotti-consent-intro">

                    Alcuni contenuti esterni richiedono
                    il tuo consenso prima di essere caricati.
                    <a href="${PRIVACY_URL}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="spisotti-consent-privacy-link">
                        Informativa privacy
                    </a>

                </p>


                <div
                    class="spisotti-consent-services">

                    ${servicesHtml}

                </div>


                <div
                    class="spisotti-consent-actions">

                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="reject">

                        Rifiuta tutto

                    </button>


                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="save">

                        Salva preferenze

                    </button>


                    <button
                        type="button"
                        class="spisotti-consent-button
                               spisotti-consent-button-primary"
                        data-action="accept">

                        Accetta tutto

                    </button>

                </div>

            </div>

        `;


        /* =================================================
           RIPRISTINA SCELTE ESISTENTI
        ================================================= */

        banner
            .querySelectorAll(
                "[data-consent-service]"
            )
            .forEach(
                function (checkbox) {

                    const service =
                        checkbox.dataset
                            .consentService;


                    checkbox.checked =
                        getServiceConsent(
                            service
                        ) === true;

                }
            );


        /* =================================================
           CHIUDI
        ================================================= */

        banner
            .querySelector(
                ".spisotti-consent-close"
            )
            .addEventListener(
                "click",
                function () {

                    removeConsentPanel();

                }
            );


        /* =================================================
           RIFIUTA TUTTO
        ================================================= */

        banner
            .querySelector(
                '[data-action="reject"]'
            )
            .addEventListener(
                "click",
                function () {

                    rejectAll();

                    removeConsentPanel();

                }
            );


        /* =================================================
           SALVA
        ================================================= */

        banner
            .querySelector(
                '[data-action="save"]'
            )
            .addEventListener(
                "click",
                function () {

                    const consent =
                        getConsent();


                    banner
                        .querySelectorAll(
                            "[data-consent-service]"
                        )
                        .forEach(
                            function (
                                checkbox
                            ) {

                                const service =
                                    checkbox
                                        .dataset
                                        .consentService;


                                consent[service] =
                                    checkbox.checked;

                            }
                        );


                    saveConsent(
                        consent
                    );


                    /*
                        Attiva subito Brevo se è stato
                        autorizzato nelle preferenze.
                    */

                    if (
                        consent.brevo === true &&
                        ACTIVE_SERVICES.includes("brevo")
                    ) {
                        loadBrevo();
                    }


                    removeConsentPanel();

                }
            );


        /* =================================================
           ACCETTA TUTTO
        ================================================= */

        banner
            .querySelector(
                '[data-action="accept"]'
            )
            .addEventListener(
                "click",
                function () {

                    acceptAll();

                    removeConsentPanel();

                }
            );

    }


    /* =====================================================
       PULSANTE / LINK PREFERENZE NEL FOOTER
    ===================================================== */

    function initConsentSettings() {

        const button =
            document.getElementById(
                "spisotti-consent-settings"
            );


        if (!button) {
            return;
        }


        button.addEventListener(
            "click",
            function (event) {

                event.preventDefault();


                showConsentBanner(
                    true
                );

            }
        );

    }


    /* =====================================================
       API PUBBLICA
    ===================================================== */

    window.SpisottiConsent = {

        get:
            getConsent,

        status:
            getServiceConsent,

        has:
            hasConsent,

        set:
            setConsent,

        acceptAll:
            acceptAll,

        rejectAll:
            rejectAll,

        settings:
            function () {

                showConsentBanner(
                    true
                );

            },

        supabaseSave:
            handleSupabaseSave,

    };


    /* =====================================================
       AVVIO
    ===================================================== */

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            initYouTube();

            initGoogleMaps();

            initBrevo();

            showConsentBanner();

            initConsentSettings();


        }
    );


})();
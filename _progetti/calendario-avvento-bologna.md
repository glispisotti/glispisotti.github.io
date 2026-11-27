---
layout: progetto
title: "L'Ombra sui Portici"
description: "Un calendario dell'Avvento che è diventato un'avventura interattiva nella Bologna medievale."
permalink: /progetti/calendario-avvento-bologna/
image: /images/progetti/calendario-avvento-bologna/collage.png
cover: "/images/progetti/calendario-avvento-bologna/preview.png"
text: "Doveva essere un regalo di Natale per una persona sola. È diventato un'avventura in 24(+1) capitoli, aperta a chiunque voglia giocare."
preview: "Un calendario dell'Avvento in stile D&D"
position: "0001"
tipi:
  - giochi
  - digitale

usi:
  - regalo
  - natale
  - passione
---

## Un calendario dell'Avvento. 
## Ma senza cioccolatini.

Volevo preparare un calendario dell'Avvento per il mio compagno. Qualcosa di interattivo, che gli proponesse ogni giorno una piccola sfida.

Il problema è che lui è un matematico ed è avanti anni luce rispetto a me sia in matematica sia in programmazione. Inventarmi ventiquattro enigmi che potessero metterlo davvero in difficoltà non mi sembrava quindi una strategia particolarmente promettente.

Per fortuna è anche un giocatore di ruolo.

E così mi è venuta un'idea: **perché non creare un calendario dell'Avvento in stile Dungeons & Dragons?**

Un'avventura da giocare un pezzetto alla volta, con un nuovo capitolo da scoprire ogni giorno fino a Natale.

## Ventiquattro giorni nella Bologna medievale

Non volevo ventiquattro giochi indipendenti, ma un'unica storia che si sviluppasse giorno dopo giorno.

Ho scelto di ambientarla nella Bologna medievale, tra torri, portici, osterie e luoghi che in parte esistono ancora oggi.

L'avventura comincia all'Osteria del Sole, ma da lì il giocatore viene trascinato in una storia nella quale incontra personaggi, esplora luoghi e deve decidere come comportarsi.

Naturalmente, non tutto è come sembra.
<div class="cards">
    <div class="project">
        <img
        src="{{ '/images/progetti/calendario-avvento-bologna/lettera.png' | relative_url }}"
        alt="Il calendario dell'Avvento L'Ombra sui Portici">
    </div>
    <div class="project">
        <img
        src="{{ '/images/progetti/calendario-avvento-bologna/calendario.png' | relative_url }}"
        alt="Il calendario dell'Avvento L'Ombra sui Portici">
    </div>
</div>

## Un calendario, ma anche un gioco di ruolo

L'idea era quella di riprendere alcune caratteristiche dei giochi di ruolo senza pretendere di ricreare un intero D&D.

Il giocatore non deve limitarsi a leggere quello che succede. Può fare delle scelte, affrontare situazioni diverse e partecipare allo svolgimento dell'avventura.

Il tutto attraverso una semplice pagina web, senza dadi da tirare sul tavolo (ma i dadi li tira per davvero) e senza bisogno di qualcuno che faccia da master.

Ogni casella del calendario corrisponde a un capitolo, che pressapoco corrisponde a un giorno nella vita del proprio personaggio. Dal 1° al 24 dicembre se ne apre una nuova e la storia può proseguire. E il 25 dicembre, poi, si scopre che conseguenze hanno avuto nel mondo le sue scelte.

E se arrivi alla fine del capitolo e vuoi sapere come continua?

**Aspetti domani. È pur sempre un calendario dell'Avvento.**

<div class="project-grid">

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/codice.png' | relative_url }}"
      alt="Codice di salvataggio">
  </div>

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/borsa.png' | relative_url }}"
      alt="La borsa del giocatore">
  </div>

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/allenamento.png' | relative_url }}"
      alt="Allenarsi al combattimento">
  </div>

</div>

## Poi però sarebbe stato un peccato

All'inizio il calendario doveva essere un regalo per una persona sola.

Ma mentre lo costruivo mi sono resa conto che sarebbe stato un peccato fare tutto quel lavoro e poi lasciarlo utilizzare soltanto a lui.

Perché non renderlo disponibile anche ad altri?

Detto così sembrava semplice.

In realtà significava dover gestire più giocatori, ciascuno con la propria partita, le proprie scelte e i propri progressi.

E soprattutto significava trovare un modo per riconoscere chi tornava a giocare il giorno successivo.

<div class="cards">

  <div class="card">
    <h3>Un semplice regalo</h3>
    <p>Per una persona speciale ci vuole qualcosa di unico e personalizzato, che riveli la cura che si ha nel realizzarlo.</p>
  </div>

  <div class="card">
    <h3>Un'avventura per tutti</h3>
    <p>Ma ciò non significa che si debba tenere tutto nascosto, perché si può anche decidere di condivedere con gli altri.</p>
  </div>

</div>

## Un account senza sapere chi sei

Non volevo chiedere nomi, indirizzi email o password.

Un po' perché non mi servivano, un po' perché non avevo nessuna intenzione di complicarmi la vita con la gestione dei dati personali per un calendario dell'Avvento.

Così ho scelto una soluzione abbastanza spartana.

Quando un giocatore comincia l'avventura, viene generato un **codice di 16 caratteri** che identifica la sua partita.

Il codice viene salvato automaticamente nel browser, ma può anche essere visualizzato e conservato, così da poter riprendere il gioco da un altro dispositivo.

I progressi vengono memorizzati su Supabase, senza bisogno di associare la partita a un nome o a un indirizzo email.

C'è solo un piccolo inconveniente.

**Se perdi il codice, perdi la partita.**

Non esiste una procedura per recuperarlo, perché non ho nessuna informazione che mi permetta di sapere a chi apparteneva.

Insomma, puoi giocare senza dirmi chi sei, ma in cambio devi ricordarti di conservare la tua chiave. Ma in questo mondo in cui i dati valgono oro, ho preferito che chi avesse scelto di giocare questa avventura rimanesse completamente anonimo, senza disperdere per l'ennesima volta i suoi dati.

<div class="project">
  <img
    src="{{ '/images/progetti/calendario-avvento-bologna/piazza_maggiore.png' | relative_url }}"
    alt="Il sistema di accesso al calendario tramite codice">
</div>

## Dal regalo alla web app

A questo punto quello che doveva essere un semplice calendario personalizzato era diventato un progetto decisamente più articolato.

C'era da scrivere la storia, costruire le interazioni, preparare le illustrazioni, gestire i salvataggi e naturalmente fare in modo che le caselle si aprissero soltanto nel giorno previsto.

Volevo anche che l'aspetto del sito richiamasse l'ambientazione, con pergamene, illustrazioni e un'interfaccia che ricordasse più un libro d'avventura che un normale sito web.

Il risultato è una piccola web app che mette insieme narrazione, gioco e programmazione.

<div class="project-grid">

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/locanda.png' | relative_url }}"
      alt="Un mercato vivo">
  </div>

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/verbali.png' | relative_url }}"
      alt="Un libro che rivela">
  </div>

  <div class="project">
    <img
      src="{{ '/images/progetti/calendario-avvento-bologna/mercato.png' | relative_url }}"
      alt="La locanda porta consiglio">
  </div>

</div>

## Sotto il cofano

Il calendario è una web app con un sistema di salvataggio delle partite basato su Supabase.

Il codice identificativo viene conservato nel localStorage del browser, mentre il database mantiene i progressi associati a ciascuna partita.

Ho cercato di mantenere tutto il più semplice possibile, sia per chi gioca sia per me che devo gestire il progetto.

Del resto, l'obiettivo non era costruire una piattaforma di gioco online.

Era fare un regalo di Natale.

## E alla fine?

Quello che doveva essere un calendario dell'Avvento per il mio compagno è diventato un'avventura che può essere giocata anche da persone che non conosco.

Con ventiquattro capitoli da scoprire (più una giornata bonus), una Bologna medievale da esplorare e qualche decisione da prendere lungo la strada.

Il regalo originale è rimasto.

**Solo che, nel frattempo, ho deciso di farlo anche a tutti gli altri.**

Inserire il collegamento al calendario quando disponibile.

<a
  class="button"
  href="https://fuoriquaderno.github.io/calendario-avvento-bologna/"
  target="_blank"
  rel="noopener noreferrer">
  Gioca a L'Ombra sui Portici
</a>
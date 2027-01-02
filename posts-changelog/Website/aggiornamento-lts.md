Ciao a tutti, oggi voglio aggiornarvi sul futuro delle versioni LTS e sul perché nel 2026 non sono riuscito a pubblicare alcuna versione di manutenzione e cosa cambierà nel 2027. Voglio anche condividere con voi alcune informazioni sul nuovo processo di sviluppo che sto adottando per rendere più semplice e veloce il rilascio delle versioni LTS e future versioni stabili della Voidblock.

# Cosa è successo?

Nel 2026 sono stato molto impegnato in diversi progetti. Per ora preferisco non entrare nei dettagli dei progetti in corso, ma nel frattempo ho anche trovato un lavoro e la mia vita sta andando alla grande. Di conseguenza, è cambiato il tempo disponibile.

# Cosa accadrà?

In pratica cambierà poco, ma come avevo [discusso della direzione intrapresa da Mojang due anni fa](https://loweredgames.github.io/BlockMapsChangelogs/view-changelog.html?file=Website/minecraft-versions-system.md), il nuovo processo di sviluppo si è velocizzato. Non riesco più a mantenere il passo con le versioni LTS; perciò, per semplificarmi la vita e continuare a rilasciarle entrambe, ho deciso di "unificare" i rami `stable` e `LTS`.

Per non scendere troppo nei dettagli tecnici, ho preparato uno schema di **esempio**: è indicativo e non va preso alla lettera:

```text
Ramo `main` o 8.2.X nei rami Git (anche questo è un esempio: può essere usata qualsiasi altra versione)
    ▲
    │
    ▼
Nuove modifiche o funzionalità per la 8.2.X
    ▲       │
    │       ▼
    │   Verifica del backporting nello stesso commit
    │       │
    │       ├──► Backporting nella 8.1.X LTS (questo è un esempio)
    │       │
    │       │
    └───────┘
    │
    ▼
Aggiunta di una nuova versione di Minecraft, ovvero dell'ultimo drop, alla codebase e quindi al datapack
    │
    ▼
Nuova release stabile o nuova versione LTS (a seconda che debba essere rilasciata una LTS), quindi distribuzione. Alla fine si separano le versioni di Minecraft per alleggerire lo ZIP.
```

In pratica, questo processo di sviluppo si snellisce: non avrò più il problema di dover cambiare ramo e poi eseguire il backporting delle modifiche dal ramo principale per rilasciare una versione LTS di manutenzione. Ora potrò rilasciare sia le versioni LTS sia le future versioni stabili nello stesso ramo, senza difficoltà. Potrò quindi testarle senza dover cambiare ramo di sviluppo e eseguire il backporting a ogni rilascio.

Tutti gli overlay resteranno inclusi nel datapack e saranno indipendenti dalla versione della Voidblock: verranno rimossi solo quando saranno considerati obsoleti o deprecati. Per esempio, se rilascerò la versione `7.4.X`, questa includerà le versioni da `27.1` a `27.2`; al contrario, la `7.3.X LTS` non includerà, per esempio, le versioni da `26.1` a `26.4`.

Per risparmiare spazio e separare le due linee di sviluppo, alle distribuzioni stable e LTS verranno rimosse le versioni che non servono durante ogni rilascio.

# Cosa succederà alle altre LTS che non hanno ancora ricevuto una versione di manutenzione? Qual è il loro stato attuale?

- **5.3.X LTS per Minecraft 1.20.6:** era già una versione deprecata e presto riceverà la sua ultima versione di manutenzione, la **5.3.3 LTS**. Dopo questo rilascio, la 5.3.X LTS non verrà più aggiornata e tutti dovranno passare alla versione LTS successiva. L'unica cosa e che devo vedere se aggiungere il link direttamente all'ultima o alla 7.2.X.
- **7.2.X LTS per Minecraft dalla 1.21 alla 1.21.11:** è una situazione sfortunata, perché questa versione si è danneggiata e non sono ancora riuscito a risolvere i problemi. Al momento sto cercando di trovare una soluzione per pubblicarla almeno un'ultima volta. Anche in questo caso dovrebbe trattarsi dell'ultima versione di manutenzione della LTS: dopo il rilascio, la 7.2.X non riceverà altri aggiornamenti e gli utenti dovranno passare alla LTS successiva.
- - Sto valutando se integrare questa versione direttamente nella LTS successiva oppure attendere e vedere cosa farà Mojang con le future versioni di Minecraft. Per ora non posso dare una risposta definitiva: sto ancora valutando entrambe le opzioni, o altro di migliore.
- **Prossima LTS:** sarà molto probabilmente una versione minore che riceverà aggiornamenti di manutenzione. **Alla fine ho deciso che ha più senso usare versioni minori come LTS e mantenere versioni minori anche per i rilasci stabili**, anche in presenza di un nuovo drop di Minecraft. Non è ancora stata stabilita una data di rilascio, ma al momento prevedo di restare nella serie `7.X.X` per la prossima LTS. La prossima versione stabile, invece, sarà la `8.0.0`, prevista insieme al Drop del Sift. Non posso ancora anticipare altri dettagli, ma quest'anno accadranno molte cose interessanti e, alla _fine_, tutto si concluderà con il botto. 😸

# Sito web e altro

Ci sono poi altre novità che state vedendo, come il sito web che sta ricevendo molti aggiornamenti e miglioramenti, tra cui una **sezione per una verra documentazione**, che presto, spero, arrivera con tutte le informazioni che avete bisogno, come una [Wiki di Minecraft](https://minecraft.wiki/). Poi sicuramente sto lavorando ad altro, cose che sto sperimentando ecc.

Vi terrò aggiornati su tutte le novità e i progressi, quindi continuate a seguire il blog post per rimanere informati. **Spero che questo nuovo processo di sviluppo vi piaccia e che possa rendere più semplice il rilascio delle versioni LTS e future versioni stabili**.

Noi ci vediamo presto con i rilasci e altre cose interessanti nel 2027 e oltre!!! Buon anno, _in ritardo_, a tutti voi! 😸
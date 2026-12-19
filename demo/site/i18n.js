// Oberflächentexte. Sechs Sprachen sind übersetzt; für die übrigen Sprachen der Auswahl
// bleibt die Oberfläche englisch, die Meldung selbst kann in jeder Sprache erfasst werden.
window.LANGS = [
  { code: "de", speech: "de-DE", name: "Deutsch" },
  { code: "en", speech: "en-GB", name: "English" },
  { code: "fr", speech: "fr-FR", name: "Français" },
  { code: "it", speech: "it-IT", name: "Italiano" },
  { code: "pt", speech: "pt-PT", name: "Português" },
  { code: "es", speech: "es-ES", name: "Español" },
  { code: "sq", speech: "sq-AL", name: "Shqip" },
  { code: "tr", speech: "tr-TR", name: "Türkçe" },
  { code: "sr", speech: "sr-RS", name: "Srpski" },
  { code: "hr", speech: "hr-HR", name: "Hrvatski" },
  { code: "uk", speech: "uk-UA", name: "Українська" },
  { code: "ar", speech: "ar-SA", name: "العربية" },
];

window.T = {
  de: {
    title: "Schaden melden", lead: "In zwei Minuten, ohne Login. Schreiben oder sprechen Sie in Ihrer Sprache.",
    demoNote: "Das ist eine Demo. Bitte keine echten Personendaten eingeben. Meldungen werden nach 7 Tagen gelöscht.",
    what: "Was ist passiert?", speak: "Sprechen statt tippen", stop: "Aufnahme läuft. Tippen zum Beenden", textMissing: "Bitte beschreiben Sie kurz, was passiert ist.",
    photos: "Fotos", addPhoto: "Foto hinzufügen", room: "Raum", unit: "Wohnung", name: "Name (freiwillig)",
    rooms: ["Küche", "Bad", "Wohnzimmer", "Schlafzimmer", "Keller", "Treppenhaus"],
    emergency: "Das ist ein Notfall", send: "Meldung senden", sending: "Wird gesendet …",
    okTitle: "Ihre Meldung ist bei uns", number: "Meldungsnummer", tip: "Tipp bis zum Termin", german: "So liest es die Verwaltung",
    aiMissing: "Die automatische Übersetzung war gerade nicht verfügbar. Ihre Meldung ist trotzdem angekommen.",
    seeStatus: "Status ansehen", again: "Weitere Meldung erfassen",
    emTitle: "Notfall gemeldet", em118: "Bei Feuer oder Lebensgefahr sofort 118 oder 144 anrufen.", emNow: "Das tun Sie jetzt",
    emDemo: "Demo: Es wird kein Pikettdienst alarmiert.",
    rejTitle: "Das sieht nicht nach einer Schadensmeldung aus", back: "Zurück",
    statusTitle: "Stand Ihrer Meldung", refresh: "Aktualisieren", statusMissing: "Diese Meldung wurde nicht gefunden.",
    steps: ["Eingegangen", "Von der Verwaltung geprüft", "Handwerker beauftragt", "Termin vereinbart", "Erledigt"],
    errRate: "Die Demo hat ihr Stundenlimit erreicht. Bitte später nochmals versuchen.", errNet: "Senden hat nicht geklappt. Bitte prüfen Sie die Verbindung und versuchen Sie es nochmals.",
    errPhoto: "Ein Foto konnte nicht gelesen werden. Bitte ein anderes wählen.",
  },
  en: {
    title: "Report a problem", lead: "Two minutes, no login. Write or speak in your own language.",
    demoNote: "This is a demo. Please do not enter real personal data. Reports are deleted after 7 days.",
    what: "What happened?", speak: "Speak instead of typing", stop: "Recording. Tap to stop", textMissing: "Please describe briefly what happened.",
    photos: "Photos", addPhoto: "Add photo", room: "Room", unit: "Flat", name: "Name (optional)",
    rooms: ["Kitchen", "Bathroom", "Living room", "Bedroom", "Basement", "Stairwell"],
    emergency: "This is an emergency", send: "Send report", sending: "Sending …",
    okTitle: "We have your report", number: "Report number", tip: "Tip until the appointment", german: "What the property manager reads",
    aiMissing: "Automatic translation was not available just now. Your report has still arrived.",
    seeStatus: "View status", again: "Report something else",
    emTitle: "Emergency reported", em118: "In case of fire or danger to life call 118 or 144 immediately.", emNow: "What to do now",
    emDemo: "Demo: no on-call service is alerted.",
    rejTitle: "This does not look like a damage report", back: "Back",
    statusTitle: "Status of your report", refresh: "Refresh", statusMissing: "This report was not found.",
    steps: ["Received", "Checked by the property manager", "Tradesperson assigned", "Appointment agreed", "Done"],
    errRate: "The demo has reached its hourly limit. Please try again later.", errNet: "Sending failed. Please check your connection and try again.",
    errPhoto: "A photo could not be read. Please choose another one.",
  },
  fr: {
    title: "Signaler un dégât", lead: "En deux minutes, sans connexion. Écrivez ou parlez dans votre langue.",
    demoNote: "Ceci est une démo. Merci de ne pas saisir de données personnelles réelles. Les annonces sont supprimées après 7 jours.",
    what: "Que s'est-il passé ?", speak: "Parler au lieu d'écrire", stop: "Enregistrement en cours. Touchez pour arrêter", textMissing: "Veuillez décrire brièvement ce qui s'est passé.",
    photos: "Photos", addPhoto: "Ajouter une photo", room: "Pièce", unit: "Appartement", name: "Nom (facultatif)",
    rooms: ["Cuisine", "Salle de bain", "Séjour", "Chambre", "Cave", "Cage d'escalier"],
    emergency: "C'est une urgence", send: "Envoyer l'annonce", sending: "Envoi en cours …",
    okTitle: "Nous avons reçu votre annonce", number: "Numéro de l'annonce", tip: "Conseil jusqu'au rendez-vous", german: "Ce que lit la gérance",
    aiMissing: "La traduction automatique n'était pas disponible. Votre annonce est tout de même arrivée.",
    seeStatus: "Voir l'état", again: "Signaler autre chose",
    emTitle: "Urgence signalée", em118: "En cas d'incendie ou de danger de mort, appelez tout de suite le 118 ou le 144.", emNow: "Ce que vous faites maintenant",
    emDemo: "Démo : aucun service de piquet n'est alerté.",
    rejTitle: "Cela ne ressemble pas à une annonce de dégât", back: "Retour",
    statusTitle: "État de votre annonce", refresh: "Actualiser", statusMissing: "Cette annonce est introuvable.",
    steps: ["Reçue", "Vérifiée par la gérance", "Artisan mandaté", "Rendez-vous fixé", "Terminé"],
    errRate: "La démo a atteint sa limite horaire. Veuillez réessayer plus tard.", errNet: "L'envoi a échoué. Vérifiez votre connexion et réessayez.",
    errPhoto: "Une photo n'a pas pu être lue. Veuillez en choisir une autre.",
  },
  it: {
    title: "Segnalare un danno", lead: "In due minuti, senza login. Scriva o parli nella sua lingua.",
    demoNote: "Questa è una demo. Non inserisca dati personali reali. Le segnalazioni vengono cancellate dopo 7 giorni.",
    what: "Che cosa è successo?", speak: "Parlare invece di scrivere", stop: "Registrazione in corso. Tocchi per terminare", textMissing: "Descriva brevemente che cosa è successo.",
    photos: "Foto", addPhoto: "Aggiungere una foto", room: "Locale", unit: "Appartamento", name: "Nome (facoltativo)",
    rooms: ["Cucina", "Bagno", "Soggiorno", "Camera", "Cantina", "Vano scale"],
    emergency: "È un'emergenza", send: "Inviare la segnalazione", sending: "Invio in corso …",
    okTitle: "Abbiamo ricevuto la sua segnalazione", number: "Numero della segnalazione", tip: "Consiglio fino all'appuntamento", german: "Così la legge l'amministrazione",
    aiMissing: "La traduzione automatica non era disponibile. La sua segnalazione è comunque arrivata.",
    seeStatus: "Vedere lo stato", again: "Segnalare altro",
    emTitle: "Emergenza segnalata", em118: "In caso di incendio o pericolo di vita chiami subito il 118 o il 144.", emNow: "Che cosa fare adesso",
    emDemo: "Demo: non viene allertato alcun servizio di picchetto.",
    rejTitle: "Non sembra una segnalazione di danno", back: "Indietro",
    statusTitle: "Stato della sua segnalazione", refresh: "Aggiornare", statusMissing: "Questa segnalazione non è stata trovata.",
    steps: ["Ricevuta", "Verificata dall'amministrazione", "Artigiano incaricato", "Appuntamento fissato", "Concluso"],
    errRate: "La demo ha raggiunto il limite orario. Riprovi più tardi.", errNet: "Invio non riuscito. Controlli la connessione e riprovi.",
    errPhoto: "Non è stato possibile leggere una foto. Ne scelga un'altra.",
  },
  pt: {
    title: "Comunicar um dano", lead: "Em dois minutos, sem login. Escreva ou fale na sua língua.",
    demoNote: "Isto é uma demonstração. Não introduza dados pessoais reais. As comunicações são apagadas após 7 dias.",
    what: "O que aconteceu?", speak: "Falar em vez de escrever", stop: "A gravar. Toque para terminar", textMissing: "Descreva brevemente o que aconteceu.",
    photos: "Fotos", addPhoto: "Adicionar foto", room: "Divisão", unit: "Apartamento", name: "Nome (opcional)",
    rooms: ["Cozinha", "Casa de banho", "Sala", "Quarto", "Cave", "Escadas"],
    emergency: "É uma emergência", send: "Enviar comunicação", sending: "A enviar …",
    okTitle: "Recebemos a sua comunicação", number: "Número da comunicação", tip: "Conselho até à visita", german: "É assim que a administração lê",
    aiMissing: "A tradução automática não estava disponível. A sua comunicação chegou na mesma.",
    seeStatus: "Ver estado", again: "Comunicar outra coisa",
    emTitle: "Emergência comunicada", em118: "Em caso de incêndio ou perigo de vida ligue de imediato para o 118 ou o 144.", emNow: "O que fazer agora",
    emDemo: "Demonstração: nenhum serviço de piquete é alertado.",
    rejTitle: "Isto não parece uma comunicação de dano", back: "Voltar",
    statusTitle: "Estado da sua comunicação", refresh: "Atualizar", statusMissing: "Esta comunicação não foi encontrada.",
    steps: ["Recebida", "Verificada pela administração", "Técnico encarregado", "Visita marcada", "Concluído"],
    errRate: "A demonstração atingiu o limite por hora. Tente mais tarde.", errNet: "O envio falhou. Verifique a ligação e tente de novo.",
    errPhoto: "Não foi possível ler uma foto. Escolha outra.",
  },
  es: {
    title: "Comunicar un daño", lead: "En dos minutos, sin iniciar sesión. Escriba o hable en su idioma.",
    demoNote: "Esto es una demostración. No introduzca datos personales reales. Los avisos se borran a los 7 días.",
    what: "¿Qué ha pasado?", speak: "Hablar en lugar de escribir", stop: "Grabando. Toque para terminar", textMissing: "Describa brevemente lo que ha pasado.",
    photos: "Fotos", addPhoto: "Añadir foto", room: "Habitación", unit: "Vivienda", name: "Nombre (opcional)",
    rooms: ["Cocina", "Baño", "Salón", "Dormitorio", "Sótano", "Escalera"],
    emergency: "Es una emergencia", send: "Enviar aviso", sending: "Enviando …",
    okTitle: "Hemos recibido su aviso", number: "Número del aviso", tip: "Consejo hasta la visita", german: "Así lo lee la administración",
    aiMissing: "La traducción automática no estaba disponible. Su aviso ha llegado igualmente.",
    seeStatus: "Ver estado", again: "Comunicar otra cosa",
    emTitle: "Emergencia comunicada", em118: "En caso de incendio o peligro de muerte llame de inmediato al 118 o al 144.", emNow: "Qué hacer ahora",
    emDemo: "Demostración: no se avisa a ningún servicio de guardia.",
    rejTitle: "Esto no parece un aviso de daño", back: "Volver",
    statusTitle: "Estado de su aviso", refresh: "Actualizar", statusMissing: "No se ha encontrado este aviso.",
    steps: ["Recibido", "Revisado por la administración", "Técnico encargado", "Visita acordada", "Terminado"],
    errRate: "La demostración ha alcanzado su límite por hora. Inténtelo más tarde.", errNet: "El envío ha fallado. Compruebe la conexión e inténtelo de nuevo.",
    errPhoto: "No se ha podido leer una foto. Elija otra.",
  },
};

// Texte der geführten Schritte
Object.assign(window.T.de, {
  start: "Meldung starten", next: "Weiter", step: "Schritt {n} von 2", where: "Wo ist der Schaden?",
  emCardTitle: "Wasser läuft aus, Gasgeruch, kein Strom?", emCardText: "Der Notfall-Weg zeigt Ihnen sofort, was zu tun ist.", emCardBtn: "Notfall melden",
  emOn: "Als Notfall markiert", emUndo: "Doch kein Notfall", waitTitle: "Einen Moment",
  prog: ["Meldung wird übertragen …", "Text wird übersetzt …", "Meldung wird eingestuft …", "Gleich fertig …"],
});
Object.assign(window.T.en, {
  start: "Start report", next: "Next", step: "Step {n} of 2", where: "Where is the problem?",
  emCardTitle: "Water leaking, smell of gas, no power?", emCardText: "The emergency path shows you right away what to do.", emCardBtn: "Report an emergency",
  emOn: "Marked as emergency", emUndo: "Not an emergency after all", waitTitle: "One moment",
  prog: ["Sending your report …", "Translating the text …", "Assessing the report …", "Almost done …"],
});
Object.assign(window.T.fr, {
  start: "Commencer", next: "Continuer", step: "Étape {n} sur 2", where: "Où se trouve le dégât ?",
  emCardTitle: "Fuite d'eau, odeur de gaz, plus de courant ?", emCardText: "Le parcours d'urgence vous indique tout de suite quoi faire.", emCardBtn: "Signaler une urgence",
  emOn: "Marqué comme urgence", emUndo: "Finalement pas une urgence", waitTitle: "Un instant",
  prog: ["Envoi de votre annonce …", "Traduction du texte …", "Évaluation de l'annonce …", "Presque terminé …"],
});
Object.assign(window.T.it, {
  start: "Iniziare", next: "Avanti", step: "Passo {n} di 2", where: "Dove si trova il danno?",
  emCardTitle: "Perdita d'acqua, odore di gas, niente corrente?", emCardText: "Il percorso d'emergenza le mostra subito che cosa fare.", emCardBtn: "Segnalare un'emergenza",
  emOn: "Segnalato come emergenza", emUndo: "Non è un'emergenza", waitTitle: "Un momento",
  prog: ["Invio della segnalazione …", "Traduzione del testo …", "Valutazione della segnalazione …", "Quasi finito …"],
});
Object.assign(window.T.pt, {
  start: "Começar", next: "Continuar", step: "Passo {n} de 2", where: "Onde é o dano?",
  emCardTitle: "Fuga de água, cheiro a gás, sem eletricidade?", emCardText: "O percurso de emergência mostra-lhe de imediato o que fazer.", emCardBtn: "Comunicar uma emergência",
  emOn: "Marcado como emergência", emUndo: "Afinal não é emergência", waitTitle: "Um momento",
  prog: ["A enviar a comunicação …", "A traduzir o texto …", "A avaliar a comunicação …", "Quase pronto …"],
});
Object.assign(window.T.es, {
  start: "Empezar", next: "Continuar", step: "Paso {n} de 2", where: "¿Dónde está el daño?",
  emCardTitle: "¿Fuga de agua, olor a gas, sin electricidad?", emCardText: "La vía de emergencia le muestra enseguida qué hacer.", emCardBtn: "Comunicar una emergencia",
  emOn: "Marcado como emergencia", emUndo: "Al final no es una emergencia", waitTitle: "Un momento",
  prog: ["Enviando el aviso …", "Traduciendo el texto …", "Evaluando el aviso …", "Casi listo …"],
});

// Texte für Rückfragen und Stornierung auf der Statusseite
Object.assign(window.T.de, { qTitle: "Die Verwaltung hat eine Frage", qAnswer: "Ihre Antwort", qSend: "Antwort senden", qSent: "Danke, Ihre Antwort ist angekommen.", cancelled: "Diese Meldung wurde storniert.", admin: "Verwaltung", you: "Ich" });
Object.assign(window.T.en, { qTitle: "The property manager has a question", qAnswer: "Your answer", qSend: "Send answer", qSent: "Thank you, your answer has arrived.", cancelled: "This report was cancelled.", admin: "Property manager", you: "Me" });
Object.assign(window.T.fr, { qTitle: "La gérance a une question", qAnswer: "Votre réponse", qSend: "Envoyer la réponse", qSent: "Merci, votre réponse est bien arrivée.", cancelled: "Cette annonce a été annulée.", admin: "Gérance", you: "Moi" });
Object.assign(window.T.it, { qTitle: "L'amministrazione ha una domanda", qAnswer: "La sua risposta", qSend: "Inviare la risposta", qSent: "Grazie, la sua risposta è arrivata.", cancelled: "Questa segnalazione è stata annullata.", admin: "Amministrazione", you: "Io" });
Object.assign(window.T.pt, { qTitle: "A administração tem uma pergunta", qAnswer: "A sua resposta", qSend: "Enviar resposta", qSent: "Obrigado, a sua resposta chegou.", cancelled: "Esta comunicação foi cancelada.", admin: "Administração", you: "Eu" });
Object.assign(window.T.es, { qTitle: "La administración tiene una pregunta", qAnswer: "Su respuesta", qSend: "Enviar respuesta", qSent: "Gracias, su respuesta ha llegado.", cancelled: "Este aviso ha sido cancelado.", admin: "Administración", you: "Yo" });

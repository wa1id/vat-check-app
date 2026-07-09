import { useLocales } from 'expo-localization';
import { Platform } from 'react-native';

import type { VatLookupApiErrorCode } from '@vat-check/shared';

const isAndroidStore = Platform.OS === 'android';

type SupportedLanguage = 'de' | 'en' | 'es' | 'fr' | 'it' | 'nl' | 'pt';

type BillingTranslationSet = {
  billingTitle: string;
  billingSubtitle: string;
  freeLookupsIncludedLabel: string;
  freeLookupLeftSingularLabel: string;
  freeLookupsLeftLabel: string;
  freeLookupAllowanceLabel: string;
  freeLimitReachedBody: string;
  lookupLockedLabel: string;
  manageSubscriptionLabel: string;
  mobileOnlyBillingLabel: string;
  monthlyPlanLabel: string;
  purchaseUnavailableBody: string;
  restorePurchasesLabel: string;
  restorePurchasesLoadingLabel: string;
  subscribeLabel: string;
  subscribeLoadingLabel: string;
  subscriptionSetupHint: string;
  unlimitedAccessLabel: string;
  unlimitedLookupsLabel: string;
};

type SettingsTranslationSet = {
  settingsTitle: string;
  settingsSubtitle: string;
  planSectionLabel: string;
  statusActiveTitle: string;
  statusActiveBody: string;
  statusFreeTitle: string;
  statusFreeBody: string;
  freeChecksUsedLabel: string;
  planLabel: string;
  renewsLabel: string;
  expiresLabel: string;
  lifetimeLabel: string;
  autoRenewNote: string;
  unlockButton: string;
  manageButton: string;
  restoreButton: string;
  restoringLabel: string;
  supportSectionLabel: string;
  privacyLabel: string;
  termsLabel: string;
  contactLabel: string;
  aboutSectionLabel: string;
  versionLabel: string;
  dataPrivacyNote: string;
};

type TranslationSet = {
  addressLabel: string;
  appName: string;
  clearHistoryLabel: string;
  closeLabel: string;
  companyLabel: string;
  countryLabel: string;
  countryPickerTitle: string;
  emptyValueLabel: string;
  historyEmptyHint: string;
  historyEmptyLabel: string;
  historyLoadingLabel: string;
  historyNoResultsHint: string;
  historyNoResultsLabel: string;
  historySearchPlaceholder: string;
  historySubtitle: string;
  historyTitle: string;
  invalidLabel: string;
  lastCheckedLabel: string;
  lookupButton: string;
  lookupButtonLoading: string;
  lookupSubtitle: string;
  lookupTitle: string;
  noticeBody: string;
  noticeTitle: string;
  requestDateLabel: string;
  rerunLabel: string;
  resultTitle: string;
  sourceLabel: string;
  validLabel: string;
  vatHint: string;
  vatLabel: string;
  vatPlaceholder: string;
  errors: Record<VatLookupApiErrorCode, string>;
};

const translations: Record<SupportedLanguage, TranslationSet> = {
  en: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU VAT lookup',
    lookupSubtitle: 'Enter a VAT number to see if it is valid and view the registered business details.',
    countryLabel: 'Country',
    countryPickerTitle: 'Choose country',
    vatLabel: 'VAT number',
    vatPlaceholder: '6388047V',
    vatHint: 'Paste the full VAT number or enter only the body. Example: IE6388047V',
    lookupButton: 'Check VAT',
    lookupButtonLoading: 'Checking...',
    resultTitle: 'Latest result',
    validLabel: 'Valid',
    invalidLabel: 'Invalid',
    companyLabel: 'Company',
    addressLabel: 'Address',
    requestDateLabel: 'Request date',
    sourceLabel: 'Source',
    emptyValueLabel: 'Not returned by the member state',
    noticeTitle: 'Service note',
    noticeBody: 'VIES data comes from EU member states. Availability and returned company details can vary by country.',
    historyTitle: 'Recent lookups',
    historySubtitle: 'Saved on this device for quick reruns.',
    historySearchPlaceholder: 'Search by VAT, company, or country',
    historyEmptyLabel: 'No saved lookups yet.',
    historyEmptyHint: 'Run a lookup and it will appear here automatically.',
    historyLoadingLabel: 'Loading saved lookups...',
    historyNoResultsLabel: 'No matching lookups found.',
    historyNoResultsHint: 'Try a different VAT number, company name, or country.',
    clearHistoryLabel: 'Clear history',
    lastCheckedLabel: 'Checked',
    rerunLabel: 'Run again',
    closeLabel: 'Close',
    errors: {
      BAD_REQUEST: 'Enter a valid EU VAT number.',
      INVALID_INPUT: 'The VIES service rejected the VAT number format.',
      GLOBAL_MAX_CONCURRENT_REQ: 'The VIES service is busy. Try again in a moment.',
      MS_MAX_CONCURRENT_REQ: 'That member state is busy. Try again in a moment.',
      SERVICE_UNAVAILABLE: 'The VIES service is temporarily unavailable.',
      MS_UNAVAILABLE: 'The requested member state is temporarily unavailable.',
      TIMEOUT: 'The request timed out. Please try again.',
      UPSTREAM_ERROR: 'The service returned an unexpected response.',
    },
  },
  nl: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU-btw-controle',
    lookupSubtitle: 'Voer een btw-nummer in om meteen te zien of het geldig is en welke bedrijfsgegevens erbij horen.',
    countryLabel: 'Land',
    countryPickerTitle: 'Kies een land',
    vatLabel: 'Btw-nummer',
    vatPlaceholder: '6388047V',
    vatHint: 'Plak het volledige btw-nummer of voer alleen het nummerdeel in. Voorbeeld: IE6388047V',
    lookupButton: 'Controleer btw',
    lookupButtonLoading: 'Bezig met controleren...',
    resultTitle: 'Laatste resultaat',
    validLabel: 'Geldig',
    invalidLabel: 'Ongeldig',
    companyLabel: 'Bedrijf',
    addressLabel: 'Adres',
    requestDateLabel: 'Aanvraagdatum',
    sourceLabel: 'Bron',
    emptyValueLabel: 'Niet teruggegeven door de lidstaat',
    noticeTitle: 'Servicemelding',
    noticeBody: 'VIES-gegevens komen van EU-lidstaten. Beschikbaarheid en bedrijfsgegevens kunnen per land verschillen.',
    historyTitle: 'Recente controles',
    historySubtitle: 'Op dit apparaat opgeslagen voor snelle herhaling.',
    historySearchPlaceholder: 'Zoek op btw, bedrijf of land',
    historyEmptyLabel: 'Nog geen opgeslagen controles.',
    historyEmptyHint: 'Voer een controle uit en deze verschijnt hier automatisch.',
    historyLoadingLabel: 'Opgeslagen controles laden...',
    historyNoResultsLabel: 'Geen overeenkomende controles gevonden.',
    historyNoResultsHint: 'Probeer een ander btw-nummer, bedrijfsnaam of land.',
    clearHistoryLabel: 'Geschiedenis wissen',
    lastCheckedLabel: 'Gecontroleerd',
    rerunLabel: 'Opnieuw uitvoeren',
    closeLabel: 'Sluiten',
    errors: {
      BAD_REQUEST: 'Voer een geldig EU-btw-nummer in.',
      INVALID_INPUT: 'VIES heeft het formaat van het btw-nummer afgewezen.',
      GLOBAL_MAX_CONCURRENT_REQ: 'VIES is druk. Probeer het zo opnieuw.',
      MS_MAX_CONCURRENT_REQ: 'Deze lidstaat is druk. Probeer het zo opnieuw.',
      SERVICE_UNAVAILABLE: 'De VIES-service is tijdelijk niet beschikbaar.',
      MS_UNAVAILABLE: 'De gevraagde lidstaat is tijdelijk niet beschikbaar.',
      TIMEOUT: 'De aanvraag duurde te lang. Probeer opnieuw.',
      UPSTREAM_ERROR: 'De service gaf een onverwacht antwoord terug.',
    },
  },
  de: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU-USt-IdNr.-Prufung',
    lookupSubtitle: 'Geben Sie eine USt-IdNr. ein, um sofort zu sehen, ob sie gultig ist und welche Firmendaten dazu gehoren.',
    countryLabel: 'Land',
    countryPickerTitle: 'Land auswahlen',
    vatLabel: 'USt-IdNr.',
    vatPlaceholder: '6388047V',
    vatHint: 'Fugen Sie die komplette USt-IdNr. ein oder nur den Nummernteil. Beispiel: IE6388047V',
    lookupButton: 'USt-IdNr. prufen',
    lookupButtonLoading: 'Wird gepruft...',
    resultTitle: 'Letztes Ergebnis',
    validLabel: 'Gultig',
    invalidLabel: 'Ungultig',
    companyLabel: 'Unternehmen',
    addressLabel: 'Adresse',
    requestDateLabel: 'Abfragedatum',
    sourceLabel: 'Quelle',
    emptyValueLabel: 'Vom Mitgliedstaat nicht zuruckgegeben',
    noticeTitle: 'Servicehinweis',
    noticeBody: 'VIES-Daten stammen von EU-Mitgliedstaaten. Verfugbarkeit und Firmendetails konnen je Land variieren.',
    historyTitle: 'Letzte Abfragen',
    historySubtitle: 'Auf diesem Gerat fur schnelle Wiederholungen gespeichert.',
    historySearchPlaceholder: 'Nach USt-IdNr., Firma oder Land suchen',
    historyEmptyLabel: 'Noch keine gespeicherten Abfragen.',
    historyEmptyHint: 'Fuhren Sie eine Prufung aus, dann erscheint sie hier automatisch.',
    historyLoadingLabel: 'Gespeicherte Abfragen werden geladen...',
    historyNoResultsLabel: 'Keine passenden Abfragen gefunden.',
    historyNoResultsHint: 'Versuchen Sie eine andere USt-IdNr., Firma oder ein anderes Land.',
    clearHistoryLabel: 'Verlauf loschen',
    lastCheckedLabel: 'Gepruft',
    rerunLabel: 'Erneut prufen',
    closeLabel: 'Schliessen',
    errors: {
      BAD_REQUEST: 'Geben Sie eine gultige EU-USt-IdNr. ein.',
      INVALID_INPUT: 'VIES hat das Format der USt-IdNr. abgelehnt.',
      GLOBAL_MAX_CONCURRENT_REQ: 'VIES ist ausgelastet. Bitte gleich erneut versuchen.',
      MS_MAX_CONCURRENT_REQ: 'Dieser Mitgliedstaat ist ausgelastet. Bitte gleich erneut versuchen.',
      SERVICE_UNAVAILABLE: 'Der VIES-Dienst ist vorubergehend nicht verfugbar.',
      MS_UNAVAILABLE: 'Der angefragte Mitgliedstaat ist vorubergehend nicht verfugbar.',
      TIMEOUT: 'Die Anfrage hat zu lange gedauert. Bitte erneut versuchen.',
      UPSTREAM_ERROR: 'Der Dienst hat unerwartet geantwortet.',
    },
  },
  fr: {
    appName: 'VAT Check EU',
    lookupTitle: 'Verification TVA UE',
    lookupSubtitle: 'Saisissez un numero de TVA pour voir tout de suite s il est valide et quelles informations d entreprise y sont liees.',
    countryLabel: 'Pays',
    countryPickerTitle: 'Choisir un pays',
    vatLabel: 'Numero de TVA',
    vatPlaceholder: '6388047V',
    vatHint: 'Collez le numero complet ou saisissez seulement la partie numerique. Exemple : IE6388047V',
    lookupButton: 'Verifier la TVA',
    lookupButtonLoading: 'Verification...',
    resultTitle: 'Dernier resultat',
    validLabel: 'Valide',
    invalidLabel: 'Invalide',
    companyLabel: 'Entreprise',
    addressLabel: 'Adresse',
    requestDateLabel: 'Date de requete',
    sourceLabel: 'Source',
    emptyValueLabel: 'Non renvoye par l etat membre',
    noticeTitle: 'Note de service',
    noticeBody: 'Les donnees VIES proviennent des etats membres de l UE. La disponibilite et les details peuvent varier selon le pays.',
    historyTitle: 'Recherches recentes',
    historySubtitle: 'Enregistrees sur cet appareil pour des relances rapides.',
    historySearchPlaceholder: 'Rechercher par TVA, entreprise ou pays',
    historyEmptyLabel: 'Aucune recherche enregistree pour le moment.',
    historyEmptyHint: 'Lancez une verification et elle apparaitra ici automatiquement.',
    historyLoadingLabel: 'Chargement des recherches enregistrees...',
    historyNoResultsLabel: 'Aucune recherche correspondante trouvee.',
    historyNoResultsHint: 'Essayez un autre numero de TVA, une autre entreprise ou un autre pays.',
    clearHistoryLabel: 'Effacer l historique',
    lastCheckedLabel: 'Verifie le',
    rerunLabel: 'Relancer',
    closeLabel: 'Fermer',
    errors: {
      BAD_REQUEST: 'Saisissez un numero de TVA UE valide.',
      INVALID_INPUT: 'VIES a rejete le format du numero de TVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'Le service VIES est occupe. Reessayez dans un instant.',
      MS_MAX_CONCURRENT_REQ: 'Cet etat membre est occupe. Reessayez dans un instant.',
      SERVICE_UNAVAILABLE: 'Le service VIES est temporairement indisponible.',
      MS_UNAVAILABLE: 'L etat membre demande est temporairement indisponible.',
      TIMEOUT: 'La requete a expire. Veuillez reessayer.',
      UPSTREAM_ERROR: 'Le service a retourne une reponse inattendue.',
    },
  },
  es: {
    appName: 'VAT Check EU',
    lookupTitle: 'Consulta de IVA UE',
    lookupSubtitle: 'Introduce un numero de IVA para ver al instante si es valido y que datos de empresa tiene asociados.',
    countryLabel: 'Pais',
    countryPickerTitle: 'Elegir pais',
    vatLabel: 'Numero de IVA',
    vatPlaceholder: '6388047V',
    vatHint: 'Pega el numero completo o introduce solo la parte numerica. Ejemplo: IE6388047V',
    lookupButton: 'Comprobar IVA',
    lookupButtonLoading: 'Comprobando...',
    resultTitle: 'Ultimo resultado',
    validLabel: 'Valido',
    invalidLabel: 'No valido',
    companyLabel: 'Empresa',
    addressLabel: 'Direccion',
    requestDateLabel: 'Fecha de consulta',
    sourceLabel: 'Fuente',
    emptyValueLabel: 'No devuelto por el estado miembro',
    noticeTitle: 'Nota del servicio',
    noticeBody: 'Los datos de VIES proceden de los estados miembros de la UE. La disponibilidad y los detalles pueden variar por pais.',
    historyTitle: 'Consultas recientes',
    historySubtitle: 'Guardadas en este dispositivo para volver a ejecutarlas rapido.',
    historySearchPlaceholder: 'Buscar por IVA, empresa o pais',
    historyEmptyLabel: 'Todavia no hay consultas guardadas.',
    historyEmptyHint: 'Haz una consulta y aparecera aqui automaticamente.',
    historyLoadingLabel: 'Cargando consultas guardadas...',
    historyNoResultsLabel: 'No se encontraron consultas coincidentes.',
    historyNoResultsHint: 'Prueba con otro IVA, empresa o pais.',
    clearHistoryLabel: 'Borrar historial',
    lastCheckedLabel: 'Consultado',
    rerunLabel: 'Ejecutar de nuevo',
    closeLabel: 'Cerrar',
    errors: {
      BAD_REQUEST: 'Introduce un numero de IVA de la UE valido.',
      INVALID_INPUT: 'VIES rechazo el formato del numero de IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'El servicio VIES esta ocupado. Intentalo de nuevo en un momento.',
      MS_MAX_CONCURRENT_REQ: 'Ese estado miembro esta ocupado. Intentalo de nuevo en un momento.',
      SERVICE_UNAVAILABLE: 'El servicio VIES no esta disponible temporalmente.',
      MS_UNAVAILABLE: 'El estado miembro solicitado no esta disponible temporalmente.',
      TIMEOUT: 'La solicitud ha tardado demasiado. Intentalo de nuevo.',
      UPSTREAM_ERROR: 'El servicio devolvio una respuesta inesperada.',
    },
  },
  it: {
    appName: 'VAT Check EU',
    lookupTitle: 'Controllo IVA UE',
    lookupSubtitle: 'Inserisci una partita IVA per vedere subito se e valida e quali dati aziendali risultano associati.',
    countryLabel: 'Paese',
    countryPickerTitle: 'Scegli un paese',
    vatLabel: 'Partita IVA',
    vatPlaceholder: '6388047V',
    vatHint: 'Incolla il numero completo oppure inserisci solo la parte numerica. Esempio: IE6388047V',
    lookupButton: 'Controlla IVA',
    lookupButtonLoading: 'Controllo in corso...',
    resultTitle: 'Ultimo risultato',
    validLabel: 'Valida',
    invalidLabel: 'Non valida',
    companyLabel: 'Azienda',
    addressLabel: 'Indirizzo',
    requestDateLabel: 'Data richiesta',
    sourceLabel: 'Fonte',
    emptyValueLabel: 'Non restituito dallo stato membro',
    noticeTitle: 'Nota di servizio',
    noticeBody: 'I dati VIES provengono dagli stati membri dell UE. Disponibilita e dettagli possono variare da paese a paese.',
    historyTitle: 'Ricerche recenti',
    historySubtitle: 'Salvate su questo dispositivo per rieseguirle rapidamente.',
    historySearchPlaceholder: 'Cerca per IVA, azienda o paese',
    historyEmptyLabel: 'Nessuna ricerca salvata.',
    historyEmptyHint: 'Esegui una verifica e apparira qui automaticamente.',
    historyLoadingLabel: 'Caricamento delle ricerche salvate...',
    historyNoResultsLabel: 'Nessuna ricerca corrispondente trovata.',
    historyNoResultsHint: 'Prova con un altra partita IVA, azienda o paese.',
    clearHistoryLabel: 'Cancella cronologia',
    lastCheckedLabel: 'Controllata',
    rerunLabel: 'Esegui di nuovo',
    closeLabel: 'Chiudi',
    errors: {
      BAD_REQUEST: 'Inserisci una partita IVA UE valida.',
      INVALID_INPUT: 'VIES ha rifiutato il formato della partita IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'Il servizio VIES e occupato. Riprova tra poco.',
      MS_MAX_CONCURRENT_REQ: 'Questo stato membro e occupato. Riprova tra poco.',
      SERVICE_UNAVAILABLE: 'Il servizio VIES e temporaneamente non disponibile.',
      MS_UNAVAILABLE: 'Lo stato membro richiesto e temporaneamente non disponibile.',
      TIMEOUT: 'La richiesta ha impiegato troppo tempo. Riprova.',
      UPSTREAM_ERROR: 'Il servizio ha restituito una risposta inattesa.',
    },
  },
  pt: {
    appName: 'VAT Check EU',
    lookupTitle: 'Consulta IVA UE',
    lookupSubtitle: 'Introduza um numero de IVA para ver de imediato se e valido e quais os dados da empresa associados.',
    countryLabel: 'Pais',
    countryPickerTitle: 'Escolher pais',
    vatLabel: 'Numero de IVA',
    vatPlaceholder: '6388047V',
    vatHint: 'Cole o numero completo ou introduza apenas a parte numerica. Exemplo: IE6388047V',
    lookupButton: 'Validar IVA',
    lookupButtonLoading: 'A validar...',
    resultTitle: 'Ultimo resultado',
    validLabel: 'Valido',
    invalidLabel: 'Invalido',
    companyLabel: 'Empresa',
    addressLabel: 'Morada',
    requestDateLabel: 'Data do pedido',
    sourceLabel: 'Fonte',
    emptyValueLabel: 'Nao devolvido pelo estado membro',
    noticeTitle: 'Nota de servico',
    noticeBody: 'Os dados VIES provem dos estados membros da UE. A disponibilidade e os detalhes podem variar por pais.',
    historyTitle: 'Consultas recentes',
    historySubtitle: 'Guardadas neste dispositivo para nova execucao rapida.',
    historySearchPlaceholder: 'Pesquisar por IVA, empresa ou pais',
    historyEmptyLabel: 'Ainda nao existem consultas guardadas.',
    historyEmptyHint: 'Execute uma consulta e ela aparecera aqui automaticamente.',
    historyLoadingLabel: 'A carregar consultas guardadas...',
    historyNoResultsLabel: 'Nao foram encontradas consultas correspondentes.',
    historyNoResultsHint: 'Experimente outro IVA, empresa ou pais.',
    clearHistoryLabel: 'Limpar historico',
    lastCheckedLabel: 'Consultado',
    rerunLabel: 'Executar novamente',
    closeLabel: 'Fechar',
    errors: {
      BAD_REQUEST: 'Introduza um numero de IVA da UE valido.',
      INVALID_INPUT: 'O VIES rejeitou o formato do numero de IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'O servico VIES esta ocupado. Tente novamente daqui a pouco.',
      MS_MAX_CONCURRENT_REQ: 'Esse estado membro esta ocupado. Tente novamente daqui a pouco.',
      SERVICE_UNAVAILABLE: 'O servico VIES esta temporariamente indisponivel.',
      MS_UNAVAILABLE: 'O estado membro pedido esta temporariamente indisponivel.',
      TIMEOUT: 'O pedido demorou demasiado tempo. Tente novamente.',
      UPSTREAM_ERROR: 'O servico devolveu uma resposta inesperada.',
    },
  },
};

const billingTranslations: Record<SupportedLanguage, BillingTranslationSet> = {
  en: {
    billingTitle: 'Subscription',
    billingSubtitle: 'Use your two free lookups, then unlock unlimited VAT checks with the monthly plan.',
    freeLookupsIncludedLabel: '2 free lookups included before billing starts.',
    freeLookupLeftSingularLabel: 'free lookup left',
    freeLookupsLeftLabel: 'free lookups left',
    freeLookupAllowanceLabel: 'Free lookup allowance used',
    freeLimitReachedBody: 'You have used your two free lookups. Subscribe to continue with unlimited checks.',
    lookupLockedLabel: 'Unlock unlimited lookups',
    manageSubscriptionLabel: 'Manage subscription',
    mobileOnlyBillingLabel: 'Subscriptions are available only in the iOS and Android apps.',
    monthlyPlanLabel: 'Unlimited plan',
    purchaseUnavailableBody: 'Add your RevenueCat public keys to enable purchases in this build.',
    restorePurchasesLabel: 'Restore purchases',
    restorePurchasesLoadingLabel: 'Restoring...',
    subscribeLabel: 'Subscribe for unlimited',
    subscribeLoadingLabel: 'Starting purchase...',
    subscriptionSetupHint: 'Create a current RevenueCat offering with a monthly package to sell the subscription.',
    unlimitedAccessLabel: 'Unlimited active',
    unlimitedLookupsLabel: 'Unlimited VAT lookups',
  },
  nl: {
    billingTitle: 'Abonnement',
    billingSubtitle: 'Gebruik je twee gratis controles en ontgrendel daarna onbeperkte btw-controles met het maandplan.',
    freeLookupsIncludedLabel: '2 gratis controles inbegrepen voordat betaling start.',
    freeLookupLeftSingularLabel: 'gratis controle over',
    freeLookupsLeftLabel: 'gratis controles over',
    freeLookupAllowanceLabel: 'Gebruikte gratis controles',
    freeLimitReachedBody: 'Je hebt je twee gratis controles gebruikt. Neem een abonnement voor onbeperkte controles.',
    lookupLockedLabel: 'Ontgrendel onbeperkt',
    manageSubscriptionLabel: 'Beheer abonnement',
    mobileOnlyBillingLabel: 'Abonnementen zijn alleen beschikbaar in de iOS- en Android-apps.',
    monthlyPlanLabel: 'Onbeperkt plan',
    purchaseUnavailableBody: 'Voeg je RevenueCat publieke sleutels toe om aankopen in deze build te activeren.',
    restorePurchasesLabel: 'Aankopen herstellen',
    restorePurchasesLoadingLabel: 'Herstellen...',
    subscribeLabel: 'Abonneer voor onbeperkt',
    subscribeLoadingLabel: 'Aankoop starten...',
    subscriptionSetupHint: 'Maak een huidige RevenueCat-offering met een maandpakket om het abonnement te verkopen.',
    unlimitedAccessLabel: 'Onbeperkt actief',
    unlimitedLookupsLabel: 'Onbeperkte btw-controles',
  },
  de: {
    billingTitle: 'Abonnement',
    billingSubtitle: 'Nutzen Sie zwei kostenlose Abfragen und schalten Sie danach unbegrenzte VAT-Prufungen mit dem Monatsplan frei.',
    freeLookupsIncludedLabel: '2 kostenlose Abfragen vor dem Abo enthalten.',
    freeLookupLeftSingularLabel: 'kostenlose Abfrage ubrig',
    freeLookupsLeftLabel: 'kostenlose Abfragen ubrig',
    freeLookupAllowanceLabel: 'Verbrauchte Gratis-Abfragen',
    freeLimitReachedBody: 'Ihre zwei kostenlosen Abfragen sind verbraucht. Abonnieren Sie fur unbegrenzte Prufungen.',
    lookupLockedLabel: 'Unbegrenzt freischalten',
    manageSubscriptionLabel: 'Abo verwalten',
    mobileOnlyBillingLabel: 'Abonnements sind nur in den iOS- und Android-Apps verfugbar.',
    monthlyPlanLabel: 'Unbegrenzt-Plan',
    purchaseUnavailableBody: 'Fugen Sie Ihre offentlichen RevenueCat-Schlussel hinzu, um Kaufe in diesem Build zu aktivieren.',
    restorePurchasesLabel: 'Kaufe wiederherstellen',
    restorePurchasesLoadingLabel: 'Wird wiederhergestellt...',
    subscribeLabel: 'Fur unbegrenzt abonnieren',
    subscribeLoadingLabel: 'Kauf wird gestartet...',
    subscriptionSetupHint: 'Erstellen Sie in RevenueCat ein aktuelles Offering mit einem Monatspaket fur das Abo.',
    unlimitedAccessLabel: 'Unbegrenzt aktiv',
    unlimitedLookupsLabel: 'Unbegrenzte VAT-Prufungen',
  },
  fr: {
    billingTitle: 'Abonnement',
    billingSubtitle: 'Utilisez vos deux recherches gratuites puis debloquez les verifications illimitees avec le forfait mensuel.',
    freeLookupsIncludedLabel: '2 recherches gratuites incluses avant paiement.',
    freeLookupLeftSingularLabel: 'recherche gratuite restante',
    freeLookupsLeftLabel: 'recherches gratuites restantes',
    freeLookupAllowanceLabel: 'Quota gratuit utilise',
    freeLimitReachedBody: 'Vos deux recherches gratuites sont utilisees. Abonnez-vous pour continuer sans limite.',
    lookupLockedLabel: 'Debloquer illimite',
    manageSubscriptionLabel: 'Gerer l abonnement',
    mobileOnlyBillingLabel: 'Les abonnements sont disponibles uniquement dans les apps iOS et Android.',
    monthlyPlanLabel: 'Forfait illimite',
    purchaseUnavailableBody: 'Ajoutez vos cles publiques RevenueCat pour activer les achats dans cette build.',
    restorePurchasesLabel: 'Restaurer les achats',
    restorePurchasesLoadingLabel: 'Restauration...',
    subscribeLabel: 'S abonner en illimite',
    subscribeLoadingLabel: 'Demarrage de l achat...',
    subscriptionSetupHint: 'Creez une offering RevenueCat courante avec un package mensuel pour vendre l abonnement.',
    unlimitedAccessLabel: 'Illimite actif',
    unlimitedLookupsLabel: 'Recherches TVA illimitees',
  },
  es: {
    billingTitle: 'Suscripcion',
    billingSubtitle: 'Usa tus dos consultas gratis y despues desbloquea verificaciones ilimitadas con el plan mensual.',
    freeLookupsIncludedLabel: '2 consultas gratis incluidas antes del cobro.',
    freeLookupLeftSingularLabel: 'consulta gratis restante',
    freeLookupsLeftLabel: 'consultas gratis restantes',
    freeLookupAllowanceLabel: 'Consultas gratis usadas',
    freeLimitReachedBody: 'Ya usaste tus dos consultas gratis. Suscribete para continuar sin limite.',
    lookupLockedLabel: 'Desbloquear ilimitado',
    manageSubscriptionLabel: 'Gestionar suscripcion',
    mobileOnlyBillingLabel: 'Las suscripciones solo estan disponibles en las apps de iOS y Android.',
    monthlyPlanLabel: 'Plan ilimitado',
    purchaseUnavailableBody: 'Anade tus claves publicas de RevenueCat para activar compras en esta build.',
    restorePurchasesLabel: 'Restaurar compras',
    restorePurchasesLoadingLabel: 'Restaurando...',
    subscribeLabel: 'Suscribirse sin limite',
    subscribeLoadingLabel: 'Iniciando compra...',
    subscriptionSetupHint: 'Crea una offering actual en RevenueCat con un paquete mensual para vender la suscripcion.',
    unlimitedAccessLabel: 'Ilimitado activo',
    unlimitedLookupsLabel: 'Consultas IVA ilimitadas',
  },
  it: {
    billingTitle: 'Abbonamento',
    billingSubtitle: 'Usa le tue due ricerche gratuite, poi sblocca verifiche illimitate con il piano mensile.',
    freeLookupsIncludedLabel: '2 ricerche gratuite incluse prima del pagamento.',
    freeLookupLeftSingularLabel: 'ricerca gratuita rimasta',
    freeLookupsLeftLabel: 'ricerche gratuite rimaste',
    freeLookupAllowanceLabel: 'Ricerche gratuite usate',
    freeLimitReachedBody: 'Hai usato le tue due ricerche gratuite. Abbonati per continuare senza limiti.',
    lookupLockedLabel: 'Sblocca illimitato',
    manageSubscriptionLabel: 'Gestisci abbonamento',
    mobileOnlyBillingLabel: 'Gli abbonamenti sono disponibili solo nelle app iOS e Android.',
    monthlyPlanLabel: 'Piano illimitato',
    purchaseUnavailableBody: 'Aggiungi le chiavi pubbliche RevenueCat per abilitare gli acquisti in questa build.',
    restorePurchasesLabel: 'Ripristina acquisti',
    restorePurchasesLoadingLabel: 'Ripristino...',
    subscribeLabel: 'Abbonati senza limiti',
    subscribeLoadingLabel: 'Avvio acquisto...',
    subscriptionSetupHint: 'Crea un offering corrente in RevenueCat con un pacchetto mensile per vendere l abbonamento.',
    unlimitedAccessLabel: 'Illimitato attivo',
    unlimitedLookupsLabel: 'Ricerche IVA illimitate',
  },
  pt: {
    billingTitle: 'Subscricao',
    billingSubtitle: 'Use as suas duas consultas gratuitas e depois desbloqueie verificacoes ilimitadas com o plano mensal.',
    freeLookupsIncludedLabel: '2 consultas gratuitas incluidas antes da cobranca.',
    freeLookupLeftSingularLabel: 'consulta gratuita restante',
    freeLookupsLeftLabel: 'consultas gratuitas restantes',
    freeLookupAllowanceLabel: 'Consultas gratuitas usadas',
    freeLimitReachedBody: 'Ja usou as suas duas consultas gratuitas. Subscreva para continuar sem limite.',
    lookupLockedLabel: 'Desbloquear ilimitado',
    manageSubscriptionLabel: 'Gerir subscricao',
    mobileOnlyBillingLabel: 'As subscricoes so estao disponiveis nas apps iOS e Android.',
    monthlyPlanLabel: 'Plano ilimitado',
    purchaseUnavailableBody: 'Adicione as suas chaves publicas RevenueCat para ativar compras nesta build.',
    restorePurchasesLabel: 'Restaurar compras',
    restorePurchasesLoadingLabel: 'A restaurar...',
    subscribeLabel: 'Subscrever ilimitado',
    subscribeLoadingLabel: 'A iniciar compra...',
    subscriptionSetupHint: 'Crie uma offering atual no RevenueCat com um pacote mensal para vender a subscricao.',
    unlimitedAccessLabel: 'Ilimitado ativo',
    unlimitedLookupsLabel: 'Consultas IVA ilimitadas',
  },
};

const settingsTranslations: Record<SupportedLanguage, SettingsTranslationSet> = {
  en: {
    settingsTitle: 'Settings',
    settingsSubtitle: 'Manage your plan and app preferences.',
    planSectionLabel: 'Your plan',
    statusActiveTitle: 'Pro · Unlimited',
    statusActiveBody: 'You have unlimited VAT lookups. Thanks for subscribing!',
    statusFreeTitle: 'Free plan',
    statusFreeBody: 'Unlock unlimited VAT lookups with the monthly plan.',
    freeChecksUsedLabel: '{used} of {limit} free checks used',
    planLabel: 'Plan',
    renewsLabel: 'Renews',
    expiresLabel: 'Expires',
    lifetimeLabel: 'Lifetime access',
    autoRenewNote: isAndroidStore
      ? 'Subscriptions auto-renew until canceled. Manage or cancel anytime in your Google Play settings.'
      : 'Subscriptions auto-renew until canceled. Manage or cancel anytime in your App Store settings.',
    unlockButton: 'Unlock unlimited',
    manageButton: 'Manage subscription',
    restoreButton: 'Restore purchases',
    restoringLabel: 'Restoring…',
    supportSectionLabel: 'Support & legal',
    privacyLabel: 'Privacy policy',
    termsLabel: 'Terms of use',
    contactLabel: 'Contact support',
    aboutSectionLabel: 'About',
    versionLabel: 'Version',
    dataPrivacyNote: 'Lookups are processed via the EU VIES service. History is stored only on this device.',
  },
  nl: {
    settingsTitle: 'Instellingen',
    settingsSubtitle: 'Beheer je abonnement en voorkeuren.',
    planSectionLabel: 'Jouw abonnement',
    statusActiveTitle: 'Pro · Onbeperkt',
    statusActiveBody: 'Je hebt onbeperkte btw-controles. Bedankt voor je abonnement!',
    statusFreeTitle: 'Gratis abonnement',
    statusFreeBody: 'Ontgrendel onbeperkte btw-controles met het maandplan.',
    freeChecksUsedLabel: '{used} van {limit} gratis controles gebruikt',
    planLabel: 'Abonnement',
    renewsLabel: 'Verlengt',
    expiresLabel: 'Verloopt',
    lifetimeLabel: 'Levenslange toegang',
    autoRenewNote: isAndroidStore
      ? 'Abonnementen verlengen automatisch tot je opzegt. Beheer of annuleer altijd in je Google Play-instellingen.'
      : 'Abonnementen verlengen automatisch tot je opzegt. Beheer of annuleer altijd in je App Store-instellingen.',
    unlockButton: 'Ontgrendel onbeperkt',
    manageButton: 'Abonnement beheren',
    restoreButton: 'Aankopen herstellen',
    restoringLabel: 'Herstellen…',
    supportSectionLabel: 'Ondersteuning & juridisch',
    privacyLabel: 'Privacybeleid',
    termsLabel: 'Gebruiksvoorwaarden',
    contactLabel: 'Contact opnemen',
    aboutSectionLabel: 'Over',
    versionLabel: 'Versie',
    dataPrivacyNote: 'Controles verlopen via de EU VIES-service. Geschiedenis staat alleen op dit apparaat.',
  },
  de: {
    settingsTitle: 'Einstellungen',
    settingsSubtitle: 'Verwalten Sie Ihr Abo und Ihre Einstellungen.',
    planSectionLabel: 'Ihr Tarif',
    statusActiveTitle: 'Pro · Unbegrenzt',
    statusActiveBody: 'Sie haben unbegrenzte VAT-Abfragen. Danke für Ihr Abo!',
    statusFreeTitle: 'Kostenloser Tarif',
    statusFreeBody: 'Schalten Sie unbegrenzte VAT-Abfragen mit dem Monatsplan frei.',
    freeChecksUsedLabel: '{used} von {limit} kostenlosen Abfragen genutzt',
    planLabel: 'Tarif',
    renewsLabel: 'Verlängert sich',
    expiresLabel: 'Läuft ab',
    lifetimeLabel: 'Lebenslanger Zugang',
    autoRenewNote: isAndroidStore
      ? 'Abos verlängern sich automatisch bis zur Kündigung. Verwalten oder kündigen Sie jederzeit in den Google Play-Einstellungen.'
      : 'Abos verlängern sich automatisch bis zur Kündigung. Verwalten oder kündigen Sie jederzeit in den App-Store-Einstellungen.',
    unlockButton: 'Unbegrenzt freischalten',
    manageButton: 'Abo verwalten',
    restoreButton: 'Käufe wiederherstellen',
    restoringLabel: 'Wird wiederhergestellt…',
    supportSectionLabel: 'Support & Rechtliches',
    privacyLabel: 'Datenschutz',
    termsLabel: 'Nutzungsbedingungen',
    contactLabel: 'Support kontaktieren',
    aboutSectionLabel: 'Über',
    versionLabel: 'Version',
    dataPrivacyNote: 'Abfragen laufen über den EU-VIES-Dienst. Der Verlauf bleibt nur auf diesem Gerät.',
  },
  fr: {
    settingsTitle: 'Réglages',
    settingsSubtitle: 'Gérez votre abonnement et vos préférences.',
    planSectionLabel: 'Votre formule',
    statusActiveTitle: 'Pro · Illimité',
    statusActiveBody: 'Vous avez des recherches TVA illimitées. Merci de votre abonnement !',
    statusFreeTitle: 'Formule gratuite',
    statusFreeBody: 'Débloquez les recherches TVA illimitées avec le forfait mensuel.',
    freeChecksUsedLabel: '{used} sur {limit} recherches gratuites utilisées',
    planLabel: 'Formule',
    renewsLabel: 'Renouvellement',
    expiresLabel: 'Expire',
    lifetimeLabel: 'Accès à vie',
    autoRenewNote: isAndroidStore
      ? 'Les abonnements se renouvellent automatiquement jusqu’à résiliation. Gérez ou résiliez à tout moment dans vos réglages Google Play.'
      : 'Les abonnements se renouvellent automatiquement jusqu’à résiliation. Gérez ou résiliez à tout moment dans vos réglages App Store.',
    unlockButton: 'Débloquer illimité',
    manageButton: 'Gérer l’abonnement',
    restoreButton: 'Restaurer les achats',
    restoringLabel: 'Restauration…',
    supportSectionLabel: 'Aide & mentions légales',
    privacyLabel: 'Politique de confidentialité',
    termsLabel: 'Conditions d’utilisation',
    contactLabel: 'Contacter le support',
    aboutSectionLabel: 'À propos',
    versionLabel: 'Version',
    dataPrivacyNote: 'Les recherches passent par le service VIES de l’UE. L’historique reste sur cet appareil.',
  },
  es: {
    settingsTitle: 'Ajustes',
    settingsSubtitle: 'Gestiona tu suscripción y preferencias.',
    planSectionLabel: 'Tu plan',
    statusActiveTitle: 'Pro · Ilimitado',
    statusActiveBody: 'Tienes consultas de IVA ilimitadas. ¡Gracias por suscribirte!',
    statusFreeTitle: 'Plan gratuito',
    statusFreeBody: 'Desbloquea consultas de IVA ilimitadas con el plan mensual.',
    freeChecksUsedLabel: '{used} de {limit} consultas gratis usadas',
    planLabel: 'Plan',
    renewsLabel: 'Se renueva',
    expiresLabel: 'Caduca',
    lifetimeLabel: 'Acceso de por vida',
    autoRenewNote: isAndroidStore
      ? 'Las suscripciones se renuevan automáticamente hasta que las canceles. Gestiónalas o cancélalas cuando quieras en los ajustes de Google Play.'
      : 'Las suscripciones se renuevan automáticamente hasta que las canceles. Gestiónalas o cancélalas cuando quieras en los ajustes de la App Store.',
    unlockButton: 'Desbloquear ilimitado',
    manageButton: 'Gestionar suscripción',
    restoreButton: 'Restaurar compras',
    restoringLabel: 'Restaurando…',
    supportSectionLabel: 'Ayuda y legal',
    privacyLabel: 'Política de privacidad',
    termsLabel: 'Términos de uso',
    contactLabel: 'Contactar con soporte',
    aboutSectionLabel: 'Acerca de',
    versionLabel: 'Versión',
    dataPrivacyNote: 'Las consultas se procesan vía el servicio VIES de la UE. El historial se guarda solo en este dispositivo.',
  },
  it: {
    settingsTitle: 'Impostazioni',
    settingsSubtitle: 'Gestisci abbonamento e preferenze.',
    planSectionLabel: 'Il tuo piano',
    statusActiveTitle: 'Pro · Illimitato',
    statusActiveBody: 'Hai ricerche IVA illimitate. Grazie per l’abbonamento!',
    statusFreeTitle: 'Piano gratuito',
    statusFreeBody: 'Sblocca ricerche IVA illimitate con il piano mensile.',
    freeChecksUsedLabel: '{used} di {limit} ricerche gratuite usate',
    planLabel: 'Piano',
    renewsLabel: 'Si rinnova',
    expiresLabel: 'Scade',
    lifetimeLabel: 'Accesso a vita',
    autoRenewNote: isAndroidStore
      ? 'Gli abbonamenti si rinnovano automaticamente fino alla disdetta. Gestiscili o annullali quando vuoi nelle impostazioni di Google Play.'
      : 'Gli abbonamenti si rinnovano automaticamente fino alla disdetta. Gestiscili o annullali quando vuoi nelle impostazioni dell’App Store.',
    unlockButton: 'Sblocca illimitato',
    manageButton: 'Gestisci abbonamento',
    restoreButton: 'Ripristina acquisti',
    restoringLabel: 'Ripristino…',
    supportSectionLabel: 'Assistenza e note legali',
    privacyLabel: 'Informativa sulla privacy',
    termsLabel: 'Termini d’uso',
    contactLabel: 'Contatta l’assistenza',
    aboutSectionLabel: 'Informazioni',
    versionLabel: 'Versione',
    dataPrivacyNote: 'Le ricerche passano dal servizio VIES dell’UE. La cronologia resta su questo dispositivo.',
  },
  pt: {
    settingsTitle: 'Definições',
    settingsSubtitle: 'Faça a gestão da subscrição e preferências.',
    planSectionLabel: 'O seu plano',
    statusActiveTitle: 'Pro · Ilimitado',
    statusActiveBody: 'Tem consultas de IVA ilimitadas. Obrigado por subscrever!',
    statusFreeTitle: 'Plano gratuito',
    statusFreeBody: 'Desbloqueie consultas de IVA ilimitadas com o plano mensal.',
    freeChecksUsedLabel: '{used} de {limit} consultas gratuitas usadas',
    planLabel: 'Plano',
    renewsLabel: 'Renova',
    expiresLabel: 'Expira',
    lifetimeLabel: 'Acesso vitalício',
    autoRenewNote: isAndroidStore
      ? 'As subscrições renovam automaticamente até cancelar. Faça a gestão ou cancele quando quiser nas definições do Google Play.'
      : 'As subscrições renovam automaticamente até cancelar. Faça a gestão ou cancele quando quiser nas definições da App Store.',
    unlockButton: 'Desbloquear ilimitado',
    manageButton: 'Gerir subscrição',
    restoreButton: 'Restaurar compras',
    restoringLabel: 'A restaurar…',
    supportSectionLabel: 'Apoio e termos legais',
    privacyLabel: 'Política de privacidade',
    termsLabel: 'Termos de utilização',
    contactLabel: 'Contactar o apoio',
    aboutSectionLabel: 'Sobre',
    versionLabel: 'Versão',
    dataPrivacyNote: 'As consultas passam pelo serviço VIES da UE. O histórico fica apenas neste dispositivo.',
  },
};

const supportedCountryCodes = new Set([
  'AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'EL', 'ES', 'FI', 'FR', 'HR', 'HU', 'IE',
  'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK', 'XI'
]);

function resolveLanguage(languageCode: string | null, languageTag: string) {
  const normalizedCode = (languageCode ?? languageTag.split('-')[0] ?? 'en').toLowerCase();

  if (normalizedCode in translations) {
    return normalizedCode as SupportedLanguage;
  }

  return 'en';
}

export function getCountryCodeForRegion(regionCode: string | null) {
  if (!regionCode) {
    return 'NL';
  }

  const normalizedRegion = regionCode.toUpperCase();

  if (normalizedRegion === 'GR') {
    return 'EL';
  }

  if (normalizedRegion === 'GB') {
    return 'XI';
  }

  return supportedCountryCodes.has(normalizedRegion) ? normalizedRegion : 'NL';
}

function parseDisplayDate(value: string) {
  const viesDateMatch = value.match(/^(\d{4}-\d{2}-\d{2})(?:[+-]\d{2}:\d{2})?$/);

  if (viesDateMatch) {
    return new Date(`${viesDateMatch[1]}T12:00:00`);
  }

  const parsedDate = new Date(value);

  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

export function useI18n() {
  const [locale] = useLocales();
  const language = resolveLanguage(locale.languageCode, locale.languageTag);
  const t = translations[language];

  function formatDate(value: string) {
    const parsedDate = parseDisplayDate(value);

    if (!parsedDate) {
      return value;
    }

    return new Intl.DateTimeFormat(locale.languageTag, { dateStyle: 'medium' }).format(parsedDate);
  }

  function formatDateTime(value: string) {
    const parsedDate = parseDisplayDate(value);

    if (!parsedDate) {
      return value;
    }

    return new Intl.DateTimeFormat(locale.languageTag, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(parsedDate);
  }

  function translateError(code: VatLookupApiErrorCode) {
    return t.errors[code] ?? translations.en.errors[code];
  }

  function formatFreeLookupsLeft(count: number) {
    return `${count} ${count === 1 ? billingTranslations[language].freeLookupLeftSingularLabel : billingTranslations[language].freeLookupsLeftLabel}`;
  }

  return {
    billing: billingTranslations[language] ?? billingTranslations.en,
    settings: settingsTranslations[language] ?? settingsTranslations.en,
    formatFreeLookupsLeft,
    formatDate,
    formatDateTime,
    regionCode: locale.regionCode,
    t,
    translateError,
  };
}

import { useLocales } from 'expo-localization';
import { Platform } from 'react-native';

import type { VatLookupErrorCode } from '@vat-check/shared';

import type { BillingErrorCode } from '@/context/billing-context';

const isAndroidStore = Platform.OS === 'android';

type SupportedLanguage = 'de' | 'en' | 'es' | 'fr' | 'it' | 'nl' | 'pt';

type BillingTranslationSet = {
  billingErrors: Record<BillingErrorCode, string>;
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
  restoreSuccessLabel: string;
  restoreNothingLabel: string;
  supportSectionLabel: string;
  privacyLabel: string;
  termsLabel: string;
  contactLabel: string;
  aboutSectionLabel: string;
  versionLabel: string;
  dataPrivacyNote: string;
};

type ProofTranslationSet = {
  ownVatTitle: string;
  ownVatBody: string;
  ownVatSave: string;
  ownVatRemove: string;
  ownVatInvalid: string;
  consultationLabel: string;
  consultationUnavailable: string;
  requesterRejected: string;
  setupPrompt: string;
  requesterLabel: string;
  pdfButton: string;
  pdfTitle: string;
  pdfErrorTitle: string;
  pdfErrorBody: string;
  pdfFootnote: string;
};

type TranslationSet = {
  addressLabel: string;
  appName: string;
  cancelLabel: string;
  clearHistoryConfirmBody: string;
  clearHistoryConfirmTitle: string;
  clearHistoryLabel: string;
  clipboardNoVatLabel: string;
  clipboardPasteLabel: string;
  closeLabel: string;
  companyLabel: string;
  copiedLabel: string;
  copyAccessibilityLabel: string;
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
  savedResultLabel: string;
  retryLabel: string;
  shareLabel: string;
  sourceLabel: string;
  validLabel: string;
  vatHint: string;
  vatLabel: string;
  errors: Record<VatLookupErrorCode, string>;
};

const translations: Record<SupportedLanguage, TranslationSet> = {
  en: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU VAT lookup',
    lookupSubtitle: 'Enter a VAT number to see if it is valid and view the registered business details.',
    countryLabel: 'Country',
    countryPickerTitle: 'Choose country',
    vatLabel: 'VAT number',
    vatHint: 'Paste the full VAT number or enter only the body. Example: {example}',
    lookupButton: 'Check VAT',
    lookupButtonLoading: 'Checking...',
    resultTitle: 'Latest result',
    savedResultLabel: 'Saved result',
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
    historySubtitle: 'Every check is saved on this device.',
    historySearchPlaceholder: 'Search by VAT, company, or country',
    historyEmptyLabel: 'No saved lookups yet.',
    historyEmptyHint: 'Run a lookup and it will appear here automatically.',
    historyLoadingLabel: 'Loading saved lookups...',
    historyNoResultsLabel: 'No matching lookups found.',
    historyNoResultsHint: 'Try a different VAT number, company name, or country.',
    clearHistoryLabel: 'Clear history',
    clearHistoryConfirmTitle: 'Clear history?',
    clearHistoryConfirmBody:
      'This deletes all {count} saved lookups on this device. This cannot be undone.',
    cancelLabel: 'Cancel',
    lastCheckedLabel: 'Checked',
    rerunLabel: 'Check again',
    retryLabel: 'Try again',
    shareLabel: 'Share',
    copiedLabel: 'Copied',
    copyAccessibilityLabel: 'Copy {label}',
    clipboardPasteLabel: 'Paste from clipboard',
    clipboardNoVatLabel: 'No VAT number found on the clipboard.',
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
      NETWORK_ERROR: 'No connection. Check your internet and try again.',
    },
  },
  nl: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU-btw-controle',
    lookupSubtitle: 'Voer een btw-nummer in om meteen te zien of het geldig is en welke bedrijfsgegevens erbij horen.',
    countryLabel: 'Land',
    countryPickerTitle: 'Kies een land',
    vatLabel: 'Btw-nummer',
    vatHint: 'Plak het volledige btw-nummer of voer alleen het nummerdeel in. Voorbeeld: {example}',
    lookupButton: 'Controleer btw',
    lookupButtonLoading: 'Bezig met controleren...',
    resultTitle: 'Laatste resultaat',
    savedResultLabel: 'Opgeslagen resultaat',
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
    historySubtitle: 'Elke controle wordt op dit apparaat bewaard.',
    historySearchPlaceholder: 'Zoek op btw, bedrijf of land',
    historyEmptyLabel: 'Nog geen opgeslagen controles.',
    historyEmptyHint: 'Voer een controle uit en deze verschijnt hier automatisch.',
    historyLoadingLabel: 'Opgeslagen controles laden...',
    historyNoResultsLabel: 'Geen overeenkomende controles gevonden.',
    historyNoResultsHint: 'Probeer een ander btw-nummer, bedrijfsnaam of land.',
    clearHistoryLabel: 'Geschiedenis wissen',
    clearHistoryConfirmTitle: 'Geschiedenis wissen?',
    clearHistoryConfirmBody:
      'Hiermee verwijder je alle {count} opgeslagen controles op dit apparaat. Dit kan niet ongedaan worden gemaakt.',
    cancelLabel: 'Annuleren',
    lastCheckedLabel: 'Gecontroleerd',
    rerunLabel: 'Opnieuw controleren',
    retryLabel: 'Opnieuw proberen',
    shareLabel: 'Delen',
    copiedLabel: 'Gekopieerd',
    copyAccessibilityLabel: '{label} kopiëren',
    clipboardPasteLabel: 'Plakken vanaf klembord',
    clipboardNoVatLabel: 'Geen btw-nummer op het klembord gevonden.',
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
      NETWORK_ERROR: 'Geen verbinding. Controleer je internet en probeer het opnieuw.',
    },
  },
  de: {
    appName: 'VAT Check EU',
    lookupTitle: 'EU-USt-IdNr.-Prüfung',
    lookupSubtitle: 'Geben Sie eine USt-IdNr. ein, um sofort zu sehen, ob sie gültig ist und welche Firmendaten dazu gehören.',
    countryLabel: 'Land',
    countryPickerTitle: 'Land auswählen',
    vatLabel: 'USt-IdNr.',
    vatHint: 'Fügen Sie die komplette USt-IdNr. ein oder nur den Nummernteil. Beispiel: {example}',
    lookupButton: 'USt-IdNr. prüfen',
    lookupButtonLoading: 'Wird geprüft...',
    resultTitle: 'Letztes Ergebnis',
    savedResultLabel: 'Gespeichertes Ergebnis',
    validLabel: 'Gültig',
    invalidLabel: 'Ungültig',
    companyLabel: 'Unternehmen',
    addressLabel: 'Adresse',
    requestDateLabel: 'Abfragedatum',
    sourceLabel: 'Quelle',
    emptyValueLabel: 'Vom Mitgliedstaat nicht zurückgegeben',
    noticeTitle: 'Servicehinweis',
    noticeBody: 'VIES-Daten stammen von EU-Mitgliedstaaten. Verfügbarkeit und Firmendetails können je Land variieren.',
    historyTitle: 'Letzte Abfragen',
    historySubtitle: 'Jede Prüfung wird auf diesem Gerät gespeichert.',
    historySearchPlaceholder: 'Nach USt-IdNr., Firma oder Land suchen',
    historyEmptyLabel: 'Noch keine gespeicherten Abfragen.',
    historyEmptyHint: 'Führen Sie eine Prüfung aus, dann erscheint sie hier automatisch.',
    historyLoadingLabel: 'Gespeicherte Abfragen werden geladen...',
    historyNoResultsLabel: 'Keine passenden Abfragen gefunden.',
    historyNoResultsHint: 'Versuchen Sie eine andere USt-IdNr., Firma oder ein anderes Land.',
    clearHistoryLabel: 'Verlauf löschen',
    clearHistoryConfirmTitle: 'Verlauf löschen?',
    clearHistoryConfirmBody:
      'Damit werden alle {count} gespeicherten Abfragen auf diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.',
    cancelLabel: 'Abbrechen',
    lastCheckedLabel: 'Geprüft',
    rerunLabel: 'Erneut prüfen',
    retryLabel: 'Erneut versuchen',
    shareLabel: 'Teilen',
    copiedLabel: 'Kopiert',
    copyAccessibilityLabel: '{label} kopieren',
    clipboardPasteLabel: 'Aus Zwischenablage einfügen',
    clipboardNoVatLabel: 'Keine USt-IdNr. in der Zwischenablage gefunden.',
    closeLabel: 'Schließen',
    errors: {
      BAD_REQUEST: 'Geben Sie eine gültige EU-USt-IdNr. ein.',
      INVALID_INPUT: 'VIES hat das Format der USt-IdNr. abgelehnt.',
      GLOBAL_MAX_CONCURRENT_REQ: 'VIES ist ausgelastet. Bitte gleich erneut versuchen.',
      MS_MAX_CONCURRENT_REQ: 'Dieser Mitgliedstaat ist ausgelastet. Bitte gleich erneut versuchen.',
      SERVICE_UNAVAILABLE: 'Der VIES-Dienst ist vorübergehend nicht verfügbar.',
      MS_UNAVAILABLE: 'Der angefragte Mitgliedstaat ist vorübergehend nicht verfügbar.',
      TIMEOUT: 'Die Anfrage hat zu lange gedauert. Bitte erneut versuchen.',
      UPSTREAM_ERROR: 'Der Dienst hat unerwartet geantwortet.',
      NETWORK_ERROR: 'Keine Verbindung. Prüfen Sie Ihr Internet und versuchen Sie es erneut.',
    },
  },
  fr: {
    appName: 'VAT Check EU',
    lookupTitle: 'Vérification TVA UE',
    lookupSubtitle: 'Saisissez un numéro de TVA pour voir tout de suite s’il est valide et quelles informations d’entreprise y sont liées.',
    countryLabel: 'Pays',
    countryPickerTitle: 'Choisir un pays',
    vatLabel: 'Numéro de TVA',
    vatHint: 'Collez le numéro complet ou saisissez seulement la partie numérique. Exemple : {example}',
    lookupButton: 'Vérifier la TVA',
    lookupButtonLoading: 'Vérification...',
    resultTitle: 'Dernier résultat',
    savedResultLabel: 'Résultat enregistré',
    validLabel: 'Valide',
    invalidLabel: 'Invalide',
    companyLabel: 'Entreprise',
    addressLabel: 'Adresse',
    requestDateLabel: 'Date de requete',
    sourceLabel: 'Source',
    emptyValueLabel: 'Non renvoyé par l’État membre',
    noticeTitle: 'Note de service',
    noticeBody: 'Les données VIES proviennent des États membres de l’UE. La disponibilité et les détails peuvent varier selon le pays.',
    historyTitle: 'Recherches récentes',
    historySubtitle: 'Chaque vérification est enregistrée sur cet appareil.',
    historySearchPlaceholder: 'Rechercher par TVA, entreprise ou pays',
    historyEmptyLabel: 'Aucune recherche enregistrée pour le moment.',
    historyEmptyHint: 'Lancez une vérification et elle apparaîtra ici automatiquement.',
    historyLoadingLabel: 'Chargement des recherches enregistrées...',
    historyNoResultsLabel: 'Aucune recherche correspondante trouvée.',
    historyNoResultsHint: 'Essayez un autre numéro de TVA, une autre entreprise ou un autre pays.',
    clearHistoryLabel: 'Effacer l’historique',
    clearHistoryConfirmTitle: 'Effacer l’historique ?',
    clearHistoryConfirmBody:
      'Cela supprime les {count} recherches enregistrées sur cet appareil. Cette action est irréversible.',
    cancelLabel: 'Annuler',
    lastCheckedLabel: 'Vérifié le',
    rerunLabel: 'Vérifier à nouveau',
    retryLabel: 'Réessayer',
    shareLabel: 'Partager',
    copiedLabel: 'Copié',
    copyAccessibilityLabel: 'Copier {label}',
    clipboardPasteLabel: 'Coller depuis le presse-papiers',
    clipboardNoVatLabel: 'Aucun numéro de TVA trouvé dans le presse-papiers.',
    closeLabel: 'Fermer',
    errors: {
      BAD_REQUEST: 'Saisissez un numéro de TVA UE valide.',
      INVALID_INPUT: 'VIES a rejeté le format du numéro de TVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'Le service VIES est occupé. Réessayez dans un instant.',
      MS_MAX_CONCURRENT_REQ: 'Cet État membre est occupé. Réessayez dans un instant.',
      SERVICE_UNAVAILABLE: 'Le service VIES est temporairement indisponible.',
      MS_UNAVAILABLE: 'L’État membre demandé est temporairement indisponible.',
      TIMEOUT: 'La requête a expiré. Veuillez réessayer.',
      UPSTREAM_ERROR: 'Le service a retourné une réponse inattendue.',
      NETWORK_ERROR: 'Pas de connexion. Vérifiez votre accès à Internet et réessayez.',
    },
  },
  es: {
    appName: 'VAT Check EU',
    lookupTitle: 'Consulta de IVA UE',
    lookupSubtitle: 'Introduce un número de IVA para ver al instante si es válido y qué datos de empresa tiene asociados.',
    countryLabel: 'País',
    countryPickerTitle: 'Elegir país',
    vatLabel: 'Número de IVA',
    vatHint: 'Pega el número completo o introduce solo la parte numérica. Ejemplo: {example}',
    lookupButton: 'Comprobar IVA',
    lookupButtonLoading: 'Comprobando...',
    resultTitle: 'Último resultado',
    savedResultLabel: 'Resultado guardado',
    validLabel: 'Válido',
    invalidLabel: 'No válido',
    companyLabel: 'Empresa',
    addressLabel: 'Dirección',
    requestDateLabel: 'Fecha de consulta',
    sourceLabel: 'Fuente',
    emptyValueLabel: 'No devuelto por el estado miembro',
    noticeTitle: 'Nota del servicio',
    noticeBody: 'Los datos de VIES proceden de los estados miembros de la UE. La disponibilidad y los detalles pueden variar por país.',
    historyTitle: 'Consultas recientes',
    historySubtitle: 'Cada consulta se guarda en este dispositivo.',
    historySearchPlaceholder: 'Buscar por IVA, empresa o país',
    historyEmptyLabel: 'Todavía no hay consultas guardadas.',
    historyEmptyHint: 'Haz una consulta y aparecerá aquí automáticamente.',
    historyLoadingLabel: 'Cargando consultas guardadas...',
    historyNoResultsLabel: 'No se encontraron consultas coincidentes.',
    historyNoResultsHint: 'Prueba con otro IVA, empresa o país.',
    clearHistoryLabel: 'Borrar historial',
    clearHistoryConfirmTitle: '¿Borrar el historial?',
    clearHistoryConfirmBody:
      'Esto elimina las {count} consultas guardadas en este dispositivo. No se puede deshacer.',
    cancelLabel: 'Cancelar',
    lastCheckedLabel: 'Consultado',
    rerunLabel: 'Volver a comprobar',
    retryLabel: 'Reintentar',
    shareLabel: 'Compartir',
    copiedLabel: 'Copiado',
    copyAccessibilityLabel: 'Copiar {label}',
    clipboardPasteLabel: 'Pegar desde el portapapeles',
    clipboardNoVatLabel: 'No se encontró ningún número de IVA en el portapapeles.',
    closeLabel: 'Cerrar',
    errors: {
      BAD_REQUEST: 'Introduce un número de IVA de la UE válido.',
      INVALID_INPUT: 'VIES rechazó el formato del número de IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'El servicio VIES está ocupado. Inténtalo de nuevo en un momento.',
      MS_MAX_CONCURRENT_REQ: 'Ese estado miembro está ocupado. Inténtalo de nuevo en un momento.',
      SERVICE_UNAVAILABLE: 'El servicio VIES no está disponible temporalmente.',
      MS_UNAVAILABLE: 'El estado miembro solicitado no está disponible temporalmente.',
      TIMEOUT: 'La solicitud ha tardado demasiado. Inténtalo de nuevo.',
      UPSTREAM_ERROR: 'El servicio devolvió una respuesta inesperada.',
      NETWORK_ERROR: 'Sin conexión. Comprueba tu acceso a internet e inténtalo de nuevo.',
    },
  },
  it: {
    appName: 'VAT Check EU',
    lookupTitle: 'Controllo IVA UE',
    lookupSubtitle: 'Inserisci una partita IVA per vedere subito se è valida e quali dati aziendali risultano associati.',
    countryLabel: 'Paese',
    countryPickerTitle: 'Scegli un paese',
    vatLabel: 'Partita IVA',
    vatHint: 'Incolla il numero completo oppure inserisci solo la parte numerica. Esempio: {example}',
    lookupButton: 'Controlla IVA',
    lookupButtonLoading: 'Controllo in corso...',
    resultTitle: 'Ultimo risultato',
    savedResultLabel: 'Risultato salvato',
    validLabel: 'Valida',
    invalidLabel: 'Non valida',
    companyLabel: 'Azienda',
    addressLabel: 'Indirizzo',
    requestDateLabel: 'Data richiesta',
    sourceLabel: 'Fonte',
    emptyValueLabel: 'Non restituito dallo stato membro',
    noticeTitle: 'Nota di servizio',
    noticeBody: 'I dati VIES provengono dagli stati membri dell’UE. Disponibilità e dettagli possono variare da paese a paese.',
    historyTitle: 'Ricerche recenti',
    historySubtitle: 'Ogni verifica viene salvata su questo dispositivo.',
    historySearchPlaceholder: 'Cerca per IVA, azienda o paese',
    historyEmptyLabel: 'Nessuna ricerca salvata.',
    historyEmptyHint: 'Esegui una verifica e apparirà qui automaticamente.',
    historyLoadingLabel: 'Caricamento delle ricerche salvate...',
    historyNoResultsLabel: 'Nessuna ricerca corrispondente trovata.',
    historyNoResultsHint: 'Prova con un’altra partita IVA, azienda o paese.',
    clearHistoryLabel: 'Cancella cronologia',
    clearHistoryConfirmTitle: 'Cancellare la cronologia?',
    clearHistoryConfirmBody:
      'Verranno eliminate tutte le {count} ricerche salvate su questo dispositivo. L’operazione non è reversibile.',
    cancelLabel: 'Annulla',
    lastCheckedLabel: 'Controllata',
    rerunLabel: 'Verifica di nuovo',
    retryLabel: 'Riprova',
    shareLabel: 'Condividi',
    copiedLabel: 'Copiato',
    copyAccessibilityLabel: 'Copia {label}',
    clipboardPasteLabel: 'Incolla dagli appunti',
    clipboardNoVatLabel: 'Nessuna partita IVA trovata negli appunti.',
    closeLabel: 'Chiudi',
    errors: {
      BAD_REQUEST: 'Inserisci una partita IVA UE valida.',
      INVALID_INPUT: 'VIES ha rifiutato il formato della partita IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'Il servizio VIES è occupato. Riprova tra poco.',
      MS_MAX_CONCURRENT_REQ: 'Questo stato membro è occupato. Riprova tra poco.',
      SERVICE_UNAVAILABLE: 'Il servizio VIES è temporaneamente non disponibile.',
      MS_UNAVAILABLE: 'Lo stato membro richiesto è temporaneamente non disponibile.',
      TIMEOUT: 'La richiesta ha impiegato troppo tempo. Riprova.',
      UPSTREAM_ERROR: 'Il servizio ha restituito una risposta inattesa.',
      NETWORK_ERROR: 'Nessuna connessione. Controlla la rete e riprova.',
    },
  },
  pt: {
    appName: 'VAT Check EU',
    lookupTitle: 'Consulta IVA UE',
    lookupSubtitle: 'Introduza um número de IVA para ver de imediato se é válido e quais os dados da empresa associados.',
    countryLabel: 'País',
    countryPickerTitle: 'Escolher país',
    vatLabel: 'Número de IVA',
    vatHint: 'Cole o número completo ou introduza apenas a parte numérica. Exemplo: {example}',
    lookupButton: 'Validar IVA',
    lookupButtonLoading: 'A validar...',
    resultTitle: 'Último resultado',
    savedResultLabel: 'Resultado guardado',
    validLabel: 'Válido',
    invalidLabel: 'Inválido',
    companyLabel: 'Empresa',
    addressLabel: 'Morada',
    requestDateLabel: 'Data do pedido',
    sourceLabel: 'Fonte',
    emptyValueLabel: 'Não devolvido pelo estado membro',
    noticeTitle: 'Nota de serviço',
    noticeBody: 'Os dados VIES provêm dos estados membros da UE. A disponibilidade e os detalhes podem variar por país.',
    historyTitle: 'Consultas recentes',
    historySubtitle: 'Cada consulta fica guardada neste dispositivo.',
    historySearchPlaceholder: 'Pesquisar por IVA, empresa ou país',
    historyEmptyLabel: 'Ainda não existem consultas guardadas.',
    historyEmptyHint: 'Execute uma consulta e ela aparecerá aqui automaticamente.',
    historyLoadingLabel: 'A carregar consultas guardadas...',
    historyNoResultsLabel: 'Não foram encontradas consultas correspondentes.',
    historyNoResultsHint: 'Experimente outro IVA, empresa ou país.',
    clearHistoryLabel: 'Limpar histórico',
    clearHistoryConfirmTitle: 'Limpar o histórico?',
    clearHistoryConfirmBody:
      'Isto elimina as {count} consultas guardadas neste dispositivo. Não é possível anular.',
    cancelLabel: 'Cancelar',
    lastCheckedLabel: 'Consultado',
    rerunLabel: 'Verificar novamente',
    retryLabel: 'Tentar novamente',
    shareLabel: 'Partilhar',
    copiedLabel: 'Copiado',
    copyAccessibilityLabel: 'Copiar {label}',
    clipboardPasteLabel: 'Colar da área de transferência',
    clipboardNoVatLabel: 'Não foi encontrado nenhum número de IVA na área de transferência.',
    closeLabel: 'Fechar',
    errors: {
      BAD_REQUEST: 'Introduza um número de IVA da UE válido.',
      INVALID_INPUT: 'O VIES rejeitou o formato do número de IVA.',
      GLOBAL_MAX_CONCURRENT_REQ: 'O serviço VIES está ocupado. Tente novamente daqui a pouco.',
      MS_MAX_CONCURRENT_REQ: 'Esse estado membro está ocupado. Tente novamente daqui a pouco.',
      SERVICE_UNAVAILABLE: 'O serviço VIES está temporariamente indisponível.',
      MS_UNAVAILABLE: 'O estado membro pedido está temporariamente indisponível.',
      TIMEOUT: 'O pedido demorou demasiado tempo. Tente novamente.',
      UPSTREAM_ERROR: 'O serviço devolveu uma resposta inesperada.',
      NETWORK_ERROR: 'Sem ligação. Verifique a sua internet e tente novamente.',
    },
  },
};

const billingTranslations: Record<SupportedLanguage, BillingTranslationSet> = {
  en: {
    billingErrors: {
      OFFLINE: 'No connection. Check your internet and try again.',
      PURCHASES_UNAVAILABLE: 'The store is not available right now. Please try again in a moment.',
      RESTORE_FAILED: 'Your purchases could not be restored. Please try again.',
    },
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
    billingErrors: {
      OFFLINE: 'Geen verbinding. Controleer je internet en probeer het opnieuw.',
      PURCHASES_UNAVAILABLE: 'De store is nu niet beschikbaar. Probeer het zo opnieuw.',
      RESTORE_FAILED: 'Je aankopen konden niet worden hersteld. Probeer het opnieuw.',
    },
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
    billingErrors: {
      OFFLINE: 'Keine Verbindung. Prüfen Sie Ihr Internet und versuchen Sie es erneut.',
      PURCHASES_UNAVAILABLE: 'Der Store ist gerade nicht verfügbar. Bitte versuchen Sie es gleich noch einmal.',
      RESTORE_FAILED: 'Ihre Käufe konnten nicht wiederhergestellt werden. Bitte versuchen Sie es erneut.',
    },
    billingTitle: 'Abonnement',
    billingSubtitle: 'Nutzen Sie zwei kostenlose Abfragen und schalten Sie danach unbegrenzte VAT-Prüfungen mit dem Monatsplan frei.',
    freeLookupsIncludedLabel: '2 kostenlose Abfragen vor dem Abo enthalten.',
    freeLookupLeftSingularLabel: 'kostenlose Abfrage übrig',
    freeLookupsLeftLabel: 'kostenlose Abfragen übrig',
    freeLookupAllowanceLabel: 'Verbrauchte Gratis-Abfragen',
    freeLimitReachedBody: 'Ihre zwei kostenlosen Abfragen sind verbraucht. Abonnieren Sie für unbegrenzte Prüfungen.',
    lookupLockedLabel: 'Unbegrenzt freischalten',
    manageSubscriptionLabel: 'Abo verwalten',
    mobileOnlyBillingLabel: 'Abonnements sind nur in den iOS- und Android-Apps verfügbar.',
    monthlyPlanLabel: 'Unbegrenzt-Plan',
    purchaseUnavailableBody: 'Fügen Sie Ihre öffentlichen RevenueCat-Schlüssel hinzu, um Käufe in diesem Build zu aktivieren.',
    restorePurchasesLabel: 'Käufe wiederherstellen',
    restorePurchasesLoadingLabel: 'Wird wiederhergestellt...',
    subscribeLabel: 'Für unbegrenzt abonnieren',
    subscribeLoadingLabel: 'Kauf wird gestartet...',
    subscriptionSetupHint: 'Erstellen Sie in RevenueCat ein aktuelles Offering mit einem Monatspaket fur das Abo.',
    unlimitedAccessLabel: 'Unbegrenzt aktiv',
    unlimitedLookupsLabel: 'Unbegrenzte VAT-Prüfungen',
  },
  fr: {
    billingErrors: {
      OFFLINE: 'Pas de connexion. Vérifiez votre accès à Internet et réessayez.',
      PURCHASES_UNAVAILABLE: 'La boutique est momentanément indisponible. Réessayez dans un instant.',
      RESTORE_FAILED: 'Vos achats n’ont pas pu être restaurés. Veuillez réessayer.',
    },
    billingTitle: 'Abonnement',
    billingSubtitle: 'Utilisez vos deux recherches gratuites puis débloquez les vérifications illimitées avec le forfait mensuel.',
    freeLookupsIncludedLabel: '2 recherches gratuites incluses avant paiement.',
    freeLookupLeftSingularLabel: 'recherche gratuite restante',
    freeLookupsLeftLabel: 'recherches gratuites restantes',
    freeLookupAllowanceLabel: 'Quota gratuit utilisé',
    freeLimitReachedBody: 'Vos deux recherches gratuites sont utilisées. Abonnez-vous pour continuer sans limite.',
    lookupLockedLabel: 'Débloquer illimité',
    manageSubscriptionLabel: 'Gérer l’abonnement',
    mobileOnlyBillingLabel: 'Les abonnements sont disponibles uniquement dans les apps iOS et Android.',
    monthlyPlanLabel: 'Forfait illimite',
    purchaseUnavailableBody: 'Ajoutez vos clés publiques RevenueCat pour activer les achats dans cette build.',
    restorePurchasesLabel: 'Restaurer les achats',
    restorePurchasesLoadingLabel: 'Restauration...',
    subscribeLabel: 'S’abonner en illimité',
    subscribeLoadingLabel: 'Démarrage de l’achat...',
    subscriptionSetupHint: 'Créez une offering RevenueCat courante avec un package mensuel pour vendre l’abonnement.',
    unlimitedAccessLabel: 'Illimité actif',
    unlimitedLookupsLabel: 'Recherches TVA illimitées',
  },
  es: {
    billingErrors: {
      OFFLINE: 'Sin conexión. Comprueba tu acceso a internet e inténtalo de nuevo.',
      PURCHASES_UNAVAILABLE: 'La tienda no está disponible en este momento. Inténtalo de nuevo en un momento.',
      RESTORE_FAILED: 'No se pudieron restaurar tus compras. Inténtalo de nuevo.',
    },
    billingTitle: 'Suscripción',
    billingSubtitle: 'Usa tus dos consultas gratis y después desbloquea verificaciones ilimitadas con el plan mensual.',
    freeLookupsIncludedLabel: '2 consultas gratis incluidas antes del cobro.',
    freeLookupLeftSingularLabel: 'consulta gratis restante',
    freeLookupsLeftLabel: 'consultas gratis restantes',
    freeLookupAllowanceLabel: 'Consultas gratis usadas',
    freeLimitReachedBody: 'Ya usaste tus dos consultas gratis. Suscríbete para continuar sin límite.',
    lookupLockedLabel: 'Desbloquear ilimitado',
    manageSubscriptionLabel: 'Gestionar suscripción',
    mobileOnlyBillingLabel: 'Las suscripciones solo están disponibles en las apps de iOS y Android.',
    monthlyPlanLabel: 'Plan ilimitado',
    purchaseUnavailableBody: 'Añade tus claves públicas de RevenueCat para activar compras en esta build.',
    restorePurchasesLabel: 'Restaurar compras',
    restorePurchasesLoadingLabel: 'Restaurando...',
    subscribeLabel: 'Suscribirse sin límite',
    subscribeLoadingLabel: 'Iniciando compra...',
    subscriptionSetupHint: 'Crea una offering actual en RevenueCat con un paquete mensual para vender la suscripción.',
    unlimitedAccessLabel: 'Ilimitado activo',
    unlimitedLookupsLabel: 'Consultas IVA ilimitadas',
  },
  it: {
    billingErrors: {
      OFFLINE: 'Nessuna connessione. Controlla la rete e riprova.',
      PURCHASES_UNAVAILABLE: 'Lo store non è al momento disponibile. Riprova tra poco.',
      RESTORE_FAILED: 'Non è stato possibile ripristinare gli acquisti. Riprova.',
    },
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
    subscriptionSetupHint: 'Crea un’offering corrente in RevenueCat con un pacchetto mensile per vendere l’abbonamento.',
    unlimitedAccessLabel: 'Illimitato attivo',
    unlimitedLookupsLabel: 'Ricerche IVA illimitate',
  },
  pt: {
    billingErrors: {
      OFFLINE: 'Sem ligação. Verifique a sua internet e tente novamente.',
      PURCHASES_UNAVAILABLE: 'A loja não está disponível neste momento. Tente novamente daqui a pouco.',
      RESTORE_FAILED: 'Não foi possível restaurar as suas compras. Tente novamente.',
    },
    billingTitle: 'Subscrição',
    billingSubtitle: 'Use as suas duas consultas gratuitas e depois desbloqueie verificações ilimitadas com o plano mensal.',
    freeLookupsIncludedLabel: '2 consultas gratuitas incluídas antes da cobrança.',
    freeLookupLeftSingularLabel: 'consulta gratuita restante',
    freeLookupsLeftLabel: 'consultas gratuitas restantes',
    freeLookupAllowanceLabel: 'Consultas gratuitas usadas',
    freeLimitReachedBody: 'Já usou as suas duas consultas gratuitas. Subscreva para continuar sem limite.',
    lookupLockedLabel: 'Desbloquear ilimitado',
    manageSubscriptionLabel: 'Gerir subscrição',
    mobileOnlyBillingLabel: 'As subscrições só estão disponíveis nas apps iOS e Android.',
    monthlyPlanLabel: 'Plano ilimitado',
    purchaseUnavailableBody: 'Adicione as suas chaves públicas RevenueCat para ativar compras nesta build.',
    restorePurchasesLabel: 'Restaurar compras',
    restorePurchasesLoadingLabel: 'A restaurar...',
    subscribeLabel: 'Subscrever ilimitado',
    subscribeLoadingLabel: 'A iniciar compra...',
    subscriptionSetupHint: 'Crie uma offering atual no RevenueCat com um pacote mensal para vender a subscrição.',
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
    restoreSuccessLabel: 'Your purchase is restored. Unlimited checks are active.',
    restoreNothingLabel: `No earlier purchase found for this ${isAndroidStore ? 'Google' : 'Apple'} account.`,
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
    restoreSuccessLabel: 'Je aankoop is hersteld. Onbeperkte controles zijn actief.',
    restoreNothingLabel: `Geen eerdere aankoop gevonden voor dit ${isAndroidStore ? 'Google' : 'Apple'}-account.`,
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
    restoreSuccessLabel: 'Ihr Kauf wurde wiederhergestellt. Unbegrenzte Prüfungen sind aktiv.',
    restoreNothingLabel: `Kein früherer Kauf für dieses ${isAndroidStore ? 'Google' : 'Apple'}-Konto gefunden.`,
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
    restoreSuccessLabel: 'Votre achat est restauré. Les vérifications illimitées sont actives.',
    restoreNothingLabel: `Aucun achat antérieur trouvé pour ce compte ${isAndroidStore ? 'Google' : 'Apple'}.`,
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
    restoreSuccessLabel: 'Tu compra se ha restaurado. Las consultas ilimitadas están activas.',
    restoreNothingLabel: `No se encontró ninguna compra anterior en esta cuenta de ${isAndroidStore ? 'Google' : 'Apple'}.`,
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
    restoreSuccessLabel: 'Il tuo acquisto è stato ripristinato. Le verifiche illimitate sono attive.',
    restoreNothingLabel: `Nessun acquisto precedente trovato per questo account ${isAndroidStore ? 'Google' : 'Apple'}.`,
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
    restoreSuccessLabel: 'A sua compra foi restaurada. As consultas ilimitadas estão ativas.',
    restoreNothingLabel: `Não foi encontrada nenhuma compra anterior nesta conta ${isAndroidStore ? 'Google' : 'Apple'}.`,
    supportSectionLabel: 'Apoio e termos legais',
    privacyLabel: 'Política de privacidade',
    termsLabel: 'Termos de utilização',
    contactLabel: 'Contactar o apoio',
    aboutSectionLabel: 'Sobre',
    versionLabel: 'Versão',
    dataPrivacyNote: 'As consultas passam pelo serviço VIES da UE. O histórico fica apenas neste dispositivo.',
  },
};

const proofTranslations: Record<SupportedLanguage, ProofTranslationSet> = {
  en: {
    ownVatTitle: 'Your VAT number',
    ownVatBody:
      'Add your own VAT number and VIES gives every check an official consultation number. Keep it as proof that you checked your customer.',
    ownVatSave: 'Save',
    ownVatRemove: 'Remove',
    ownVatInvalid: 'Enter the full number, starting with the country code. Example: {example}',
    consultationLabel: 'Consultation number',
    consultationUnavailable: 'VIES gave no consultation number this time. Check again to request one.',
    requesterRejected: 'VIES did not accept your own VAT number. Check it in Settings.',
    setupPrompt: 'Need proof of this check? Add your own VAT number.',
    requesterLabel: 'Checked by',
    pdfButton: 'Save as PDF',
    pdfTitle: 'VAT number check',
    pdfErrorTitle: 'The PDF could not be made',
    pdfErrorBody: 'Please try again.',
    pdfFootnote:
      'Made with VAT Check EU from the answer VIES gave at the time shown. This is not an official EU document.',
  },
  nl: {
    ownVatTitle: 'Jouw btw-nummer',
    ownVatBody:
      'Voeg je eigen btw-nummer toe en VIES geeft elke controle een officieel raadplegingsnummer. Bewaar het als bewijs dat je je klant hebt gecontroleerd.',
    ownVatSave: 'Bewaar',
    ownVatRemove: 'Verwijder',
    ownVatInvalid: 'Voer het volledige nummer in, te beginnen met de landcode. Voorbeeld: {example}',
    consultationLabel: 'Raadplegingsnummer',
    consultationUnavailable: 'VIES gaf deze keer geen raadplegingsnummer. Controleer opnieuw om er een aan te vragen.',
    requesterRejected: 'VIES accepteerde je eigen btw-nummer niet. Controleer het bij Instellingen.',
    setupPrompt: 'Bewijs van deze controle nodig? Voeg je eigen btw-nummer toe.',
    requesterLabel: 'Gecontroleerd door',
    pdfButton: 'Bewaar als pdf',
    pdfTitle: 'Controle btw-nummer',
    pdfErrorTitle: 'De pdf kon niet worden gemaakt',
    pdfErrorBody: 'Probeer het opnieuw.',
    pdfFootnote:
      'Gemaakt met VAT Check EU op basis van het antwoord van VIES op het vermelde tijdstip. Dit is geen officieel EU-document.',
  },
  de: {
    ownVatTitle: 'Ihre USt-IdNr.',
    ownVatBody:
      'Fügen Sie Ihre eigene USt-IdNr. hinzu, und VIES vergibt für jede Prüfung eine offizielle Konsultationsnummer. Bewahren Sie sie als Nachweis auf, dass Sie Ihren Kunden geprüft haben.',
    ownVatSave: 'Sichern',
    ownVatRemove: 'Entfernen',
    ownVatInvalid: 'Geben Sie die vollständige Nummer mit Ländercode ein. Beispiel: {example}',
    consultationLabel: 'Konsultationsnummer',
    consultationUnavailable:
      'VIES hat dieses Mal keine Konsultationsnummer vergeben. Prüfen Sie erneut, um eine anzufordern.',
    requesterRejected: 'VIES hat Ihre eigene USt-IdNr. nicht akzeptiert. Prüfen Sie sie in den Einstellungen.',
    setupPrompt: 'Brauchen Sie einen Nachweis? Fügen Sie Ihre eigene USt-IdNr. hinzu.',
    requesterLabel: 'Geprüft von',
    pdfButton: 'Als PDF sichern',
    pdfTitle: 'Prüfung der USt-IdNr.',
    pdfErrorTitle: 'Die PDF konnte nicht erstellt werden',
    pdfErrorBody: 'Bitte versuchen Sie es erneut.',
    pdfFootnote:
      'Erstellt mit VAT Check EU aus der Antwort von VIES zum angegebenen Zeitpunkt. Dies ist kein offizielles EU-Dokument.',
  },
  fr: {
    ownVatTitle: 'Votre numéro de TVA',
    ownVatBody:
      'Ajoutez votre propre numéro de TVA et VIES attribue à chaque vérification un numéro de consultation officiel. Conservez-le comme preuve que vous avez vérifié votre client.',
    ownVatSave: 'Enregistrer',
    ownVatRemove: 'Supprimer',
    ownVatInvalid: 'Saisissez le numéro complet, en commençant par le code pays. Exemple : {example}',
    consultationLabel: 'Numéro de consultation',
    consultationUnavailable:
      'VIES n’a pas fourni de numéro de consultation cette fois. Vérifiez à nouveau pour en demander un.',
    requesterRejected: 'VIES n’a pas accepté votre propre numéro de TVA. Vérifiez-le dans les réglages.',
    setupPrompt: 'Besoin d’une preuve ? Ajoutez votre propre numéro de TVA.',
    requesterLabel: 'Vérifié par',
    pdfButton: 'Enregistrer en PDF',
    pdfTitle: 'Vérification du numéro de TVA',
    pdfErrorTitle: 'Le PDF n’a pas pu être créé',
    pdfErrorBody: 'Veuillez réessayer.',
    pdfFootnote:
      'Créé avec VAT Check EU à partir de la réponse de VIES à l’heure indiquée. Ceci n’est pas un document officiel de l’UE.',
  },
  es: {
    ownVatTitle: 'Tu número de IVA',
    ownVatBody:
      'Añade tu propio número de IVA y VIES asignará a cada consulta un número de consulta oficial. Guárdalo como prueba de que comprobaste a tu cliente.',
    ownVatSave: 'Guardar',
    ownVatRemove: 'Eliminar',
    ownVatInvalid: 'Introduce el número completo, empezando por el código de país. Ejemplo: {example}',
    consultationLabel: 'Número de consulta',
    consultationUnavailable: 'VIES no ha dado un número de consulta esta vez. Vuelve a comprobar para solicitar uno.',
    requesterRejected: 'VIES no ha aceptado tu propio número de IVA. Revísalo en Ajustes.',
    setupPrompt: '¿Necesitas una prueba? Añade tu propio número de IVA.',
    requesterLabel: 'Comprobado por',
    pdfButton: 'Guardar como PDF',
    pdfTitle: 'Comprobación del número de IVA',
    pdfErrorTitle: 'No se pudo crear el PDF',
    pdfErrorBody: 'Inténtalo de nuevo.',
    pdfFootnote:
      'Creado con VAT Check EU a partir de la respuesta de VIES en el momento indicado. No es un documento oficial de la UE.',
  },
  it: {
    ownVatTitle: 'La tua partita IVA',
    ownVatBody:
      'Aggiungi la tua partita IVA e VIES assegnerà a ogni verifica un numero di consultazione ufficiale. Conservalo come prova di aver verificato il cliente.',
    ownVatSave: 'Salva',
    ownVatRemove: 'Rimuovi',
    ownVatInvalid: 'Inserisci il numero completo, iniziando dal codice del Paese. Esempio: {example}',
    consultationLabel: 'Numero di consultazione',
    consultationUnavailable:
      'Questa volta VIES non ha fornito un numero di consultazione. Verifica di nuovo per richiederlo.',
    requesterRejected: 'VIES non ha accettato la tua partita IVA. Controllala nelle Impostazioni.',
    setupPrompt: 'Ti serve una prova? Aggiungi la tua partita IVA.',
    requesterLabel: 'Verificato da',
    pdfButton: 'Salva come PDF',
    pdfTitle: 'Verifica della partita IVA',
    pdfErrorTitle: 'Impossibile creare il PDF',
    pdfErrorBody: 'Riprova.',
    pdfFootnote:
      'Creato con VAT Check EU dalla risposta di VIES all’ora indicata. Non è un documento ufficiale dell’UE.',
  },
  pt: {
    ownVatTitle: 'O seu número de IVA',
    ownVatBody:
      'Adicione o seu próprio número de IVA e o VIES atribui a cada consulta um número de consulta oficial. Guarde-o como prova de que verificou o seu cliente.',
    ownVatSave: 'Guardar',
    ownVatRemove: 'Remover',
    ownVatInvalid: 'Introduza o número completo, a começar pelo código do país. Exemplo: {example}',
    consultationLabel: 'Número de consulta',
    consultationUnavailable: 'Desta vez o VIES não forneceu um número de consulta. Verifique novamente para pedir um.',
    requesterRejected: 'O VIES não aceitou o seu próprio número de IVA. Verifique-o nas Definições.',
    setupPrompt: 'Precisa de uma prova? Adicione o seu próprio número de IVA.',
    requesterLabel: 'Verificado por',
    pdfButton: 'Guardar como PDF',
    pdfTitle: 'Verificação do número de IVA',
    pdfErrorTitle: 'Não foi possível criar o PDF',
    pdfErrorBody: 'Tente novamente.',
    pdfFootnote:
      'Criado com o VAT Check EU a partir da resposta do VIES à hora indicada. Não é um documento oficial da UE.',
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

  function translateError(code: VatLookupErrorCode) {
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
    language,
    proof: proofTranslations[language] ?? proofTranslations.en,
    regionCode: locale.regionCode,
    t,
    translateError,
  };
}

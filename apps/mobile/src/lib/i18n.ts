import { useLocales } from 'expo-localization';

import type { VatLookupApiErrorCode } from '@vat-check/shared';

type SupportedLanguage = 'de' | 'en' | 'es' | 'fr' | 'it' | 'nl' | 'pt';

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
    lookupSubtitle: 'Validate VAT numbers and read the latest trader details returned by VIES.',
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
    lookupSubtitle: 'Controleer btw-nummers en bekijk de meest recente bedrijfsgegevens uit VIES.',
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
    lookupSubtitle: 'Prufen Sie Umsatzsteuer-IDs und lesen Sie die zuletzt von VIES gelieferten Firmendaten.',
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
    lookupSubtitle: 'Verifiez les numeros de TVA et consultez les dernieres informations renvoyees par VIES.',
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
    lookupSubtitle: 'Valida numeros de IVA y consulta los ultimos datos devueltos por VIES.',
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
    lookupSubtitle: 'Verifica le partite IVA e consulta gli ultimi dati restituiti da VIES.',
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
    lookupSubtitle: 'Valide numeros de IVA e veja os ultimos dados devolvidos pelo VIES.',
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

export function useI18n() {
  const [locale] = useLocales();
  const language = resolveLanguage(locale.languageCode, locale.languageTag);
  const t = translations[language];

  function formatDate(value: string) {
    return new Intl.DateTimeFormat(locale.languageTag, { dateStyle: 'medium' }).format(new Date(value));
  }

  function formatDateTime(value: string) {
    return new Intl.DateTimeFormat(locale.languageTag, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  }

  function translateError(code: VatLookupApiErrorCode) {
    return t.errors[code] ?? translations.en.errors[code];
  }

  return {
    formatDate,
    formatDateTime,
    regionCode: locale.regionCode,
    t,
    translateError,
  };
}

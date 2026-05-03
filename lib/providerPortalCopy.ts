import type { Language, RecordType, Severity } from "@/types";

export interface ProviderPortalCopy {
  tabHistory: string;
  tabHistorySub: string;
  tabAdd: string;
  tabAddSub: string;
  displayLanguage: string;
  entryLanguage: string;
  entryLanguageHint: string;
  displayLanguageHint: string;
  providerHeader: string;
  viewsLeft: string;
  viewSingular: string;
  expirePrefix: string;
  footerLegal: string;
  footerOwnership: string;
  recordSectionSuffix: string;
  batchPrefix: string;
  boosterDue: string;
  emergencyNoAllergies: string;
  emergencyNoMedications: string;
}

export interface ProviderFormCopy {
  sectionTitle: string;
  summaryLine: string;
  detailLine: string;
  facilityLabel: string;
  facilityPlaceholder: string;
  clinicianLabel: string;
  clinicianPlaceholder: string;
  typeLabel: string;
  titleLabel: string;
  titlePlaceholder: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  severityLabel: string;
  severityUnset: string;
  dosageLabel: string;
  frequencyLabel: string;
  vaccineNameLabel: string;
  batchLabel: string;
  boosterLabel: string;
  dateGivenLabel: string;
  dateEntryLabel: string;
  saveButton: string;
  savingButton: string;
  recordTypes: Record<RecordType, string>;
  severities: Record<Severity, string>;
}

function mergePortal(lang: Language, partial: Partial<ProviderPortalCopy>): ProviderPortalCopy {
  const base: ProviderPortalCopy = {
    tabHistory: "Patient summary",
    tabHistorySub: "Allergies, medications & records",
    tabAdd: "Add record",
    tabAddSub: "Clinical entry saved to patient profile",
    displayLanguage: "Display language",
    entryLanguage: "Form language",
    entryLanguageHint: "Labels & prompts for typing this entry.",
    displayLanguageHint: "How history & emergency summaries are translated for you.",
    providerHeader: "Shared health passport",
    viewsLeft: "views remaining",
    viewSingular: "view remaining",
    expirePrefix: "Link expires",
    footerLegal: "Information shared voluntarily. Verify critical details with the patient when possible.",
    footerOwnership: "The patient retains ownership of this data.",
    recordSectionSuffix: "s",
    batchPrefix: "Batch",
    boosterDue: "Booster due",
    emergencyNoAllergies: "No critical allergies on file",
    emergencyNoMedications: "No medications on file",
  };
  return { ...base, ...partial };
}

function mergeForm(partial: Partial<ProviderFormCopy>): ProviderFormCopy {
  const recordTypesEn: Record<RecordType, string> = {
    allergy: "Allergy",
    medication: "Medication",
    condition: "Condition",
    symptom: "Symptom / complaint",
    vaccination: "Vaccination",
    visit: "Visit / clinical note",
  };
  const severitiesEn: Record<Severity, string> = {
    mild: "Mild",
    moderate: "Moderate",
    severe: "Severe",
    "life-threatening": "Life-threatening",
  };
  const base: ProviderFormCopy = {
    sectionTitle: "Clinical entry",
    summaryLine: "Add a verified record",
    detailLine:
      "Entries are labelled as provider-verified. Updating the list does not use an extra scan of this shared link.",
    facilityLabel: "Facility / clinic name",
    facilityPlaceholder: "Hospital or clinic name",
    clinicianLabel: "Clinician name (optional)",
    clinicianPlaceholder: "Dr …",
    typeLabel: "Record type",
    titleLabel: "Title",
    titlePlaceholder: "Short title",
    descriptionLabel: "Notes / description",
    descriptionPlaceholder: "Clinical findings, plan, rationale…",
    severityLabel: "Severity",
    severityUnset: "Not specified",
    dosageLabel: "Dosage",
    frequencyLabel: "Frequency",
    vaccineNameLabel: "Vaccine name",
    batchLabel: "Batch number",
    boosterLabel: "Booster due",
    dateGivenLabel: "Date given",
    dateEntryLabel: "Date of entry",
    saveButton: "Save to patient profile",
    savingButton: "Saving…",
    recordTypes: recordTypesEn,
    severities: severitiesEn,
  };
  const mergedRecordTypes = { ...recordTypesEn, ...partial.recordTypes };
  const mergedSeverities = { ...severitiesEn, ...partial.severities };
  const { recordTypes: _rt, severities: _sv, ...rest } = partial;
  return {
    ...base,
    ...rest,
    recordTypes: mergedRecordTypes,
    severities: mergedSeverities,
  };
}

/** UI copy for clinician portal chrome (tabs, headers). `lang` = display language preference. */
export function getProviderPortalStrings(lang: Language): ProviderPortalCopy {
  switch (lang) {
    case "fr":
      return mergePortal(lang, {
        tabHistory: "Synthèse patient",
        tabHistorySub: "Allergies, médicaments et dossier",
        tabAdd: "Ajouter une entrée",
        tabAddSub: "Données cliniques confirmées ajoutées au dossier",
        displayLanguage: "Langue d’affichage",
        entryLanguage: "Langue du formulaire",
        entryLanguageHint: "Libellés et aide à la saisie pour cette entrée.",
        displayLanguageHint: "Traduction du résumé d’urgence et de l’historique.",
        providerHeader: "Passeport santé partagé",
        viewsLeft: "consultations restantes",
        viewSingular: "consultation restante",
        expirePrefix: "Lien expire le",
        emergencyNoAllergies: "Aucune allergie critique enregistrée",
        emergencyNoMedications: "Aucun médicament enregistré",
        footerLegal:
          "Information partagée volontairement. Vérifiez les données critiques avec le patient si possible.",
        footerOwnership: "Le patient reste propriétaire de ces données.",
      });
    case "es":
      return mergePortal(lang, {
        tabHistory: "Resumen del paciente",
        tabHistorySub: "Alergias, medicamentos e historial",
        tabAdd: "Añadir registro",
        tabAddSub: "Entrada clínica verificada en el perfil",
        displayLanguage: "Idioma de visualización",
        entryLanguage: "Idioma del formulario",
        entryLanguageHint: "Etiquetas y textos de ayuda al redactar.",
        displayLanguageHint: "Traducción del resumen de emergencia y del historial.",
        providerHeader: "Pasaporte de salud compartido",
        viewsLeft: "vistas restantes",
        viewSingular: "vista restante",
        expirePrefix: "El enlace caduca el",
        emergencyNoAllergies: "Sin alergias críticas registradas",
        emergencyNoMedications: "Sin medicamentos registrados",
        footerLegal:
          "Información compartida voluntariamente. Confirme los datos críticos con el paciente cuando sea posible.",
        footerOwnership: "Los datos siguen siendo del paciente.",
      });
    case "ar":
      return mergePortal(lang, {
        tabHistory: "ملخص المريض",
        tabHistorySub: "الحساسية والأدوية والسجل",
        tabAdd: "إضافة سجل",
        tabAddSub: "إدخال سريري موثَّق إلى الملف",
        displayLanguage: "لغة العرض",
        entryLanguage: "لغة النموذج",
        entryLanguageHint: "عناوين ونصوص المساعدة أثناء الكتابة.",
        displayLanguageHint: "ترجمة ملخص الطوارئ والسجل.",
        providerHeader: "جواز صحي مشترَك",
        viewsLeft: "مشاهدات متبقية",
        viewSingular: "مشاهدة متبقية",
        expirePrefix: "ينتهي الرابط في",
        emergencyNoAllergies: "لا توجد حساسية حرجة في الملف",
        emergencyNoMedications: "لا أدوية مسجّلة",
      });
    case "uk":
      return mergePortal(lang, {
        tabHistory: "Підсумок щодо пацієнта",
        tabHistorySub: "Алергії, ліки та записи",
        tabAdd: "Додати запис",
        tabAddSub: "Підтверджений клінічний запис у профілі",
        displayLanguage: "Мова відображення",
        entryLanguage: "Мова форми",
        entryLanguageHint: "Підписи та підказки під час введення.",
        displayLanguageHint: "Переклад екстреного підсумку та історії.",
        providerHeader: "Спільний медичний паспорт",
        viewsLeft: "переглядів лишилось",
        viewSingular: "перегляд лишився",
        expirePrefix: "Посилання діє до",
        emergencyNoAllergies: "Критичних алергій у записі немає",
        emergencyNoMedications: "Ліків у записі немає",
      });
    case "sw":
      return mergePortal(lang, {
        tabHistory: "Muhtasari wa mgonjwa",
        tabHistorySub: "Mzio, dawa na historia",
        tabAdd: "Ongeza rekodi",
        tabAddSub: "Ingizo la kliniki linalohifadhiwa kwenye wasifu",
        displayLanguage: "Lugha ya kuonyesha",
        entryLanguage: "Lugha ya fomu",
        entryLanguageHint: "Lebo na maelekezo wakati wa kuandika.",
        displayLanguageHint: "Tafsili ya muhtasari wa dharura na historia.",
        providerHeader: "Pasipoti ya afya iliyoshirikiwa",
        viewsLeft: "maraqaa zilizosalia",
        viewSingular: "maraqaa iliyobaki",
        expirePrefix: "Kiunga kinaisha",
        emergencyNoAllergies: "Hakuna mzio mzito kwenye rekodi",
        emergencyNoMedications: "Hakuna dawa kwenye rekodi",
      });
    default:
      return mergePortal("en", {});
  }
}

/** Form labels for adding records. Can differ from display language when clinician prefers another typing language. */
export function getProviderFormStrings(lang: Language): ProviderFormCopy {
  switch (lang) {
    case "fr":
      return mergeForm({
        sectionTitle: "Saisie clinique",
        summaryLine: "Ajouter une entrée vérifiée",
        detailLine:
          "Les entrées sont marquées comme vérifiées par un soignant. La mise à jour ne consomme pas une ouverture supplémentaire du lien.",
        facilityLabel: "Établissement / clinique",
        facilityPlaceholder: "Nom de la structure",
        clinicianLabel: "Professionnel (optionnel)",
        clinicianPlaceholder: "Dr …",
        typeLabel: "Type d’entrée",
        titleLabel: "Intitulé",
        titlePlaceholder: "Libellé court",
        descriptionLabel: "Notes / description",
        descriptionPlaceholder: "Observations, conduite à tenir…",
        dosageLabel: "Posologie",
        frequencyLabel: "Fréquence",
        vaccineNameLabel: "Nom du vaccin",
        batchLabel: "Numéro de lot",
        boosterLabel: "Rappel dû",
        dateGivenLabel: "Date d’administration",
        dateEntryLabel: "Date de saisie",
        saveButton: "Enregistrer dans le dossier patient",
        savingButton: "Enregistrement…",
      });
    case "es":
      return mergeForm({
        sectionTitle: "Entrada clínica",
        summaryLine: "Añadir un registro verificado",
        detailLine:
          "Las entradas se etiquetan como verificadas por el profesional. Actualizar la lista no consume otro uso del enlace compartido.",
        facilityLabel: "Centro / clínica",
        facilityPlaceholder: "Nombre del centro",
        clinicianLabel: "Profesional (opcional)",
        clinicianPlaceholder: "Dr …",
        typeLabel: "Tipo de registro",
        titleLabel: "Título",
        titlePlaceholder: "Título breve",
        descriptionLabel: "Notas / descripción",
        descriptionPlaceholder: "Hallazgos o plan…",
        dosageLabel: "Dosis",
        frequencyLabel: "Frecuencia",
        vaccineNameLabel: "Nombre de la vacuna",
        batchLabel: "Número de lote",
        boosterLabel: "Refuerzo programado",
        dateGivenLabel: "Fecha de administración",
        dateEntryLabel: "Fecha del registro",
        saveButton: "Guardar en el perfil del paciente",
        savingButton: "Guardando…",
        recordTypes: {
          allergy: "Alergia",
          medication: "Medicamento",
          condition: "Condición",
          symptom: "Síntoma / motivo",
          vaccination: "Vacuna",
          visit: "Visita / nota",
        },
        severities: {
          mild: "Leve",
          moderate: "Moderado",
          severe: "Grave",
          "life-threatening": "Riesgo vital",
        },
      });
    case "ar":
      return mergeForm({
        sectionTitle: "إدخال سريري",
        summaryLine: "إضافة سجل موثَّق",
        detailLine:
          "تُوسَم الإدخالات كمعتمدة من مقدّم الرعاية. تحديث القائمة لا يستهلك مشاهدة إضافية للرابط المشترك.",
        facilityLabel: "المنشأة / العيادة",
        facilityPlaceholder: "اسم المستشفى أو العيادة",
        clinicianLabel: "اسم الطبيب (اختياري)",
        clinicianPlaceholder: "د. …",
        typeLabel: "نوع السجل",
        titleLabel: "العنوان",
        descriptionLabel: "الملاحظات / الوصف",
        severityLabel: "الخطورة",
        severityUnset: "غير محدد",
        dosageLabel: "الجرعة",
        frequencyLabel: "التكرار",
        vaccineNameLabel: "اسم اللقاح",
        batchLabel: "رقم الدفعة",
        boosterLabel: "موعد الجرعة المعززة",
        dateGivenLabel: "تاريخ الإعطاء",
        dateEntryLabel: "تاريخ الإدخال",
        saveButton: "حفظ في ملف المريض",
        savingButton: "جارٍ الحفظ…",
        recordTypes: {
          allergy: "حساسية",
          medication: "دواء",
          condition: "حالة",
          symptom: "عرض / شكوى",
          vaccination: "تطعيم",
          visit: "زيارة / ملاحظة",
        },
        severities: {
          mild: "خفيف",
          moderate: "متوسط",
          severe: "شديد",
          "life-threatening": "مهدد للحياة",
        },
      });
    case "uk":
      return mergeForm({
        sectionTitle: "Клінічний запис",
        summaryLine: "Додати перевірений запис",
        detailLine:
          "Записи позначаються як перевірені медпрацівником. Оновлення списку не витрачає додаткове відкриття посилання.",
        facilityLabel: "Заклад / клініка",
        facilityPlaceholder: "Назва закладу",
        clinicianLabel: "Лікар (необов’язково)",
        clinicianPlaceholder: "Док …",
        typeLabel: "Тип запису",
        titleLabel: "Заголовок",
        descriptionLabel: "Нотатки / опис",
        dosageLabel: "Дозування",
        frequencyLabel: "Частота",
        vaccineNameLabel: "Назва вакцини",
        batchLabel: "Номер серії",
        boosterLabel: "Наступна доза",
        dateGivenLabel: "Дата введення",
        dateEntryLabel: "Дата запису",
        saveButton: "Зберегти в профіль пацієнта",
        savingButton: "Збереження…",
      });
    case "sw":
      return mergeForm({
        sectionTitle: "Ingizo la kliniki",
        summaryLine: "Ongeza rekodi iliyothibitishwa",
        detailLine:
          "Rekodi huwekwa kama zilizothibitishwa na mtoaji wa huduma. Kusasisha huohitaji kutumia moja zaidi ya kiunga.",
        facilityLabel: "Kituo / kliniki",
        facilityPlaceholder: "Jina la kituo",
        clinicianLabel: "Daktari (si lazima)",
        clinicianPlaceholder: "Dr …",
        typeLabel: "Aina ya rekodi",
        titleLabel: "Kichwa",
        descriptionLabel: "Maelezo",
        dosageLabel: "Kipimo",
        frequencyLabel: "Mara/ngapi",
        vaccineNameLabel: "Jina la chanjo",
        batchLabel: "Nambari ya risiti",
        boosterLabel: "Chanjo ya nyongeza",
        dateGivenLabel: "Tarehe ya kutolewa",
        dateEntryLabel: "Tarehe ya kuingiza",
        saveButton: "Hifadhi kwenye wasifu wa mgonjwa",
        savingButton: "Inahifadhiwa…",
      });
    default:
      return mergeForm({});
  }
}

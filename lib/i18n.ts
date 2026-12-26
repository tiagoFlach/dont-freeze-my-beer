export type Language = "en" | "pt" | "es";

export type TranslationKey =
    | "appName"
    | "metaTitle"
    | "metaDescription"
    | "metaKeywords"
    | "heroTitle"
    | "heroSubtitle"
    | "estimatedTime"
    | "targetTemp"
    | "waitingParams"
    | "chartTitle"
    | "chartIdealBadge"
    | "chartXAxis"
    | "chartYAxis"
    | "chartIdealLabel"
    | "chartTooltipMin"
    | "chartAlreadyCool"
    | "chartUnreachable"
    | "formDrinkTypeLabel"
    | "formInitialTempLabel"
    | "formSizeLabel"
    | "formSizePlaceholder"
    | "formMaterialLabel"
    | "formMethodLabel"
    | "formMethodTempNote"
    | "formMethodTempHelp"
    | "githubLabel"
    | "minutesShort"
    | "formulaTitle"
    | "formulaSubtitle"
    | "formulaDescriptionT"
    | "formulaDescriptionTs"
    | "formulaDescriptionTk"
    | "rateCalculationTitle"
    | "rateReference"
    | "rateCalibration"
    | "rateDrink"
    | "rateMaterial"
    | "rateVolume"
    | "rateExponent"
    | "rateRounded"
    | "formulaAssumptions"
    | "formulaEstimate"
    | "idealTempsTitle"
    | "freezeAlertTitle"
    | "freezeAlertDescription"
    | "fridgeMinTimeLabel"
    | "changeLanguage"
    | "languageMenuLabel"
    | "toggleTheme"
    | "themeMenuLabel"
    | "themeLight"
    | "themeDark"
    | "themeSystem"
    | "formulaDescriptionT0"
    | "formulaDescriptionTime"
    | "freezingPointLabel"
    | "sourceLabel"
    | "chartAriaLabel"
    | "footnote"
    | "resultTitle"
    | "settingsTitle";

const translations: Record<Language, Record<TranslationKey, string>> = {
    en: {
        appName: "Don't Freeze My Beer",
        metaTitle: "How long to chill beer in the freezer? | Don't Freeze My Beer",
        metaDescription:
            "See how long beer, wine or spirits take to chill in the freezer or fridge, by container size, and when to take them out before they freeze.",
        metaKeywords:
            "beer cooling calculator, drink temperature, chill time, ideal temperature, Newton cooling, freezer time",
        heroTitle: "How long to chill beer in the freezer?",
        heroSubtitle:
            "Don't freeze your beer: estimate the time for your drink to reach the ideal temperature in the freezer or fridge.",
        estimatedTime: "Estimated Time",
        targetTemp: "Target Temperature",
        waitingParams: "Waiting for parameters to calculate...",
        chartTitle: "Temperature Curve",
        chartIdealBadge: "Ideal: {temp}°C in {time} min",
        chartXAxis: "Time (min)",
        chartYAxis: "Temp (°C)",
        chartIdealLabel: "Ideal",
        chartTooltipMin: "min",
        chartAlreadyCool: "Already at or below the target temperature.",
        chartUnreachable:
            "The model cannot reach the target because it is at or below the surrounding temperature.",
        formDrinkTypeLabel: "Drink Type",
        formInitialTempLabel: "Initial Drink Temperature",
        formSizeLabel: "Container Size",
        formSizePlaceholder: "Select the size",
        formMaterialLabel: "Container Material",
        formMethodLabel: "Cooling Method",
        formMethodTempNote: "Note:",
        formMethodTempHelp: "Reference temperatures may vary depending on the appliance.",
        githubLabel: "Open GitHub",
        minutesShort: "min",
        formulaTitle: "How it works",
        formulaSubtitle: "Simplified model and its limitations",
        formulaDescriptionT: "T(t) = Temperature at time t",
        formulaDescriptionTs:
            "T_s = Surrounding temperature (fridge, freezer, or freezer compartment), assumed constant.",
        formulaDescriptionTk: "k = Estimated cooling constant (drink, material, and size)",
        rateCalculationTitle: "Cooling constant for the selected settings",
        rateReference: "Reference rate from the SINTEF experiment",
        rateCalibration: "Practical calibration factor",
        rateDrink: "Drink factor: volumetric heat capacity (beer / selected)",
        rateMaterial: "Material factors (selected / aluminum)",
        rateVolume: "Volumes (reference / selected)",
        rateExponent: "Volume exponent",
        rateRounded: "Values are rounded for display.",
        formulaAssumptions:
            "The model assumes a constant surrounding temperature and a uniform drink temperature.",
        formulaEstimate:
            "All methods use the same estimated rate with different surrounding temperatures. The rate starts from a test with water and is adjusted to a practical reference without thermometer validation: 30 min for a 350 ml aluminum can cooling from 25°C to 4°C in a freezer. Other estimates are unvalidated extrapolations; times can vary with the drink and equipment.",
        idealTempsTitle: "Ideal Temperatures",
        freezeAlertTitle: "Freezing Alert",
        freezeAlertDescription:
            "Estimated time to {temp}°C, 2°C above this drink's approximate freezing point: {time} min. This is not a safe limit: check regularly, as the outer layer freezes first.",
        fridgeMinTimeLabel: "Time to reach {temp}°C",
        changeLanguage: "Change language",
        languageMenuLabel: "Language",
        toggleTheme: "Toggle theme",
        themeMenuLabel: "Theme",
        themeLight: "Light",
        themeDark: "Dark",
        themeSystem: "System",
        formulaDescriptionT0: "Initial temperature of the drink",
        formulaDescriptionTime: "Time elapsed (minutes)",
        freezingPointLabel: "freezes at ≈ {temp}°C",
        sourceLabel: "Sources",
        chartAriaLabel: "Drink temperature over {time} minutes, from {start}°C to {end}°C",
        footnote: "Estimates based on Newton's law of cooling; results vary with the equipment.",
        resultTitle: "Result",
        settingsTitle: "Settings",
    },
    pt: {
        appName: "Don't Freeze My Beer",
        metaTitle: "Quanto tempo para gelar cerveja no freezer? | Don't Freeze My Beer",
        metaDescription:
            "Veja quanto tempo cerveja, vinho ou destilado leva para gelar no freezer ou na geladeira, por tamanho, e quando tirar antes de congelar.",
        metaKeywords:
            "tempo para gelar cerveja, temperatura da bebida, calculadora de resfriamento, temperatura ideal, lei de Newton",
        heroTitle: "Quanto tempo para gelar cerveja no freezer?",
        heroSubtitle:
            "Não congele sua cerveja: estime o tempo para a bebida chegar à temperatura ideal no freezer ou na geladeira.",
        estimatedTime: "Tempo Estimado",
        targetTemp: "Temperatura Alvo",
        waitingParams: "Aguardando parâmetros para calcular...",
        chartTitle: "Curva de Temperatura",
        chartIdealBadge: "Ideal: {temp}°C em {time} min",
        chartXAxis: "Tempo (min)",
        chartYAxis: "Temp (°C)",
        chartIdealLabel: "Ideal",
        chartTooltipMin: "min",
        chartAlreadyCool: "Já está na temperatura alvo ou abaixo dela.",
        chartUnreachable:
            "O modelo não atinge a temperatura alvo porque ela é igual ou inferior à temperatura do ambiente.",
        formDrinkTypeLabel: "Tipo de Bebida",
        formInitialTempLabel: "Temperatura Inicial da Bebida",
        formSizeLabel: "Tamanho do Recipiente",
        formSizePlaceholder: "Selecione o tamanho",
        formMaterialLabel: "Material do Recipiente",
        formMethodLabel: "Método de Resfriamento",
        formMethodTempNote: "Observação:",
        formMethodTempHelp: "Temperaturas de referência; podem variar conforme o aparelho.",
        githubLabel: "Abrir GitHub",
        minutesShort: "min",
        formulaTitle: "Como funciona",
        formulaSubtitle: "Modelo simplificado e suas limitações",
        formulaDescriptionT: "T(t) = Temperatura no tempo t",
        formulaDescriptionTs:
            "T_s = Temperatura ambiente (geladeira, freezer ou congelador), considerada constante.",
        formulaDescriptionTk:
            "k = Constante de resfriamento estimada (bebida, material e tamanho)",
        rateCalculationTitle: "Constante de resfriamento para as opções selecionadas",
        rateReference: "Taxa de referência do experimento da SINTEF",
        rateCalibration: "Fator de calibração prática",
        rateDrink: "Fator da bebida: capacidade térmica volumétrica (cerveja / selecionada)",
        rateMaterial: "Fatores de material (selecionado / alumínio)",
        rateVolume: "Volumes (referência / selecionado)",
        rateExponent: "Expoente do volume",
        rateRounded: "Valores arredondados para exibição.",
        formulaAssumptions:
            "O modelo supõe temperatura ambiente constante e temperatura uniforme na bebida.",
        formulaEstimate:
            "Todos os métodos usam a mesma taxa estimada, com temperaturas ambientes diferentes. A taxa parte de um teste com água e foi ajustada a uma referência prática, sem medição com termômetro: 30 min para uma lata de alumínio de 350 ml, de 25°C a 4°C no freezer. As demais estimativas são extrapolações não validadas; os tempos podem variar conforme a bebida e o equipamento.",
        idealTempsTitle: "Temperaturas Ideais",
        freezeAlertTitle: "Alerta de Congelamento",
        freezeAlertDescription:
            "Tempo estimado até {temp}°C, 2°C acima do ponto de congelamento aproximado desta bebida: {time} min. Não é um limite seguro: confira regularmente, pois a camada externa congela primeiro.",
        fridgeMinTimeLabel: "Tempo até {temp}°C",
        changeLanguage: "Mudar idioma",
        languageMenuLabel: "Idioma",
        toggleTheme: "Alternar tema",
        themeMenuLabel: "Tema",
        themeLight: "Claro",
        themeDark: "Escuro",
        themeSystem: "Sistema",
        formulaDescriptionT0: "Temperatura inicial da bebida",
        formulaDescriptionTime: "Tempo decorrido (minutos)",
        freezingPointLabel: "congela a ≈ {temp}°C",
        sourceLabel: "Fontes",
        chartAriaLabel: "Temperatura da bebida em {time} minutos, de {start}°C a {end}°C",
        footnote: "Estimativas baseadas na Lei do Resfriamento de Newton; os resultados variam conforme o equipamento.",
        resultTitle: "Resultado",
        settingsTitle: "Configurações",
    },
    es: {
        appName: "Don't Freeze My Beer",
        metaTitle: "¿Cuánto tarda en enfriarse una cerveza? | Don't Freeze My Beer",
        metaDescription:
            "Calcula cuánto tarda en enfriarse una cerveza, un vino o un destilado en el congelador o la nevera, y cuándo sacarlo antes de que se congele.",
        metaKeywords:
            "tiempo para enfriar cerveza, temperatura de bebida, calculadora de enfriamiento, temperatura ideal, ley de Newton",
        heroTitle: "¿Cuánto tarda en enfriarse una cerveza en el congelador?",
        heroSubtitle:
            "No congeles tu cerveza: estima el tiempo para que tu bebida alcance la temperatura ideal en el congelador o la nevera.",
        estimatedTime: "Tiempo Estimado",
        targetTemp: "Temperatura Objetivo",
        waitingParams: "Esperando parámetros para calcular...",
        chartTitle: "Curva de Temperatura",
        chartIdealBadge: "Ideal: {temp}°C en {time} min",
        chartXAxis: "Tiempo (min)",
        chartYAxis: "Temp (°C)",
        chartIdealLabel: "Ideal",
        chartTooltipMin: "min",
        chartAlreadyCool: "Ya está en la temperatura objetivo o por debajo de ella.",
        chartUnreachable:
            "El modelo no alcanza la temperatura objetivo porque es igual o inferior a la temperatura ambiente.",
        formDrinkTypeLabel: "Tipo de Bebida",
        formInitialTempLabel: "Temperatura Inicial de la Bebida",
        formSizeLabel: "Tamaño del Recipiente",
        formSizePlaceholder: "Selecciona el tamaño",
        formMaterialLabel: "Material del Recipiente",
        formMethodLabel: "Método de Enfriamiento",
        formMethodTempNote: "Nota:",
        formMethodTempHelp: "Las temperaturas de referencia pueden variar según el equipo.",
        githubLabel: "Abrir GitHub",
        minutesShort: "min",
        formulaTitle: "Cómo funciona",
        formulaSubtitle: "Modelo simplificado y sus limitaciones",
        formulaDescriptionT: "T(t) = Temperatura en el tiempo t",
        formulaDescriptionTs:
            "T_s = Temperatura ambiente (nevera, congelador o compartimento congelador), considerada constante.",
        formulaDescriptionTk:
            "k = Constante de enfriamiento estimada (bebida, material y tamaño)",
        rateCalculationTitle: "Constante de enfriamiento para las opciones seleccionadas",
        rateReference: "Tasa de referencia del experimento de SINTEF",
        rateCalibration: "Factor de calibración práctica",
        rateDrink: "Factor de la bebida: capacidad calorífica volumétrica (cerveza / seleccionada)",
        rateMaterial: "Factores de material (seleccionado / aluminio)",
        rateVolume: "Volúmenes (referencia / seleccionado)",
        rateExponent: "Exponente del volumen",
        rateRounded: "Valores redondeados para mostrar.",
        formulaAssumptions:
            "El modelo supone una temperatura ambiente constante y una temperatura uniforme en la bebida.",
        formulaEstimate:
            "Todos los métodos usan la misma tasa estimada con distintas temperaturas ambiente. La tasa parte de una prueba con agua y se ajusta a una referencia práctica sin medición con termómetro: 30 min para una lata de aluminio de 350 ml, de 25°C a 4°C en el congelador. Las demás estimaciones son extrapolaciones no validadas; los tiempos pueden variar según la bebida y el equipo.",
        idealTempsTitle: "Temperaturas Ideales",
        freezeAlertTitle: "Alerta de Congelación",
        freezeAlertDescription:
            "Tiempo estimado hasta {temp}°C, 2°C por encima del punto de congelación aproximado de esta bebida: {time} min. No es un límite seguro: compruébala con frecuencia, ya que la capa exterior se congela primero.",
        fridgeMinTimeLabel: "Tiempo hasta {temp}°C",
        changeLanguage: "Cambiar idioma",
        languageMenuLabel: "Idioma",
        toggleTheme: "Cambiar tema",
        themeMenuLabel: "Tema",
        themeLight: "Claro",
        themeDark: "Oscuro",
        themeSystem: "Sistema",
        formulaDescriptionT0: "Temperatura inicial de la bebida",
        formulaDescriptionTime: "Tiempo transcurrido (minutos)",
        freezingPointLabel: "se congela a ≈ {temp}°C",
        sourceLabel: "Fuentes",
        chartAriaLabel: "Temperatura de la bebida en {time} minutos, de {start}°C a {end}°C",
        footnote: "Estimaciones basadas en la ley de enfriamiento de Newton; los resultados varían según el equipo.",
        resultTitle: "Resultado",
        settingsTitle: "Configuración",
    },
};

export const SUPPORTED_LANGUAGES: Language[] = ["pt", "en", "es"];

/** Language names in their own language, for the language menu. */
export const LANGUAGE_NAMES: Record<Language, string> = {
    pt: "Português",
    en: "English",
    es: "Español",
};

export function isLanguage(value: unknown): value is Language {
    return typeof value === "string" && SUPPORTED_LANGUAGES.includes(value as Language);
}

export const optionLabels = {
    drinkType: {
        beer: { en: "Beer", pt: "Cerveja", es: "Cerveza" },
        wine: { en: "Wine", pt: "Vinho", es: "Vino" },
        spirits: { en: "Spirits", pt: "Destilado", es: "Destilado" },
    },
    material: {
        glass: { en: "Glass", pt: "Vidro", es: "Vidrio" },
        aluminum: { en: "Can (Aluminum)", pt: "Lata (Alumínio)", es: "Lata (Aluminio)" },
        plastic: { en: "Plastic", pt: "Plástico", es: "Plástico" },
    },
    size: {
        "330": { en: "330ml", pt: "330ml", es: "330ml" },
        "350": { en: "350ml", pt: "350ml", es: "350ml" },
        "473": { en: "473ml", pt: "473ml", es: "473ml" },
        "500": { en: "500ml", pt: "500ml", es: "500ml" },
        "750": { en: "750ml", pt: "750ml", es: "750ml" },
        "1000": { en: "1 L", pt: "1 L", es: "1 L" },
        "1500": { en: "1.5 L", pt: "1,5 L", es: "1,5 L" },
        "2000": { en: "2 L", pt: "2 L", es: "2 L" },
    },
    method: {
        fridge: { en: "Fridge", pt: "Geladeira", es: "Nevera" },
        freezer: { en: "Freezer", pt: "Freezer", es: "Congelador" },
        freezerCompartment: { en: "Freezer compartment", pt: "Congelador", es: "Compartimento congelador" },
    },
} as const;

export function t(
    language: Language,
    key: TranslationKey,
    vars: Record<string, string | number> = {},
) {
    const template = translations[language]?.[key] ?? translations.en[key];

    return template.replace(/\{(\w+)\}/g, (_, name) => {
        const value = vars[name];
        return value === undefined ? "" : String(value);
    });
}

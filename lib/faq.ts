import {
    COOLING_METHODS,
    DRINK_TYPES,
    getFreezeAlertTemp,
    getTimeToFreezeAlert,
    getTimeToTarget,
    type ContainerMaterial,
    type CoolingParams,
} from "./cooling";
import type { Language } from "./i18n";

/** Starting temperature of the drinks in the table, in °C. */
export const TABLE_INITIAL_TEMP = 25;

// The model never reaches the fridge's own 4°C, so the fridge column stops at 5°C.
export const TABLE_FRIDGE_TARGET = COOLING_METHODS.fridge.ambientTemp + 1;

const CONTAINERS = [
    { id: "can", size: "350", material: "aluminum" },
    { id: "longNeck", size: "330", material: "glass" },
    { id: "largeCan", size: "473", material: "aluminum" },
    { id: "bottle", size: "600", material: "glass" },
] as const satisfies readonly { id: string; size: string; material: ContainerMaterial }[];

type ContainerId = (typeof CONTAINERS)[number]["id"];

/** Beer chill times in minutes, from the same model as the calculator. */
export function getChillTimes() {
    return CONTAINERS.map(({ id, size, material }) => {
        const base = { drinkType: "beer", initialTemp: TABLE_INITIAL_TEMP, material, size } as const;
        const freezer: CoolingParams = { ...base, method: "freezer" };
        const fridge: CoolingParams = { ...base, method: "fridge" };
        return {
            id,
            freezer: Math.round(getTimeToTarget(DRINK_TYPES.beer.idealTemp, freezer)),
            freezeAlert: Math.round(getTimeToFreezeAlert(freezer)),
            fridge: Math.round(getTimeToTarget(TABLE_FRIDGE_TARGET, fridge)),
        };
    });
}

interface ChillContent {
    tableTitle: string;
    tableIntro: string;
    containerHeader: string;
    freezerHeader: string;
    freezeAlertHeader: string;
    fridgeHeader: string;
    containers: Record<ContainerId, string>;
    tableNote: string;
    faqTitle: string;
    faq: { question: string; answer: string }[];
}

/** Text of the chill-time table and the questions below the calculator. */
export function getChillContent(language: Language): ChillContent {
    const [can, , , bottle] = getChillTimes();
    const start = TABLE_INITIAL_TEMP;
    const ideal = DRINK_TYPES.beer.idealTemp;
    const alert = getFreezeAlertTemp("beer");
    const freezing = DRINK_TYPES.beer.freezingPoint;
    const fridge = TABLE_FRIDGE_TARGET;

    const content: Record<Language, ChillContent> = {
        pt: {
            tableTitle: "Tempo para gelar cerveja por embalagem",
            tableIntro: `Estimativas para cerveja a ${start}°C, com o freezer a ${COOLING_METHODS.freezer.ambientTemp}°C e a geladeira a ${COOLING_METHODS.fridge.ambientTemp}°C.`,
            containerHeader: "Embalagem",
            freezerHeader: `Freezer, até ${ideal}°C`,
            freezeAlertHeader: `Freezer, até ${alert}°C (alerta)`,
            fridgeHeader: `Geladeira, até ${fridge}°C`,
            containers: {
                can: "Lata 350 ml",
                longNeck: "Long neck 330 ml",
                largeCan: "Latão 473 ml",
                bottle: "Garrafa 600 ml",
            },
            tableNote: "São estimativas do modelo, não medições. O tempo muda com o aparelho e a quantidade de bebidas, então confira antes.",
            faqTitle: "Perguntas frequentes",
            faq: [
                {
                    question: "Quanto tempo leva para gelar cerveja no freezer?",
                    answer: `Uma lata de 350 ml a ${start}°C leva cerca de ${can.freezer} minutos para chegar a ${ideal}°C. Uma garrafa de 600 ml leva cerca de ${bottle.freezer} minutos.`,
                },
                {
                    question: "Quanto tempo leva para gelar cerveja na geladeira?",
                    answer: `Uma lata de 350 ml a ${start}°C leva cerca de ${can.fridge} minutos para chegar a ${fridge}°C. A geladeira é mais lenta, mas a ${COOLING_METHODS.fridge.ambientTemp}°C não congela a cerveja.`,
                },
                {
                    question: "Em quanto tempo a cerveja congela no freezer?",
                    answer: `Uma cerveja comum começa a congelar perto de ${freezing}°C. Pela estimativa, uma lata de 350 ml chega a ${alert}°C em cerca de ${can.freezeAlert} minutos, e já é hora de tirar. A camada externa congela primeiro, então não use esse tempo como limite seguro.`,
                },
                {
                    question: "A cerveja pode estourar no freezer?",
                    answer: "Pode. A água da cerveja se expande ao congelar e a pressão aumenta, o que pode romper a lata ou quebrar a garrafa. Se ela congelou, não abra: confira se há rachaduras e deixe descongelar na geladeira.",
                },
                {
                    question: "Como gelar cerveja mais rápido?",
                    answer: "Mergulhe a cerveja em um balde com gelo, água e sal. A água encosta em toda a embalagem e retira calor mais rápido que o ar do freezer, e o sal baixa a temperatura da mistura. A calculadora ainda não estima esse método.",
                },
            ],
        },
        en: {
            tableTitle: "Beer chill time by container",
            tableIntro: `Estimates for beer starting at ${start}°C, with the freezer at ${COOLING_METHODS.freezer.ambientTemp}°C and the fridge at ${COOLING_METHODS.fridge.ambientTemp}°C.`,
            containerHeader: "Container",
            freezerHeader: `Freezer, to ${ideal}°C`,
            freezeAlertHeader: `Freezer, to ${alert}°C (alert)`,
            fridgeHeader: `Fridge, to ${fridge}°C`,
            containers: {
                can: "350 ml can (12 oz)",
                longNeck: "330 ml bottle",
                largeCan: "473 ml can (16 oz)",
                bottle: "600 ml bottle",
            },
            tableNote: "These are model estimates, not measurements. Times change with the appliance and the number of drinks, so check early.",
            faqTitle: "Frequently asked questions",
            faq: [
                {
                    question: "How long does it take to chill beer in the freezer?",
                    answer: `A 350 ml (12 oz) can at ${start}°C takes about ${can.freezer} minutes to reach ${ideal}°C. A 600 ml bottle takes about ${bottle.freezer} minutes.`,
                },
                {
                    question: "How long does it take to chill beer in the fridge?",
                    answer: `A 350 ml (12 oz) can at ${start}°C takes about ${can.fridge} minutes to reach ${fridge}°C. The fridge is slower, but at ${COOLING_METHODS.fridge.ambientTemp}°C it will not freeze the beer.`,
                },
                {
                    question: "How long until beer freezes in the freezer?",
                    answer: `A regular beer starts to freeze near ${freezing}°C. By this estimate, a 350 ml can reaches ${alert}°C in about ${can.freezeAlert} minutes, and it is time to take it out. The outer layer freezes first, so do not treat this time as a safe limit.`,
                },
                {
                    question: "Can beer explode in the freezer?",
                    answer: "Yes. The water in beer expands as it freezes and the pressure rises, which can burst a can or break a bottle. If it has frozen, do not open it: check for cracks and let it thaw in the fridge.",
                },
                {
                    question: "What is a faster way to chill beer?",
                    answer: "Submerge it in a bucket of ice, water and salt. Water touches the whole container and removes heat faster than freezer air, and salt lowers the temperature of the mix. The calculator does not estimate this method yet.",
                },
            ],
        },
        es: {
            tableTitle: "Tiempo para enfriar cerveza por envase",
            tableIntro: `Estimaciones para cerveza a ${start}°C, con el congelador a ${COOLING_METHODS.freezer.ambientTemp}°C y la nevera a ${COOLING_METHODS.fridge.ambientTemp}°C.`,
            containerHeader: "Envase",
            freezerHeader: `Congelador, hasta ${ideal}°C`,
            freezeAlertHeader: `Congelador, hasta ${alert}°C (alerta)`,
            fridgeHeader: `Nevera, hasta ${fridge}°C`,
            containers: {
                can: "Lata 350 ml",
                longNeck: "Botella 330 ml",
                largeCan: "Lata 473 ml",
                bottle: "Botella 600 ml",
            },
            tableNote: "Son estimaciones del modelo, no mediciones. El tiempo cambia según el equipo y la cantidad de bebidas, así que revisa antes.",
            faqTitle: "Preguntas frecuentes",
            faq: [
                {
                    question: "¿Cuánto tarda en enfriarse una cerveza en el congelador?",
                    answer: `Una lata de 350 ml a ${start}°C tarda unos ${can.freezer} minutos en llegar a ${ideal}°C. Una botella de 600 ml tarda unos ${bottle.freezer} minutos.`,
                },
                {
                    question: "¿Cuánto tarda en enfriarse una cerveza en la nevera?",
                    answer: `Una lata de 350 ml a ${start}°C tarda unos ${can.fridge} minutos en llegar a ${fridge}°C. La nevera es más lenta, pero a ${COOLING_METHODS.fridge.ambientTemp}°C no congela la cerveza.`,
                },
                {
                    question: "¿En cuánto tiempo se congela una cerveza en el congelador?",
                    answer: `Una cerveza común empieza a congelarse cerca de ${freezing}°C. Según la estimación, una lata de 350 ml llega a ${alert}°C en unos ${can.freezeAlert} minutos, y ya es hora de sacarla. La capa exterior se congela primero, así que no uses ese tiempo como límite seguro.`,
                },
                {
                    question: "¿Puede explotar una cerveza en el congelador?",
                    answer: "Sí. El agua de la cerveza se expande al congelarse y la presión aumenta, lo que puede reventar la lata o romper la botella. Si se congeló, no la abras: revisa si tiene grietas y deja que se descongele en la nevera.",
                },
                {
                    question: "¿Cómo enfriar cerveza más rápido?",
                    answer: "Sumérgela en un cubo con hielo, agua y sal. El agua toca todo el envase y retira el calor más rápido que el aire del congelador, y la sal baja la temperatura de la mezcla. La calculadora todavía no estima este método.",
                },
            ],
        },
    };

    return content[language];
}

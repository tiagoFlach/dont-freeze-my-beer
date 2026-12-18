/**
 * Newton's Law of Cooling: T(t) = Ts + (T0 - Ts) * e^(-kt)
 *
 * Ts: Ambient temperature (surrounding environment)
 * T0: Initial temperature of the drink
 * k: Cooling constant
 * t: Time elapsed
 */

/**
 * heatCapacity: approximate volumetric heat capacity in kJ/(L·K), i.e. density
 * times specific heat. In a lumped model k = hA / (ρ·c·V), so for the same
 * container k is inversely proportional to it.
 *
 * Ethanol–water mixtures do not follow a linear mix of the two liquids: their
 * specific heat is at or slightly above water's up to roughly 30% ethanol by
 * mass (e.g. 4.27 kJ/(kg·K) at 26.5%), so the drinks differ by a few percent
 * only. Estimates: beer ≈ 1.01 kg/L × 4.15, wine ≈ 0.985 kg/L × 4.25,
 * spirits at 40% ABV ≈ 0.947 kg/L × 4.2 kJ/(kg·K).
 *
 * freezingPoint: approximate freezing point in °C for a typical alcohol content
 * (beer ≈ 5% ABV, wine ≈ 12% ABV, spirits ≈ 40% ABV), from the ethanol–water
 * freezing-point table. Dissolved sugars lower it a little further.
 */
export const DRINK_TYPES = {
    beer: { idealTemp: 4, heatCapacity: 4.2, freezingPoint: -2 },
    wine: { idealTemp: 10, heatCapacity: 4.2, freezingPoint: -4 },
    spirits: { idealTemp: -5, heatCapacity: 4.0, freezingPoint: -23 },
};

/** The freezing alert fires this many degrees above the drink's freezing point. */
export const FREEZE_ALERT_MARGIN = 2;

export const CONTAINER_MATERIALS = {
    glass: { mult: 0.95 },
    aluminum: { mult: 1 },
    plastic: { mult: 0.95 },
};

export const COOLING_METHODS = {
    fridge: { ambientTemp: 4 },
    freezerCompartment: { ambientTemp: -6 },
    freezer: { ambientTemp: -18 },
};

// Margin above the fridge ambient temperature used as its practical minimum,
// since Newton's model only approaches the ambient temperature asymptotically.
export const FRIDGE_MIN_MARGIN = 0.5;

// SINTEF measured water cooling from 21°C to 5°C in a -20°C freezer.
const FREEZER_REFERENCE = {
    ambientTemp: -20,
    initialTemp: 21,
    targetTemp: 5,
    canSize: 330,
    canMinutes: 60,
    bottleSize: 1500,
    bottleMinutes: 90,
};

const FREEZER_REFERENCE_K = Math.log(
    (FREEZER_REFERENCE.initialTemp - FREEZER_REFERENCE.ambientTemp) /
    (FREEZER_REFERENCE.targetTemp - FREEZER_REFERENCE.ambientTemp),
) / FREEZER_REFERENCE.canMinutes;

// The two samples differ in material as well as size; the material factors are assumptions.
const FREEZER_SIZE_EXPONENT = Math.log(
    (FREEZER_REFERENCE.bottleMinutes / FREEZER_REFERENCE.canMinutes) *
    (CONTAINER_MATERIALS.plastic.mult / CONTAINER_MATERIALS.aluminum.mult),
) / Math.log(FREEZER_REFERENCE.bottleSize / FREEZER_REFERENCE.canSize);

// Practical reference without thermometer validation, separate from the SINTEF measurements.
const FREEZER_CALIBRATION = {
    size: 350,
    initialTemp: 25,
    targetTemp: 4,
    minutes: 30,
};

const CALIBRATION_FACTOR = (
    Math.log(
        (FREEZER_CALIBRATION.initialTemp - COOLING_METHODS.freezer.ambientTemp) /
        (FREEZER_CALIBRATION.targetTemp - COOLING_METHODS.freezer.ambientTemp),
    ) / FREEZER_CALIBRATION.minutes
) / (
    FREEZER_REFERENCE_K *
    Math.pow(FREEZER_REFERENCE.canSize / FREEZER_CALIBRATION.size, FREEZER_SIZE_EXPONENT)
);

export const COOLING_RATE_MODEL = {
    referenceK: FREEZER_REFERENCE_K,
    calibrationFactor: CALIBRATION_FACTOR,
    referenceVolume: FREEZER_REFERENCE.canSize,
    volumeExponent: FREEZER_SIZE_EXPONENT,
} as const;

// Available container sizes in milliliters
export const CONTAINER_SIZES = {
    beer: ["330", "350", "473", "500", "750", "1000", "1500", "2000"],
    wine: ["350", "473", "500", "750", "1000", "1500"],
    spirits: ["350", "500", "750", "1000", "1500"],
} as const satisfies Record<keyof typeof DRINK_TYPES, readonly string[]>;

export type DrinkType = keyof typeof DRINK_TYPES;
export type ContainerMaterial = keyof typeof CONTAINER_MATERIALS;
export type CoolingMethod = keyof typeof COOLING_METHODS;

export interface CoolingParams {
    drinkType: DrinkType;
    initialTemp: number;
    material: ContainerMaterial;
    size: string; // Size key depends on drinkType
    method: CoolingMethod;
}

export interface CoolingPoint {
    time: number;
    temp: number;
}

/** Drink factor of the cooling rate, relative to beer. */
export const getDrinkFactor = (drinkType: DrinkType) =>
    DRINK_TYPES.beer.heatCapacity / DRINK_TYPES[drinkType].heatCapacity;

export const calculateK = (params: CoolingParams) => {
    const material = CONTAINER_MATERIALS[params.material];
    const volume = Number(params.size);

    if (!Number.isFinite(volume) || volume <= 0) {
        throw new RangeError("Container size must be a positive number");
    }

    return COOLING_RATE_MODEL.referenceK * COOLING_RATE_MODEL.calibrationFactor *
        getDrinkFactor(params.drinkType) *
        (material.mult / CONTAINER_MATERIALS.aluminum.mult) *
        Math.pow(COOLING_RATE_MODEL.referenceVolume / volume, COOLING_RATE_MODEL.volumeExponent);
};

const temperatureAt = (t: number, T0: number, Ts: number, k: number) =>
    Ts + (T0 - Ts) * Math.exp(-k * t);

const timeToTarget = (targetTemp: number, T0: number, Ts: number, k: number) => {
    // No additional cooling is needed when the drink is already at or below the target.
    if (T0 <= targetTemp) return 0;

    // A drink above the target cannot reach a temperature at or below ambient.
    if (targetTemp <= Ts) return Infinity;

    // T = Ts + (T0 - Ts)e^-kt  =>  t = -ln((T - Ts) / (T0 - Ts)) / k
    return Math.max(0, -Math.log((targetTemp - Ts) / (T0 - Ts)) / k);
};

export const getTemperatureAtTime = (t: number, params: CoolingParams) =>
    temperatureAt(t, params.initialTemp, COOLING_METHODS[params.method].ambientTemp, calculateK(params));

export const getTimeToTarget = (targetTemp: number, params: CoolingParams) =>
    timeToTarget(targetTemp, params.initialTemp, COOLING_METHODS[params.method].ambientTemp, calculateK(params));

/** Temperature at which the freezing alert fires for the selected drink. */
export const getFreezeAlertTemp = (drinkType: DrinkType) =>
    DRINK_TYPES[drinkType].freezingPoint + FREEZE_ALERT_MARGIN;

/**
 * Estimated minutes until the drink reaches its freezing alert temperature, or
 * Infinity when the surrounding temperature cannot take it there. A drink that
 * is already at or below the alert temperature only counts when it keeps
 * cooling, not when it warms up in a fridge.
 */
export const getTimeToFreezeAlert = (params: CoolingParams) => {
    const alertTemp = getFreezeAlertTemp(params.drinkType);
    if (COOLING_METHODS[params.method].ambientTemp >= alertTemp) return Infinity;
    return getTimeToTarget(alertTemp, params);
};

const CHART_STEPS = 60;
const CHART_MIN_MINUTES = 60;

export const generateCoolingData = (params: CoolingParams) => {
    const idealTemp = DRINK_TYPES[params.drinkType].idealTemp;
    const T0 = params.initialTemp;
    const Ts = COOLING_METHODS[params.method].ambientTemp;
    const k = calculateK(params);
    const timeToIdeal = timeToTarget(idealTemp, T0, Ts, k);
    const isTimeFinite = Number.isFinite(timeToIdeal);

    const chartTime = isTimeFinite
        ? timeToIdeal
        : params.method === "fridge"
            ? timeToTarget(Ts + FRIDGE_MIN_MARGIN, T0, Ts, k)
            : 0;

    // Cover 20% past the relevant time (at least an hour), rounded up so that
    // every sample falls on a whole minute and the temperature matches its time.
    const maxTime = Math.ceil(Math.max(CHART_MIN_MINUTES, chartTime * 1.2) / CHART_STEPS) * CHART_STEPS;
    const data: CoolingPoint[] = [];
    for (let index = 0; index <= CHART_STEPS; index++) {
        const t = maxTime * index / CHART_STEPS;
        data.push({ time: t, temp: Math.round(temperatureAt(t, T0, Ts, k) * 10) / 10 });
    }

    return {
        data,
        timeToIdeal: isTimeFinite ? Math.round(timeToIdeal) : Infinity,
        idealTemp,
    };
};

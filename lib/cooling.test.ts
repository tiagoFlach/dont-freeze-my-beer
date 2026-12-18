import assert from "node:assert/strict";
import { test } from "vitest";
import {
    calculateK,
    CONTAINER_MATERIALS,
    COOLING_METHODS,
    COOLING_RATE_MODEL,
    CONTAINER_SIZES,
    DRINK_TYPES,
    FRIDGE_MIN_MARGIN,
    getDrinkFactor,
    getFreezeAlertTemp,
    getTimeToFreezeAlert,
    generateCoolingData,
    getTemperatureAtTime,
    getTimeToTarget,
    type CoolingParams,
} from "./cooling";

const defaultParams: CoolingParams = {
    drinkType: "beer",
    initialTemp: 25,
    material: "aluminum",
    size: "350",
    method: "freezer",
};

test("no additional cooling is needed at or below the target", () => {
    const fridgeBeer = { ...defaultParams, method: "fridge" } as const;
    assert.equal(generateCoolingData({ ...fridgeBeer, initialTemp: 4 }).timeToIdeal, 0);
    assert.equal(generateCoolingData({ ...fridgeBeer, initialTemp: 0 }).timeToIdeal, 0);
    assert.equal(
        generateCoolingData({ ...fridgeBeer, drinkType: "wine", initialTemp: 0 }).timeToIdeal,
        0,
    );
});

test("a target at or below the ambient temperature is unreachable from above", () => {
    const params = { ...defaultParams, method: "fridge" } as const;
    assert.equal(getTimeToTarget(4, params), Infinity);
    assert.equal(getTimeToTarget(3, params), Infinity);
});

test("the fridge chart covers the estimated time to its practical minimum", () => {
    const params = { ...defaultParams, method: "fridge" } as const;
    const practicalMin = COOLING_METHODS.fridge.ambientTemp + FRIDGE_MIN_MARGIN;
    const practicalTime = getTimeToTarget(practicalMin, params);
    const result = generateCoolingData(params);

    assert.equal(result.timeToIdeal, Infinity);
    assert.equal(Math.round(practicalTime), 167);
    assert.ok(result.data[result.data.length - 1].time > practicalTime);
    assert.ok(result.data[result.data.length - 1].temp < practicalMin);
});

test("the measured can and bottle retain their relative cooling times", () => {
    const can = { ...defaultParams, method: "freezerCompartment", initialTemp: 21, size: "330" } as const;
    const bottle = { ...can, material: "plastic", size: "1500" } as const;

    const canTime = getTimeToTarget(5, can);
    const bottleTime = getTimeToTarget(5, bottle);

    assert.ok(Math.abs(bottleTime / canTime - 90 / 60) < 1e-10);
    assert.ok(Math.abs(getTemperatureAtTime(canTime, can) - 5) < 1e-10);
    assert.ok(Math.abs(getTemperatureAtTime(bottleTime, bottle) - 5) < 1e-10);
});

test("the freezer reaches the requested target in 30 minutes for the reference can", () => {
    const time = getTimeToTarget(4, defaultParams);
    const freezingTime = getTimeToTarget(0, defaultParams);
    const result = generateCoolingData(defaultParams);

    assert.ok(Number.isFinite(time));
    assert.ok(Math.abs(time - 30) < 1e-10);
    assert.equal(Math.round(freezingTime), 39);
    assert.ok(freezingTime > time);
    assert.ok(Math.abs(getTemperatureAtTime(time, defaultParams) - 4) < 1e-10);
    assert.ok(Math.abs(getTemperatureAtTime(freezingTime, defaultParams)) < 1e-10);
    assert.equal(result.timeToIdeal, Math.round(time));
    assert.ok(result.data.some((point) => point.time > time));
    for (const point of result.data) {
        assert.ok(Math.abs(point.temp - getTemperatureAtTime(point.time, defaultParams)) < 0.3);
    }
});

test("larger containers and glass take longer in the freezer", () => {
    const larger = { ...defaultParams, size: "2000" };
    const glass = { ...defaultParams, material: "glass" } as const;

    assert.ok(getTimeToTarget(4, larger) > getTimeToTarget(4, defaultParams));
    assert.ok(getTimeToTarget(4, glass) > getTimeToTarget(4, defaultParams));
});

test("all methods use the same rate and differ by their ambient temperatures", () => {
    const scenarios: CoolingParams[] = [
        defaultParams,
        { ...defaultParams, drinkType: "wine", material: "glass", size: "750" },
        { ...defaultParams, drinkType: "spirits", material: "plastic", size: "1500" },
    ];

    for (const scenario of scenarios) {
        const freezer = { ...scenario, method: "freezer" } as const;
        const compartment = { ...scenario, method: "freezerCompartment" } as const;
        const fridge = { ...scenario, method: "fridge" } as const;

        assert.equal(calculateK(fridge), calculateK(freezer));
        assert.equal(calculateK(compartment), calculateK(freezer));
        assert.ok(getTimeToTarget(5, freezer) < getTimeToTarget(5, compartment));
        assert.ok(getTimeToTarget(5, compartment) < getTimeToTarget(5, fridge));
    }
});

test("the factors displayed in the formula reproduce the cooling rate", () => {
    const scenarios: CoolingParams[] = [
        defaultParams,
        { ...defaultParams, drinkType: "wine", material: "glass", size: "750" },
    ];

    for (const params of scenarios) {
        const displayedRate = COOLING_RATE_MODEL.referenceK * COOLING_RATE_MODEL.calibrationFactor *
            (DRINK_TYPES.beer.heatCapacity / DRINK_TYPES[params.drinkType].heatCapacity) *
            (CONTAINER_MATERIALS[params.material].mult / CONTAINER_MATERIALS.aluminum.mult) *
            Math.pow(COOLING_RATE_MODEL.referenceVolume / Number(params.size), COOLING_RATE_MODEL.volumeExponent);
        assert.ok(Math.abs(displayedRate - calculateK(params)) < 1e-12);
    }
});

test("the freezer compartment uses the fixed -6°C ambient temperature", () => {
    const compartment = { ...defaultParams, method: "freezerCompartment" } as const;
    const time = getTimeToTarget(4, compartment);

    assert.equal(Math.round(time), 51);
    assert.ok(time > getTimeToTarget(4, defaultParams));
    assert.ok(Math.abs(getTemperatureAtTime(time, compartment) - 4) < 1e-10);
    assert.equal(generateCoolingData(compartment).timeToIdeal, Math.round(time));
    assert.ok(getTimeToTarget(0, compartment) > time);
    const extraTemperature = { ...compartment, ambientTemp: -18 };
    assert.equal(getTimeToTarget(4, extraTemperature), time);
});

test("the freezer compartment cannot reach its ambient temperature", () => {
    const compartment = { ...defaultParams, method: "freezerCompartment" } as const;
    assert.equal(getTimeToTarget(-6, compartment), Infinity);
    assert.equal(getTimeToTarget(-7, compartment), Infinity);
});

test("cooling methods list the freezer compartment before the freezer", () => {
    assert.deepEqual(Object.keys(COOLING_METHODS), [
        "fridge",
        "freezerCompartment",
        "freezer",
    ]);
});

test("all methods reject container sizes that cannot represent a positive volume", () => {
    for (const method of ["fridge", "freezerCompartment", "freezer"] as const) {
        for (const size of ["0", "-330", "not-a-number", "Infinity"]) {
            assert.throws(
                () => calculateK({ ...defaultParams, method, size }),
                { name: "RangeError", message: "Container size must be a positive number" },
            );
        }
    }
});

test("cooling data starts at the initial temperature and decreases over time", () => {
    const result = generateCoolingData(defaultParams);

    assert.equal(result.data.length, 61);
    assert.deepEqual(result.data[0], { time: 0, temp: defaultParams.initialTemp });
    assert.ok(result.data.every((point, index, data) =>
        index === 0 || point.time > data[index - 1].time && point.temp <= data[index - 1].temp,
    ));
});

test("a drink whose ideal temperature is below fridge ambient has no finite estimate", () => {
    const spirits = { ...defaultParams, drinkType: "spirits", method: "fridge" } as const;
    const result = generateCoolingData(spirits);

    assert.equal(result.idealTemp, -5);
    assert.equal(result.timeToIdeal, Infinity);
    assert.ok(result.data.every((point) => Number.isFinite(point.time) && Number.isFinite(point.temp)));
});

test("drinks with more alcohol store less heat per liter and cool slightly faster", () => {
    assert.equal(getDrinkFactor("beer"), 1);
    assert.ok(getDrinkFactor("wine") > 1);
    assert.ok(getDrinkFactor("spirits") > getDrinkFactor("wine"));
    // Heat capacity changes the rate by tens of percent at most, not by multiples.
    assert.ok(getDrinkFactor("spirits") < 1.25);

    const beer = { ...defaultParams, material: "glass", size: "750" } as const;
    const spirits = { ...beer, drinkType: "spirits" } as const;
    assert.ok(getTimeToTarget(5, spirits) < getTimeToTarget(5, beer));
});

test("the freezing alert uses each drink's freezing point", () => {
    assert.equal(getFreezeAlertTemp("beer"), 0);
    assert.ok(getFreezeAlertTemp("wine") < getFreezeAlertTemp("beer"));
    assert.ok(getFreezeAlertTemp("spirits") < COOLING_METHODS.freezer.ambientTemp);

    // Beer keeps the 0°C alert in the freezer: 39 minutes for the reference can.
    assert.equal(Math.round(getTimeToFreezeAlert(defaultParams)), 39);
    // Spirits at 40% ABV do not freeze in a -18°C freezer.
    assert.equal(getTimeToFreezeAlert({ ...defaultParams, drinkType: "spirits" }), Infinity);
    // Wine reaches its alert temperature in the freezer compartment.
    assert.ok(Number.isFinite(getTimeToFreezeAlert({ ...defaultParams, drinkType: "wine", method: "freezerCompartment" })));
});

test("a drink at 0°C in the fridge warms up and gets no freezing alert", () => {
    const params = { ...defaultParams, method: "fridge", initialTemp: 0 } as const;
    assert.equal(getTimeToTarget(0, params), 0);
    assert.equal(getTimeToFreezeAlert(params), Infinity);
});

test("chart samples fall on whole minutes and match the model", () => {
    const scenarios: CoolingParams[] = [
        defaultParams,
        { ...defaultParams, method: "fridge" },
        { ...defaultParams, drinkType: "wine", material: "glass", size: "1500", method: "freezerCompartment" },
    ];

    for (const params of scenarios) {
        const { data } = generateCoolingData(params);
        for (const point of data) {
            assert.ok(Number.isInteger(point.time));
            assert.ok(Math.abs(point.temp - getTemperatureAtTime(point.time, params)) <= 0.05 + 1e-9);
        }
    }
});

test("every container size has a label and a positive cooling rate", async () => {
    const { optionLabels } = await import("./i18n");
    for (const drinkType of Object.keys(CONTAINER_SIZES) as Array<keyof typeof CONTAINER_SIZES>) {
        for (const size of CONTAINER_SIZES[drinkType]) {
            assert.ok(size in optionLabels.size, `missing label for ${size}`);
            const k = calculateK({ ...defaultParams, drinkType, size });
            assert.ok(Number.isFinite(k) && k > 0);
        }
    }
});

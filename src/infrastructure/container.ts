// Composition root: platforma SDK'si va jadvallar application qatlamiga shu yerda ulanadi.
import { api, fetch } from "sdk";
import { createLimits } from "lib/modules/probes/application/limits";
import { createMeasure } from "lib/modules/probes/application/measure";
import { createProbes } from "lib/modules/probes/application/probes";
import { probeStore } from "lib/modules/probes/infrastructure/store";
import { createRemember } from "lib/modules/visitors/application/remember";
import { visitorStore } from "lib/modules/visitors/infrastructure/store";

const ports = { store: probeStore, visitors: visitorStore, telegram: api, http: fetch };

export const measure = createMeasure(probeStore);
export const remember = createRemember(visitorStore);
export const { dbProbe, apiProbe, fetchProbe, errorProbe, cpuProbe, summary } = createProbes(ports);
export const { cpuWall, fetchSize, bulkInsert, waitProbe, inspect } = createLimits(ports);

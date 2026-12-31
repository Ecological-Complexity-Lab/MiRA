/**
 * Dashboard counts: a physical node counts once, also when the data list it
 * once per layer (as the Canary Islands example does).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { parseMultilayerData } from '../js/dataParser.js';
import { Dashboard } from '../js/dashboard.js';

const DATA = new URL('../data/', import.meta.url);
const stats = file => {
    const model = parseMultilayerData(JSON.parse(readFileSync(new URL(file, DATA), 'utf8')));
    return { model, s: new Dashboard(null, model)._computeStats() };
};

describe('physical nodes in the Dashboard', () => {
    it.each([['vitali2024.json', 235], ['kefi2016.json', 106]])('%s has %i', (file, n) => {
        expect(stats(file).s.totalNodes).toBe(n);
    });

    it('bipartite: the total is the sum of the two sets', () => {
        const { s } = stats('vitali2024.json');
        expect([s.setANodes.size, s.setBNodes.size]).toEqual([201, 34]);
        expect(s.totalNodes).toBe(s.setANodes.size + s.setBNodes.size);
    });

    it.each(readdirSync(DATA).filter(f => f.endsWith('.json')))('%s: each node once, in the count and the presence matrix', file => {
        const { model, s } = stats(file);
        const names = new Set(model.stateNodes.map(sn => sn.node_name));
        for (const node of model.nodes) names.add(node.node_name);
        expect(s.totalNodes).toBe(names.size);
        expect(s.sortedNodes.length).toBe(names.size);
        expect(new Set(s.sortedNodes)).toEqual(names);
    });
});

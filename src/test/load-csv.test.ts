import { describe, it, beforeEach, afterEach, expect, vi } from 'vitest';
import { loadCsv, searchCsv, getFilterOptions } from '../plugins/load-csv.js';

const csv = `pl_name,pl_facility,pl_discmethod,pl_hostname,rowupdate
Kepler-22 b,FacilityA,Transit,Kepler-22,2024-05-01
PlanetX,FacilityB,RV,HostX,2023-07-10
Kepler-22 c,FacilityA,Transit,Kepler-22,2024-06-11
`;

describe('load-csv helpers', () => {
  beforeEach(() => {
    (global as any).fetch = vi.fn(async () => ({
      ok: true,
      text: async () => csv
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('loads and parses CSV', async () => {
    const rows = await loadCsv();
    expect(Array.isArray(rows)).toBe(true);
    expect(rows.length).toBeGreaterThanOrEqual(3);
  });

  it('searchCsv matches hostname', async () => {
    const results = await searchCsv({ pl_hostname: 'Kepler-22' });
    expect(results.length).toBe(2);
    expect(results[0]?.pl_name).toContain('Kepler-22');
  });

  it('searchCsv matches rowupdate year only', async () => {
    const results = await searchCsv({ rowupdate: '2024' });
    expect(results.length).toBe(2);
  });

  it('getFilterOptions returns deduped values and year-only rowupdate', async () => {
    const opts = await getFilterOptions();
    expect(opts.pl_facility).toContain('FacilityA');
    expect(opts.pl_discmethod).toContain('Transit');
    expect(opts.pl_hostname).toContain('Kepler-22');
    expect(opts.rowupdate).toContain('2023');
    expect(opts.rowupdate).toContain('2024');
  });
});

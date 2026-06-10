import { describe, it, beforeEach, afterEach, expect, vi } from 'vitest';
import { buildApp } from '../app.js';

const csv = `pl_name,pl_facility,pl_discmethod,pl_hostname,rowupdate
Kepler-22 b,FacilityA,Transit,Kepler-22,2024-05-01
PlanetX,FacilityB,RV,HostX,2023-07-10
`;

describe('routes', () => {
  let app: any;

  beforeEach(async () => {
    (global as any).fetch = vi.fn(async () => ({
      ok: true,
      text: async () => csv
    }));

    app = await buildApp();
    await app.ready();
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await app.close();
  });

  it('GET /exoplanets/filter-options returns options', async () => {
    const res = await app.inject({ method: 'GET', url: '/exoplanets/filter-options' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.pl_facility).toContain('FacilityA');
    expect(body.rowupdate).toContain('2024');
  });

  it('GET /exoplanets/filter with rowupdate year returns filtered list', async () => {
    const res = await app.inject({ method: 'GET', url: '/exoplanets/filter?rowupdate=2024' });
    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBe(1);
    expect(body[0].pl_name).toContain('Kepler-22');
  });
});

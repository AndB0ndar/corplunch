import { beforeEach, describe, expect, it, vi } from 'vitest';
import { demoApi as api, resetDemo } from './demo';
import { shiftDate, today } from './format';
const date = shiftDate(today(), 2);
const login = (name: string) => api.login(`${name}@kis.local`, name);
beforeEach(resetDemo);
describe('Offline regression scenario', () => {
  it('aggregates two employees, freezes prices, excludes unavailable dishes and makes cutoff/place idempotent', async () => {
    await login('employee');
    await api.savePlan(date, [
      { dish_id: 1, qty: 2 },
      { dish_id: 4, qty: 1 },
    ]);
    await login('employee2');
    await api.savePlan(date, [{ dish_id: 1, qty: 1 }]);
    await login('procurement');
    const open = await api.order(date);
    expect(open.status).toBe('collecting');
    expect(open.totals.actual_kopecks).toBeNull();
    expect(open.totals.delta_kopecks).toBeNull();
    expect(open.by_employee).toHaveLength(2);
    expect(
      open.by_employee.every((row) => row.actual_total_kopecks === null),
    ).toBe(true);
    expect(await api.cutoff(date)).toMatchObject({
      already_closed: false,
      sync: 'ok',
      plans_closed: 2,
      items_unavailable: 1,
    });
    const order = await api.order(date);
    expect(order.items).toHaveLength(1);
    expect(order.items[0].qty).toBe(3);
    expect(order.totals).toEqual({
      planned_kopecks: 123000,
      actual_kopecks: 127500,
      delta_kopecks: 4500,
      unavailable_count: 1,
    });
    expect(order.by_employee).toHaveLength(2);
    expect(await api.cutoff(date)).toMatchObject({
      already_closed: true,
      sync: 'skipped',
      plans_closed: 0,
      items_unavailable: 0,
    });
    expect(await api.order(date)).toEqual(order);
    const placed = await api.place(date);
    expect(placed.already_placed).toBe(false);
    await login('admin');
    expect(await api.place(date)).toEqual({ ...placed, already_placed: true });
    await api.exportOrder(date, 'xlsx');
    expect((await api.order(date)).status).toBe('placed');
    const stats = await api.stats({ from: date, to: date });
    expect(stats.total_actual_kopecks).toBe(127500);
    expect(stats.total_planned_kopecks).toBe(123000);
    expect(stats.delta_kopecks).toBe(4500);
    expect(stats.price_changes).toHaveLength(1);
    await expect(api.stats({ from: date, to: today() })).rejects.toMatchObject({
      status: 422,
    });
    await login('employee');
    expect((await api.plan(date)).editable).toBe(false);
    await expect(api.savePlan(date, [])).rejects.toMatchObject({ status: 403 });
  });
  it('corrects totals in previously placed browser orders on reload', async () => {
    await login('employee');
    await api.savePlan(date, [
      { dish_id: 1, qty: 1 },
      { dish_id: 4, qty: 1 },
    ]);
    await login('procurement');
    await api.cutoff(date);
    const placed = await api.place(date);
    const key = 'corplunch.demo.v1';
    const saved = JSON.parse(localStorage.getItem(key)!);
    saved.orders[date].totals.planned_kopecks = 70000;
    saved.orders[date].totals.delta_kopecks = -27500;
    localStorage.setItem(key, JSON.stringify(saved));
    vi.resetModules();
    const { demoApi: reloaded } = await import('./demo');
    expect(await reloaded.order(date)).toMatchObject({
      status: 'placed',
      totals: {
        planned_kopecks: 41000,
        actual_kopecks: 42500,
        delta_kopecks: 1500,
        unavailable_count: 1,
      },
    });
    expect(await reloaded.place(date)).toEqual({
      ...placed,
      already_placed: true,
    });
  });
  it('rejects foreign employee plans and procurement admin access', async () => {
    await login('employee');
    await expect(api.plan(date, 2)).rejects.toMatchObject({ status: 403 });
    await expect(api.order(date)).rejects.toMatchObject({ status: 403 });
    await login('procurement');
    await expect(api.users()).rejects.toMatchObject({ status: 403 });
    await expect(api.place(date)).rejects.toMatchObject({ status: 403 });
  });
  it('honors system limits and refresh quota', async () => {
    await login('admin');
    const settings = await api.settings();
    await api.saveSettings({
      ...settings,
      daily_limit_kopecks: 10000,
      catalog_sync_per_day: 1,
    });
    await api.sync();
    await expect(api.sync()).rejects.toMatchObject({ status: 429 });
    await login('employee');
    await expect(
      api.savePlan(date, [{ dish_id: 1, qty: 1 }]),
    ).rejects.toMatchObject({ status: 422 });
    expect((await api.plan(date)).items).toEqual([]);
  });
});

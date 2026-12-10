const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function customerDb() {
  return {
    customers: [
      { id: 1, name: 'Meera', openingBalance: 0, totalBilled: 2432.01, totalSettled: 1200, balance: 1232.01 }
    ],
    settlements: [],
    nextSettlementId: 501
  };
}

test('CURRENT BEHAVIOUR: order list sorts by day-first text', () => {
  assert.deepEqual(orders.list(orderDb()).map(order => order.id), [2, 3, 1]);
});

test('CURRENT BEHAVIOUR: ISO date bounds compare day-first text', () => {
  const db = orderDb();
  assert.deepEqual(orders.list(db, { from: '2022-01-30' }).map(order => order.id), [2]);
  assert.deepEqual(orders.list(db, { to: '2022-03-15' }).map(order => order.id), [1]);
  assert.deepEqual(orders.list(db, { from: '2022-01-30', to: '2022-03-15' }), []);
});

test('CURRENT BEHAVIOUR: normalizeDateKey returns day-first text', () => {
  assert.equal(dates.normalizeDateKey(' 2022-03-15 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '15/03/2022');
  assert.equal(dates.normalizeDateKey('2022-13-40'), '40/13/2022');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement reduces the balance', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 500);
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(result.settlement.amount, 500);
  assert.deepEqual(db.settlements, [result.settlement]);
  assert.equal(db.nextSettlementId, 502);
});

test('CURRENT BEHAVIOUR: numeric string settlement concatenates the total', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, '1200500');
  assert.equal(db.customers[0].balance, -1198067.99);
  assert.equal(result.settlement.amount, 500);
  assert.deepEqual(db.settlements, [result.settlement]);
});

test('CURRENT BEHAVIOUR: zero and negative settlements leave the ledger untouched', () => {
  for (const amount of [0, -500]) {
    const db = customerDb();
    const result = ledger.recordSettlement(db, 1, amount);
    assert.equal(result.ok, false);
    assert.deepEqual(db, customerDb());
  }
});

test('CURRENT BEHAVIOUR: non-numeric string settlement stores NaN', () => {
  const db = customerDb();
  const result = ledger.recordSettlement(db, 1, 'invalid');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, '1200invalid');
  assert.equal(db.customers[0].balance, NaN);
  assert.equal(result.settlement.amount, NaN);
  assert.deepEqual(db.settlements, [result.settlement]);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const inventory = require('../lib/inventory');
const orders = require('../lib/orders');

function product(stock, reserved) {
  return { id: 7, sku: 'RICE-7', name: 'Rice', hsn: '1006', price: 100, stock, reserved };
}

function lineItem({ id, sku, name, hsn, price }, qty) {
  return { id, sku, name, hsn, price, qty };
}

test('CURRENT BEHAVIOUR: accepts qty 1 when sellable is 1', () => {
  const item = product(1, 0);
  assert.equal(inventory.check([item], [lineItem(item, 1)]).ok, true);
});

test('CURRENT BEHAVIOUR: rejects qty 2 when sellable is 1', () => {
  const item = product(1, 0);
  assert.equal(inventory.check([item], [lineItem(item, 2)]).ok, false);
});

test('CURRENT BEHAVIOUR: inventory check accepts qty 0 when sellable is 1', () => {
  const item = product(1, 0);
  assert.deepEqual(inventory.check([item], [lineItem(item, 0)]), { ok: true });
});

test('CURRENT BEHAVIOUR: stock 4 with reserved 3 is sellable 1 and accepts qty 1', () => {
  const item = product(4, 3);
  assert.equal(inventory.getSellableStock(item), 1);
  assert.equal(inventory.check([item], [lineItem(item, 1)]).ok, true);
});

test('CURRENT BEHAVIOUR: cancelling a pending order restores stock and preserves reserved', () => {
  const item = product(4, 1);
  const order = { id: 1001, status: 'pending', paymentMode: 'cash', items: [lineItem(item, 2)] };
  const db = { products: [item], orders: [order] };

  assert.equal(item.stock, 4);
  assert.equal(item.reserved, 1);

  inventory.reserve(db.products, order.items);
  assert.equal(item.stock, 2);
  assert.equal(item.reserved, 1);

  const cancellation = orders.cancel(db, order.id, 'Test cancellation');
  assert.equal(cancellation.ok, true);
  assert.equal(order.status, 'cancelled');
  assert.equal(item.stock, 4);
  assert.equal(item.reserved, 1);
});

test('checkout accepts exactly the sellable quantity and rejects more', () => {
  const item = product(4, 3);
  assert.equal(inventory.check([item], [lineItem(item, 1)]).ok, true);
  assert.equal(inventory.check([item], [lineItem(item, 2)]).ok, false);
});

test('checkout rejects repeated lines whose combined quantity exceeds sellable stock', () => {
  const item = product(4, 1);
  assert.equal(inventory.check([item], [lineItem(item, 2), lineItem(item, 2)]).ok, false);
});

test('cancelling a pending order restores physical stock exactly once', () => {
  const item = product(4, 1);
  const order = { id: 1002, status: 'pending', paymentMode: 'cash', items: [lineItem(item, 2)] };
  const db = { products: [item], orders: [order] };

  inventory.reserve(db.products, order.items);
  assert.deepEqual([item.stock, item.reserved], [2, 1]);

  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.deepEqual([item.stock, item.reserved], [4, 1]);

  assert.equal(orders.cancel(db, order.id).ok, false);
  assert.deepEqual([item.stock, item.reserved], [4, 1]);
});

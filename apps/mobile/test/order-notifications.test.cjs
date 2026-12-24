const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/lib/push.ts'), 'utf8');
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const push = {};
vm.runInNewContext(code, {
  exports: push, URLSearchParams,
  require: name => name === 'expo-notifications' ? { setNotificationHandler() {} } : {},
});

test('order alerts open the Orders tab without forwarding unrelated parameters', () => {
  for (const role of ['vendor', 'admin']) {
    const orders = '/' + role + '?tab=orders';
    assert.equal(push.routeForLink(orders), orders);
    assert.equal(push.routeForLink(orders + '&extra=value#part'), orders);
    assert.equal(push.routeForLink('/' + role + '?tab=unknown'), '/' + role);
    assert.equal(push.routeForLink('/' + role + '#?tab=orders'), '/' + role);
  }
});

test('order details and messages open the correct screen only for internal paths', () => {
  const id = 'dfe68e9b-cb1b-4161-9084-315b3112de16';
  for (const prefix of ['/orders/', '/vendor/orders/', '/orders/messages/']) {
    assert.equal(push.routeForLink(prefix + id + '?ignored=1'), prefix + id);
  }
  for (const link of ['//example.org/orders', 'https://example.org/orders', '/orders/messages/' + '-'.repeat(36), null]) {
    assert.equal(push.routeForLink(link), null);
  }
});

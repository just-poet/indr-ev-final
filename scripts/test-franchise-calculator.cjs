const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const elements = Object.fromEntries([
    'calc-package', 'calc-energy', 'calc-energy-val', 'calc-energy-max',
    'calc-daily', 'calc-monthly', 'calc-yearly', 'calc-roi', 'calc-breakeven'
].map(id => [id, { value: id === 'calc-package' ? '44' : '', textContent: '', listeners: {}, addEventListener(event, fn) { this.listeners[event] = fn; } }]));
const context = vm.createContext({
    document: { addEventListener() {}, getElementById: id => elements[id] },
    console
});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8'), context);
context.initProfitCalculator();

for (const [power, energy, monthly, yearly, roi, months] of [
    ['44', '70', '₹21,000', '₹2,52,000', '50%', 24],
    ['120', '420', '₹1,26,000', '₹15,12,000', '50%', 24],
    ['180', '490', '₹1,47,000', '₹17,64,000', '44%', 28]
]) {
    elements['calc-package'].value = power;
    elements['calc-package'].listeners.change();
    assert.equal(elements['calc-energy'].value, energy);
    assert.equal(elements['calc-monthly'].textContent, monthly);
    assert.equal(elements['calc-yearly'].textContent, yearly);
    assert.equal(elements['calc-roi'].textContent, roi);
    assert.equal(elements['calc-breakeven'].textContent, `Illustrative simple payback: ${months} months`);
}

elements['calc-energy'].value = '600';
elements['calc-energy'].listeners.input();
assert.equal(elements['calc-monthly'].textContent, '₹1,80,000');
assert.equal(elements['calc-breakeven'].textContent, 'Illustrative simple payback: 23 months');
assert.equal(elements['calc-roi'].textContent, '54%');
console.log('PASS: 44/120/180 kW pricing, 30-day monthly model, yearly totals, slider updates and 180 kW payback at Rs. 40 lakh.');

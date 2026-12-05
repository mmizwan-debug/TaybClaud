/* Tayb Meals — Dubai monthly budget calculator. Runs fully in the browser; nothing is sent anywhere. */
(function () {
  'use strict';
  var TAYB = { 1: 208.95, 2: 359, 3: 459 };       // monthly, Mon–Sat (1 meal: AED 199 + 5% VAT)
  var TAYB_GROUP = { 2: 340, 3: 440 };            // 5+ people at one address
  var SUNDAY = { 1: 30, 2: 50, 3: 50 };           // Sunday add-on: lunch AED 30, lunch + dinner AED 50
  var PAGE = 'https://taybmeals.com/dubai-budget-calculator.html';

  function $(id) { return document.getElementById(id); }
  function num(id) { var v = parseFloat($(id).value); return isFinite(v) && v > 0 ? v : 0; }
  function aed(v) { var r = Math.round(v); return (r < 0 ? '−AED ' : 'AED ') + Math.abs(r).toLocaleString('en-US'); }
  function aed2(v) { return 'AED ' + v.toFixed(2); }

  function transport() {
    var s = $('transport').value;
    if (s === 'custom') { $('transportCustom').hidden = false; return num('transportCustom'); }
    $('transportCustom').hidden = true;
    return parseFloat(s) || 0;
  }

  function foodCosts() {
    var meals = parseInt($('meals').value, 10) || 2;
    var sundays = $('sundays').checked;
    var group = $('group').checked && meals > 1;
    var days = sundays ? 30 : 26;
    var count = meals * days;
    var cook = count * num('cookMeal');
    var out = count * num('outMeal');
    var tayb = (group ? TAYB_GROUP[meals] : TAYB[meals]) + (sundays ? SUNDAY[meals] : 0);
    var taybMeals = meals * 26 + (sundays ? 4 * Math.min(meals, 2) : 0);
    return { meals: meals, sundays: sundays, group: group, count: count, cook: cook, out: out, tayb: tayb, taybMeals: taybMeals };
  }

  function li(cls, text) { var el = document.createElement('li'); el.className = cls; el.textContent = text; return el; }

  function update() {
    var f = foodCosts();
    $('foodCook').textContent = aed(f.cook);
    $('foodCookPer').textContent = f.count + ' meals';
    $('foodOut').textContent = aed(f.out);
    $('foodOutPer').textContent = f.count + ' meals';
    $('foodTayb').textContent = aed(f.tayb);
    $('foodTaybPer').textContent = 'about ' + aed2(f.tayb / f.taybMeals) + ' a meal, delivery included';
    var note = 'Tayb: ' + (f.group ? 'group price (5+ at one address), ' : '') + 'Monday to Saturday plan' + (f.sundays ? ' + Sunday add-on' : '') + '.';
    if (f.meals === 3 && f.sundays) note += ' The Sunday add-on covers lunch and dinner; Sunday breakfast is not included.';
    note += ' Cooking does not include your time (about 1–2 hours a day) or gas.';
    $('foodNote').textContent = note;

    var choice = (document.querySelector('input[name="food"]:checked') || {}).value || 'tayb';
    ['Cook', 'Out', 'Tayb'].forEach(function (k) {
      $('food' + k + 'Lbl').classList.toggle('is-on', choice === k.toLowerCase());
    });
    var food = choice === 'cook' ? f.cook : choice === 'out' ? f.out : f.tayb;

    var salary = num('salary'), rent = num('rent'), tr = transport(), phone = num('phone'), home = num('home'), other = num('other');
    var costs = rent + food + tr + phone + home + other;
    var left = salary - costs;
    $('outCosts').textContent = aed(costs);
    $('outLeft').textContent = aed(left);
    $('outLeft').className = 'calc-total ' + (left < 0 ? 'calc-bad' : 'calc-ok');

    var checks = $('outChecks');
    checks.innerHTML = '';
    if (salary <= 0) {
      $('outPct').textContent = '';
      checks.appendChild(li('calc-warn', 'Enter your monthly salary to see your budget check.'));
      $('outEmergency').textContent = '';
      return;
    }
    var pct = function (v) { return Math.round(v / salary * 100); };
    var save = pct(left);
    $('outPct').textContent = '(' + save + '% of salary)';
    var r = pct(rent), fo = pct(food);
    checks.appendChild(li(r <= 30 ? 'calc-ok' : r <= 40 ? 'calc-warn' : 'calc-bad',
      'Rent is ' + r + '% of your salary. ' + (r <= 30 ? 'Good — the guide is about 30%.' : 'Above the 30% guide. A cheaper bed space or sharing can help.')));
    checks.appendChild(li(fo <= 20 ? 'calc-ok' : fo <= 25 ? 'calc-warn' : 'calc-bad',
      'Food is ' + fo + '% of your salary. ' + (fo <= 20 ? 'Good — the guide is about 20%.' : 'Above the 20% guide. Compare the three food options above.')));
    if (left < 0) {
      checks.appendChild(li('calc-bad', 'Your costs are ' + aed(-left) + ' more than your salary. Cut rent, food or extras before you borrow.'));
    } else {
      checks.appendChild(li(save >= 15 ? 'calc-ok' : save >= 5 ? 'calc-warn' : 'calc-bad',
        'You save ' + save + '%. ' + (save >= 15 ? 'Great — the guide is at least 15%.' : save >= 5 ? 'A good start. Aim for 10–15% over time.' : 'Aim to save at least 5–10%. Even AED 100 a month helps.')));
    }
    var essentials = rent + food + tr + phone + other;
    var target = essentials * 3;
    var months = left > 0 ? Math.ceil(target / left) : 0;
    $('outEmergency').textContent = 'Emergency fund goal: 3 months of essential costs = ' + aed(target) + '.' +
      (left > 0 ? ' At ' + aed(left) + ' a month you reach it in about ' + months + ' month' + (months === 1 ? '' : 's') + '.' : '');
  }

  function init() {
    var form = $('budgetCalc');
    if (!form) return;
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    $('shareWa').href = 'https://wa.me/?text=' + encodeURIComponent('Plan your monthly budget in Dubai (salary, rent, food, metro, savings): ' + PAGE);
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

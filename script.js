(function () {
  // ---------- Elements ----------
  const calculator = document.getElementById('calculator');
  const previousEl = document.getElementById('previous');
  const currentEl = document.getElementById('current');
  const keys = document.getElementById('keys');
  const themeToggle = calculator.querySelector('.theme-toggle');
  const backspaceBtn = calculator.querySelector('.backspace');
  const operatorBtns = calculator.querySelectorAll('.operator');

  // State 
  const MAX_DIGITS = 12;
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

  let current = '0';        // number being typed / shown
  let previousValue = null; // left side of the operation
  let operator = null;      // pending operator
  let overwrite = false;    // next digit starts a new number
  let expression = '';      // small line above the result
  let hasError = false;

  //  Helpers 
  function format(value) {
    if (value.indexOf('e') !== -1) return value;

    const negative = value.charAt(0) === '-';
    if (negative) value = value.slice(1);

    const parts = value.split('.');
    const whole = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const result = parts.length > 1 ? whole + '.' + parts[1] : whole;

    return negative ? '-' + result : result;
  }

  function digitCount(value) {
    return value.replace(/[-.]/g, '').length;
  }

  function round(number) {
    return String(parseFloat(number.toPrecision(12)));
  }

  function compute(a, b, op) {
    a = parseFloat(a);
    b = parseFloat(b);

    if (op === '+') return round(a + b);
    if (op === '-') return round(a - b);
    if (op === '*') return round(a * b);
    if (op === '/') {
      if (b === 0) return null;
      return round(a / b);
    }
    return null;
  }

  function update() {
    const text = hasError ? 'Error' : format(current);
    currentEl.textContent = text;
    previousEl.textContent = expression;

    // shrink long numbers so they fit
    let size = '';
    if (text.length > 13) size = ' xsmall';
    else if (text.length > 9) size = ' small';
    currentEl.className = 'current' + size;

    // highlight the pending operator
    for (let i = 0; i < operatorBtns.length; i++) {
      const isActive = operator === operatorBtns[i].dataset.operator && overwrite && !hasError;
      operatorBtns[i].classList.toggle('active', isActive);
    }
  }

  // Actions 
  function clearAll() {
    current = '0';
    previousValue = null;
    operator = null;
    overwrite = false;
    expression = '';
    hasError = false;
    update();
  }

  function showError() {
    hasError = true;
    current = '0';
    previousValue = null;
    operator = null;
    overwrite = true;
    expression = 'Cannot divide by zero';
    update();
  }

  function inputNumber(digit) {
    if (hasError) clearAll();

    if (overwrite) {
      current = digit;
      overwrite = false;
      if (operator === null) expression = '';
    } else if (current === '0') {
      current = digit;
    } else if (current === '-0') {
      current = '-' + digit;
    } else if (digitCount(current) < MAX_DIGITS) {
      current += digit;
    }
    update();
  }

  function inputDecimal() {
    if (hasError) clearAll();

    if (overwrite) {
      current = '0.';
      overwrite = false;
      if (operator === null) expression = '';
    } else if (current.indexOf('.') === -1) {
      current += '.';
    }
    update();
  }

  function chooseOperator(op) {
    if (hasError) return;

    // chain: 5 + 3 + ... works out 5 + 3 first
    if (operator !== null && !overwrite) {
      const result = compute(previousValue, current, operator);
      if (result === null) return showError();
      current = result;
    }

    operator = op;
    previousValue = current;
    overwrite = true;
    expression = format(previousValue) + ' ' + symbols[op];
    update();
  }

  function equals() {
    if (hasError || operator === null) return;

    const left = previousValue;
    const result = compute(left, current, operator);
    if (result === null) return showError();

    expression = format(left) + ' ' + symbols[operator] + ' ' + format(current);
    current = result;
    previousValue = null;
    operator = null;
    overwrite = true;
    update();
  }

  function percent() {
    if (hasError) return;
    current = round(parseFloat(current) / 100);
    overwrite = true;
    update();
  }

  function negate() {
    if (hasError) return;

    if (overwrite && operator !== null) {
      // user pressed +/- right after an operator: start a negative number
      current = '-0';
      overwrite = false;
    } else if (current !== '0') {
      current = current.charAt(0) === '-' ? current.slice(1) : '-' + current;
    }
    update();
  }

  function backspace() {
    if (hasError) return clearAll();
    if (overwrite) return;

    current = current.slice(0, -1);
    if (current === '' || current === '-') current = '0';
    update();
  }

  // ---------- Button clicks ----------
  keys.addEventListener('click', function (e) {
    const btn = e.target.closest('button');
    if (!btn) return;

    if (btn.dataset.number !== undefined) inputNumber(btn.dataset.number);
    else if (btn.dataset.operator) chooseOperator(btn.dataset.operator);
    else if (btn.classList.contains('decimal')) inputDecimal();
    else if (btn.classList.contains('equals')) equals();
    else if (btn.classList.contains('clear')) clearAll();
    else if (btn.classList.contains('negate')) negate();
    else if (btn.classList.contains('percent')) percent();
  });

  backspaceBtn.addEventListener('click', backspace);

  // ---------- Keyboard ----------
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;

    if (k.length === 1 && k >= '0' && k <= '9') {
      inputNumber(k);
    } else if (k === '.' || k === ',') {
      inputDecimal();
    } else if (k.length === 1 && '+-*/'.indexOf(k) !== -1) {
      e.preventDefault();
      chooseOperator(k);
    } else if (k === 'Enter' || k === '=') {
      e.preventDefault();
      equals();
    } else if (k === 'Backspace') {
      backspace();
    } else if (k === 'Escape') {
      clearAll();
    } else if (k === '%') {
      percent();
    }
  });

  // Theme toggle 
  function setTheme(theme) {
    calculator.classList.remove('dark', 'light');
    calculator.classList.add(theme);
    try { localStorage.setItem('calc-theme', theme); } catch (err) {}

    // colour the phone's status bar to match
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#131417' : '#eceef3');
  }

  themeToggle.addEventListener('click', function () {
    setTheme(calculator.classList.contains('dark') ? 'light' : 'dark');
  });

  try {
    const saved = localStorage.getItem('calc-theme');
    if (saved === 'dark' || saved === 'light') setTheme(saved);
  } catch (err) {}

  // offline / install support 
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  update();
})();

/* ===========================
   CALCX — Calculator Logic
   =========================== */

class Calculator {
  constructor() {
    this.display     = document.getElementById('display');
    this.history     = document.getElementById('history');
    this.current     = '0';
    this.previous    = '';
    this.operator    = null;
    this.shouldReset = false;
    this.expression  = '';

    this.init();
  }

  init() {
    // Button click listeners
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const value  = btn.dataset.value;

        switch (action) {
          case 'number':   this.inputNumber(value); break;
          case 'operator': this.inputOperator(value); break;
          case 'equals':   this.calculate(); break;
          case 'clear':    this.clear(); break;
          case 'sign':     this.toggleSign(); break;
          case 'percent':  this.percent(); break;
          case 'decimal':  this.inputDecimal(); break;
        }

        this.updateDisplay();
        this.flashBtn(btn);
      });
    });

    // Keyboard support
    document.addEventListener('keydown', e => this.handleKey(e));
  }

  handleKey(e) {
    const map = {
      '0':'0','1':'1','2':'2','3':'3','4':'4',
      '5':'5','6':'6','7':'7','8':'8','9':'9',
      '+':'+','-':'−','*':'×','/':'÷',
      'Enter':'=','=':'=','Backspace':'back',
      'Escape':'AC','.':'.','%':'%'
    };
    const action = map[e.key];
    if (!action) return;
    e.preventDefault();

    if ('0123456789'.includes(action)) { this.inputNumber(action); this.flashKey(action); }
    else if (['+','−','×','÷'].includes(action)) { this.inputOperator(action); this.flashKey(action); }
    else if (action === '=') { this.calculate(); this.flashKey('='); }
    else if (action === 'back') { this.backspace(); this.flashKey('back'); }
    else if (action === 'AC') { this.clear(); this.flashKey('AC'); }
    else if (action === '.') { this.inputDecimal(); this.flashKey('.'); }
    else if (action === '%') { this.percent(); this.flashKey('%'); }

    this.updateDisplay();
  }

  flashKey(key) {
    const map = { '+':'+','−':'−','×':'×','÷':'÷','=':'=','.':'.','back':'back','AC':'clear' };
    document.querySelectorAll('.btn').forEach(btn => {
      if (btn.dataset.value === key || btn.dataset.action === map[key]) {
        btn.classList.add('keypress');
        setTimeout(() => btn.classList.remove('keypress'), 200);
      }
    });
  }

  flashBtn(btn) {
    btn.classList.add('keypress');
    setTimeout(() => btn.classList.remove('keypress'), 200);
  }

  inputNumber(val) {
    if (this.shouldReset) {
      this.current = val;
      this.shouldReset = false;
    } else {
      this.current = this.current === '0' ? val : (this.current.length < 12 ? this.current + val : this.current);
    }
  }

  inputOperator(op) {
    if (this.operator && !this.shouldReset) {
      this.calculate(true);
    }
    this.previous = this.current;
    this.operator = op;
    this.expression = `${this.current} ${op}`;
    this.shouldReset = true;

    // Highlight active operator
    document.querySelectorAll('.btn.op').forEach(b => {
      b.classList.toggle('active', b.dataset.value === op);
    });
  }

  calculate(chain = false) {
    if (!this.operator || !this.previous) return;

    const a = parseFloat(this.previous);
    const b = parseFloat(this.current);
    let result;

    switch (this.operator) {
      case '+': result = a + b; break;
      case '−': result = a - b; break;
      case '×': result = a * b; break;
      case '÷': result = b === 0 ? 'Error' : a / b; break;
      default: return;
    }

    // Build history string
    if (!chain) {
      this.expression = `${this.previous} ${this.operator} ${this.current} =`;
      this.history.textContent = this.expression;
    }

    // Format result
    if (result !== 'Error') {
      result = parseFloat(result.toPrecision(12));
      result = parseFloat(result.toFixed(10));
    }

    this.current = String(result);
    this.operator = null;
    this.shouldReset = !chain;
    if (!chain) this.previous = '';

    // Pulse animation
    if (!chain) {
      this.display.classList.remove('pulse');
      void this.display.offsetWidth;
      this.display.classList.add('pulse');
      setTimeout(() => this.display.classList.remove('pulse'), 300);

      // Remove operator highlights
      document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
    }
  }

  clear() {
    this.current     = '0';
    this.previous    = '';
    this.operator    = null;
    this.shouldReset = false;
    this.expression  = '';
    this.history.textContent = '0';
    document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  }

  backspace() {
    if (this.shouldReset) return;
    this.current = this.current.length > 1 ? this.current.slice(0, -1) : '0';
  }

  toggleSign() {
    if (this.current === '0') return;
    this.current = this.current.startsWith('-')
      ? this.current.slice(1)
      : '-' + this.current;
  }

  percent() {
    const val = parseFloat(this.current);
    if (isNaN(val)) return;
    this.current = String(this.previous && this.operator
      ? (parseFloat(this.previous) * val / 100)
      : val / 100);
  }

  inputDecimal() {
    if (this.shouldReset) {
      this.current = '0.';
      this.shouldReset = false;
      return;
    }
    if (!this.current.includes('.')) {
      this.current += '.';
    }
  }

  updateDisplay() {
    // Adjust font size based on length
    const len = this.current.length;
    this.display.classList.remove('long', 'xlong');
    if (len > 12) this.display.classList.add('xlong');
    else if (len > 8) this.display.classList.add('long');

    // Format number for display
    let displayVal = this.current;
    if (displayVal !== 'Error' && !displayVal.endsWith('.') && !isNaN(displayVal)) {
      const num = parseFloat(displayVal);
      if (!displayVal.includes('.') && Math.abs(num) < 1e12) {
        displayVal = num.toLocaleString('en-US');
      }
    }

    this.display.textContent = displayVal;

    // Update AC/C label
    const clearBtn = document.querySelector('[data-action="clear"]');
    clearBtn.textContent = (this.current !== '0' || this.previous || this.operator) ? 'C' : 'AC';

    // Update history if operator is active
    if (this.operator && this.shouldReset) {
      this.history.textContent = this.expression;
    } else if (!this.operator && this.previous === '') {
      this.history.textContent = '';
    }
  }
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', () => new Calculator());

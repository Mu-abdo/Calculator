// custom.js
const display = document.getElementById('display');

/* ==== وظائف الأزرار الأساسية ==== */
function appendNumber(num) {
  // لو الشاشة فيها "0" أو "خطأ" استبدلها بالرقم، غير كده أضف الرقم
  if (display.textContent === "0" || display.textContent === "خطأ") {
        display.textContent = String(num);
  } else {
        display.textContent += String(num);
  }
}

function appendOperator(op) {
  let current = display.textContent;

  // لو آخر حرف هو operator، استبدله بالـ operator الجديد
  if (/[+\-*/]$/.test(current)) {
    current = current.slice(0, -1) + op;
  } else {
    current += op;
  }

  display.textContent = current;
}

function appendDot() {
  let current = display.textContent;
  // نجلب آخر رقم (بعد آخر operator) ونتأكد مش فيه نقطة بالفعل
  const lastNumber = current.split(/[+\-*/]/).pop();
  if (!lastNumber.includes('.')) {
    display.textContent += '.';
  }
}

function clearDisplay() {
  display.textContent = "0";
}

function deleteLast() {
  let current = display.textContent;
  if (current.length > 1) {
    display.textContent = current.slice(0, -1);
  } else {
    display.textContent = "0";
  }
}

/* ==== حساب النتيجة بدون eval ==== */
function calculateResult() {
  let expression = display.textContent;

  // شيل آخر operator أو نقطة لو موجودة
  if (/[+\-*/.]$/.test(expression)) {
    expression = expression.slice(0, -1);
  }

  // لو التعبير فاضي بعد التنظيف
  if (!expression) {
    display.textContent = "0";
    return;
  }

  // لو بدأ بـ - (رقم سالب) نعالجها بإضافة صفر قدامها عشان التوكينز تمشي مظبوط
  if (expression[0] === '-') {
    expression = '0' + expression;
  }

  // قطع النص لتوكينز أرقام و operators
  const tokens = expression.match(/(\d+(\.\d+)?|[+\-*/])/g);
  if (!tokens) {
    showError();
    return;
  }

  // معالجة الضرب والقسمة أولًا
  try {
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] === '*' || tokens[i] === '/') {
        const left = parseFloat(tokens[i - 1]);
        const right = parseFloat(tokens[i + 1]);

        if (isNaN(left) || isNaN(right)) throw new Error("Invalid numbers");

        if (tokens[i] === '/' && right === 0) throw new Error("Division by zero");

        const calc = tokens[i] === '*' ? left * right : left / right;
        // استبدال الثلاثة توكينز بالنتيجة
        tokens.splice(i - 1, 3, String(calc));
        i--; // عدّل المؤشر عشان نعيد الفحص بعد التعديل
      }
    }

    // الآن نجري عمليات الجمع والطرح من اليسار لليمين
    let result = parseFloat(tokens[0]);
    for (let i = 1; i < tokens.length; i += 2) {
      const operator = tokens[i];
      const num = parseFloat(tokens[i + 1]);
      if (operator === '+') result += num;
      else if (operator === '-') result -= num;
      else throw new Error("Unexpected token");
    }

    // تحقق من النتيجة وصياغتها
    if (!isFinite(result) || isNaN(result)) {
      showError();
      return;
    }

    display.textContent = formatResult(result);

  } catch (err) {
    showError();
  }
}

/* ==== مساعدات ==== */
function showError() {
  display.textContent = "خطأ";
  setTimeout(() => display.textContent = "0", 1500);
}

function formatResult(n) {
  // لو عدد صحيح رجعه مثل ما هو، وإلا رجّع بعدد عشري محدود من الأماكن مع حذف الأصفار الزائدة
  if (Number.isInteger(n)) return String(n);
  // نعرض حتى 10 أرقام عشرية كحد أقصى، ونقص الأصفار الختامية
  return parseFloat(n.toFixed(10)).toString();
}

(() => {
  "use strict";

  const pspForm = document.getElementById("psp-form");
  const pspInput = document.getElementById("psp-input");
  const pspField = document.getElementById("psp-field");
  const pspError = document.getElementById("psp-error");
  const pspAnswer = document.getElementById("psp-answer");
  const pspResult = document.getElementById("psp-result");
  const pspMeta = document.getElementById("psp-meta");

  const smallerForm = document.getElementById("smaller-form");
  const nInput = document.getElementById("n-input");
  const arrayInput = document.getElementById("array-input");
  const nField = document.getElementById("n-field");
  const arrayField = document.getElementById("array-field");
  const smallerError = document.getElementById("smaller-error");
  const smallerAnswer = document.getElementById("smaller-answer");
  const smallerResult = document.getElementById("smaller-result");
  const smallerMeta = document.getElementById("smaller-meta");

  const PSP_EXAMPLE = "())(()";
  const SMALLER_EXAMPLE = {
    count: "10",
    array: "1 2 3 2 1 4 2 5 3 1"
  };

  function plural(number, one, few, many) {
    const lastTwo = Math.abs(number) % 100;
    const last = lastTwo % 10;

    if (last === 1 && lastTwo !== 11) return one;
    if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
    return many;
  }

  function pulse(answer) {
    answer.classList.remove("is-updated");
    void answer.offsetWidth;
    answer.classList.add("is-updated");
  }

  function setPlaceholder(answer, valueEl, metaEl) {
    answer.classList.remove("is-updated");
    valueEl.textContent = "—";
    valueEl.classList.add("is-placeholder");
    if (metaEl) metaEl.textContent = "—";
  }

  function setPspError(message) {
    pspField.classList.add("has-error");
    pspInput.setAttribute("aria-invalid", "true");
    pspError.textContent = message;
    setPlaceholder(pspAnswer, pspResult, pspMeta);
  }

  function clearPspError() {
    pspField.classList.remove("has-error");
    pspInput.removeAttribute("aria-invalid");
    pspError.textContent = "";
  }

  function solvePsp(rawValue, { animate = true } = {}) {
    const sequence = rawValue.replace(/\s+/g, "");

    if (!sequence) {
      setPspError("Введите строку из круглых скобок.");
      return;
    }

    if (!/^[()]+$/.test(sequence)) {
      setPspError("Оставьте только символы «(» и «)».");
      return;
    }

    let open = 0;
    let extraClosing = 0;

    for (const char of sequence) {
      if (char === "(") {
        open += 1;
      } else if (open > 0) {
        open -= 1;
      } else {
        extraClosing += 1;
      }
    }

    const removals = open + extraClosing;
    const lengthLabel = `${sequence.length} ${plural(sequence.length, "символ", "символа", "символов")}`;

    clearPspError();
    pspResult.textContent = String(removals);
    pspResult.classList.remove("is-placeholder");
    pspMeta.textContent = lengthLabel;

    if (animate) pulse(pspAnswer);
  }

  function setSmallerError(message, field, input) {
    clearSmallerError();
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
    smallerError.textContent = message;
    setPlaceholder(smallerAnswer, smallerResult, smallerMeta);
  }

  function clearSmallerError() {
    nField.classList.remove("has-error");
    arrayField.classList.remove("has-error");
    nInput.removeAttribute("aria-invalid");
    arrayInput.removeAttribute("aria-invalid");
    smallerError.textContent = "";
  }

  function solveSmaller({ animate = true } = {}) {
    const countRaw = nInput.value.trim();

    if (!/^\d+$/.test(countRaw)) {
      setSmallerError("N должно быть целым числом от 0.", nField, nInput);
      return;
    }

    const count = Number(countRaw);

    if (!Number.isSafeInteger(count)) {
      setSmallerError("N слишком велико.", nField, nInput);
      return;
    }

    const arrayRaw = arrayInput.value.trim();
    const tokens = arrayRaw ? arrayRaw.split(/[\s,]+/).filter(Boolean) : [];
    const values = [];

    for (const token of tokens) {
      if (!/^[+-]?\d+$/.test(token)) {
        setSmallerError("В массиве должны быть целые числа.", arrayField, arrayInput);
        return;
      }

      const value = Number(token);

      if (!Number.isSafeInteger(value)) {
        setSmallerError("Одно из чисел массива слишком велико.", arrayField, arrayInput);
        return;
      }

      values.push(value);
    }

    if (values.length !== count) {
      const actual = `${values.length} ${plural(values.length, "число", "числа", "чисел")}`;
      setSmallerError(`В массиве ${actual}, а N = ${count}.`, arrayField, arrayInput);
      return;
    }

    const answers = new Array(count).fill(-1);
    const stack = [];

    for (let index = count - 1; index >= 0; index -= 1) {
      while (stack.length > 0 && values[stack[stack.length - 1]] >= values[index]) {
        stack.pop();
      }

      if (stack.length > 0) {
        answers[index] = stack[stack.length - 1];
      }

      stack.push(index);
    }

    clearSmallerError();
    smallerResult.textContent = answers.length > 0 ? answers.join(" ") : "—";
    smallerResult.classList.toggle("is-placeholder", answers.length === 0);
    smallerMeta.textContent = `N = ${count}`;

    if (animate && answers.length > 0) pulse(smallerAnswer);
  }

  function resetPspPreview() {
    clearPspError();
    setPlaceholder(pspAnswer, pspResult, pspMeta);
  }

  function resetSmallerPreview() {
    clearSmallerError();
    setPlaceholder(smallerAnswer, smallerResult, smallerMeta);
  }

  pspForm.addEventListener("submit", (event) => {
    event.preventDefault();
    solvePsp(pspInput.value);
  });

  pspInput.addEventListener("input", resetPspPreview);

  smallerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    solveSmaller();
  });

  [nInput, arrayInput].forEach((input) => {
    input.addEventListener("input", resetSmallerPreview);
  });

  document.querySelectorAll("[data-example]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.example === "psp") {
        pspInput.value = PSP_EXAMPLE;
        solvePsp(PSP_EXAMPLE);
      } else {
        nInput.value = SMALLER_EXAMPLE.count;
        arrayInput.value = SMALLER_EXAMPLE.array;
        solveSmaller();
      }
    });
  });

  solvePsp(pspInput.value, { animate: false });
  solveSmaller({ animate: false });
})();

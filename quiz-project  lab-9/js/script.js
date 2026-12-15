// 1. Хранение вопросов как объектов с текстом, вариантами и индексом правильного ответа
const questions = [
  {
    text: "Какой метод DOM используется для поиска первого элемента по CSS-селектору?",
    options: [
      "document.getElementById()",
      "document.querySelector()",
      "document.querySelectorAll()",
      "document.getElementsByClassName()"
    ],
    correctIndex: 1,
    explanation: "Верно! querySelector() возвращает первый элемент, соответствующий указанному CSS-селектору."
  },
  {
    text: "Какое событие срабатывает при нажатии на кнопку в браузере?",
    options: [
      "onchange",
      "onmouseover",
      "onclick",
      "onload"
    ],
    correctIndex: 2,
    explanation: "Правильно! Событие click (onclick) отслеживает клик пользователя по элементу."
  },
  {
    text: "Как правильно добавить CSS-класс элементу через JavaScript?",
    options: [
      "element.classList.add('active')",
      "element.className.push('active')",
      "element.style.addClass('active')",
      "element.setClass('active')"
    ],
    correctIndex: 0,
    explanation: "Точно! Свойство classList предоставляет удобный метод add() для добавления классов."
  },
  {
    text: "Что вернёт выражение typeof null в JavaScript?",
    options: [
      "'null'",
      "'undefined'",
      "'object'",
      "'boolean'"
    ],
    correctIndex: 2,
    explanation: "Да, это известная историческая особенность языка JavaScript — typeof null возвращает 'object'."
  },
  {
    text: "Какой метод предотвращает стандартное поведение браузера при событии (например, отправку формы)?",
    options: [
      "event.stopPropagation()",
      "event.preventDefault()",
      "event.cancelBubble()",
      "event.returnFalse()"
    ],
    correctIndex: 1,
    explanation: "Отлично! preventDefault() отменяет действие браузера по умолчанию."
  }
];

// Переменные состояния приложения
let currentQuestionIndex = 0;
let score = 0;
let isAnswered = false; // Флаг блокировки повторного выбора и начисления баллов

// Элементы DOM
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const questionCounter = document.getElementById("question-counter");
const progressFill = document.getElementById("progress-fill");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackBox = document.getElementById("feedback-box");
const nextBtn = document.getElementById("next-btn");
const restartBtn = document.getElementById("restart-btn");
const liveScore = document.getElementById("live-score");
const livePercent = document.getElementById("live-percent");

const letters = ["A", "B", "C", "D"];

// Отрисовка текущего вопроса
function renderQuestion() {
  isAnswered = false;
  const currentQ = questions[currentQuestionIndex];

  // Обновляем индикатор номера и прогресс-бар
  questionCounter.textContent = `Вопрос ${currentQuestionIndex + 1} из ${questions.length}`;
  const progressPercent = Math.round((currentQuestionIndex / questions.length) * 100);
  progressFill.style.width = `${progressPercent}%`;
  livePercent.textContent = `${progressPercent}%`;

  // Текст вопроса
  questionText.textContent = currentQ.text;

  // Скрываем старую обратную связь
  feedbackBox.className = "feedback-box";
  feedbackBox.textContent = "";

  // Меняем текст кнопки на последнем вопросе
  nextBtn.textContent = currentQuestionIndex === questions.length - 1
    ? "Завершить тест ✓"
    : "Далее →";

  // Очищаем и создаем кнопки вариантов ответа
  optionsContainer.innerHTML = "";
  currentQ.options.forEach((optionText, index) => {
    const button = document.createElement("button");
    button.className = "option-btn";
    button.innerHTML = `<span class="option-letter">${letters[index]}</span> <span>${optionText}</span>`;
    button.addEventListener("click", () => handleSelectOption(index, button));
    optionsContainer.appendChild(button);
  });
}

// Обработка выбора варианта ответа
function handleSelectOption(selectedIndex, selectedButton) {
  // Блокируем повторный выбор и двойное начисление баллов
  if (isAnswered) return;
  isAnswered = true;

  const currentQ = questions[currentQuestionIndex];
  const allButtons = optionsContainer.querySelectorAll(".option-btn");

  // Блокируем все кнопки вариантов
  allButtons.forEach((btn) => (btn.disabled = true));

  if (selectedIndex === currentQ.correctIndex) {
    score++;
    selectedButton.classList.add("correct");
    showFeedback("success", `✅ ${currentQ.explanation}`);
  } else {
    selectedButton.classList.add("wrong");
    // Подсвечиваем правильный ответ
    allButtons[currentQ.correctIndex].classList.add("correct");
    showFeedback(
      "error",
      `❌ Неверно. Правильный ответ: «${currentQ.options[currentQ.correctIndex]}».`
    );
  }

  // Обновляем верхний счетчик баллов
  liveScore.textContent = `${score} из ${questions.length}`;
}

// Показ сообщений обратной связи
function showFeedback(type, message) {
  feedbackBox.className = `feedback-box show ${type}`;
  feedbackBox.textContent = message;
}

// Переход к следующему вопросу
nextBtn.addEventListener("click", () => {
  // Проверка данных: не разрешать переход без ответа
  if (!isAnswered) {
    showFeedback("warning", "⚠️ Пожалуйста, выберите один из вариантов ответа перед переходом дальше.");
    return;
  }

  currentQuestionIndex++;

  if (currentQuestionIndex < questions.length) {
    renderQuestion();
  } else {
    showResults();
  }
});

// Показ итогового экрана
function showResults() {
  quizScreen.style.display = "none";
  resultScreen.style.display = "block";
  livePercent.textContent = "100%";

  const percent = Math.round((score / questions.length) * 100);
  document.getElementById("final-percent").textContent = `${percent}%`;
  document.getElementById("result-summary").textContent =
    `Вы правильно ответили на ${score} из ${questions.length} вопросов.`;

  const resultTitle = document.getElementById("result-title");
  if (percent === 100) {
    resultTitle.textContent = "Идеальный результат! 🎉";
  } else if (percent >= 60) {
    resultTitle.textContent = "Хороший результат! 👍";
  } else {
    resultTitle.textContent = "Стоит повторить материал 📚";
  }
}

// Корректный сброс состояния при повторном прохождении
restartBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  isAnswered = false;

  liveScore.textContent = `0 из ${questions.length}`;
  livePercent.textContent = "0%";

  resultScreen.style.display = "none";
  quizScreen.style.display = "block";
  renderQuestion();
});

// Запуск викторины при загрузке страницы
renderQuestion();

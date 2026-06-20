(function () {
  // ---------- QUIZ DATA ----------
  const QUIZ_DATA = [
    {
      question: "What is the capital of France?",
      options: ["Berlin", "Madrid", "Paris", "Rome"],
      correct: 2, // index 0-based
    },
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correct: 1,
    },
    {
      question: "What is the largest ocean on Earth?",
      options: ["Atlantic", "Indian", "Arctic", "Pacific"],
      correct: 3,
    },
    {
      question: "Who wrote 'Hamlet'?",
      options: ["Dickens", "Shakespeare", "Hemingway", "Tolkien"],
      correct: 1,
    },
    {
      question: "What is the speed of light approximately?",
      options: ["300,000 km/s", "150,000 km/s", "500,000 km/s", "100,000 km/s"],
      correct: 0,
    },
    {
      question: "Which element has the chemical symbol 'O'?",
      options: ["Oxygen", "Gold", "Osmium", "Oganesson"],
      correct: 0,
    },
    {
      question: "What year did the Titanic sink?",
      options: ["1905", "1912", "1921", "1898"],
      correct: 1,
    },
    {
      question: "Which country has the most population?",
      options: ["India", "USA", "Indonesia", "China"],
      correct: 0,
    },
    {
      question: "What is the smallest prime number?",
      options: ["0", "1", "2", "3"],
      correct: 2,
    },
    {
      question: "Which animal is known as the 'King of the Jungle'?",
      options: ["Tiger", "Lion", "Elephant", "Gorilla"],
      correct: 1,
    },
  ];

  // ---------- STATE ----------
  let questions = [];
  let currentIndex = 0;
  let score = { correct: 0, wrong: 0, unanswered: 0 };
  let timer = 30;
  let timerInterval = null;
  let isAnswered = false;
  let isQuizEnded = false;

  // DOM refs
  const questionText = document.getElementById("questionText");
  const optionsContainer = document.getElementById("optionsContainer");
  const timerDisplay = document.getElementById("timerDisplay");
  const progressFill = document.getElementById("progressFill");
  const questionCounter = document.getElementById("questionCounter");
  const correctCount = document.getElementById("correctCount");
  const wrongCount = document.getElementById("wrongCount");
  const unansweredCount = document.getElementById("unansweredCount");
  const scorePercent = document.getElementById("scorePercent");
  const quizCard = document.getElementById("quizCard");
  const resultCard = document.getElementById("resultCard");
  const restartBtn = document.getElementById("restartBtn");
  const restartFromResult = document.getElementById("restartFromResult");

  // result fields
  const rCorrect = document.getElementById("rCorrect");
  const rWrong = document.getElementById("rWrong");
  const rUnanswered = document.getElementById("rUnanswered");
  const rPercent = document.getElementById("rPercent");
  const resultTitle = document.getElementById("resultTitle");
  const resultMessage = document.getElementById("resultMessage");
  const resultIcon = document.getElementById("resultIcon");

  // ---------- HELPERS ----------
  function shuffleArray(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  // shuffle questions & options (deep copy)
  function buildShuffledQuestions() {
    const shuffled = QUIZ_DATA.map((q) => {
      // copy options and shuffle
      const opts = [...q.options];
      const correctAnswer = q.options[q.correct];
      const shuffledOpts = shuffleArray(opts);
      const newCorrectIndex = shuffledOpts.indexOf(correctAnswer);
      return {
        question: q.question,
        options: shuffledOpts,
        correct: newCorrectIndex,
      };
    });
    return shuffleArray(shuffled);
  }

  // reset everything
  function resetGame() {
    // kill timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    // reset state
    questions = buildShuffledQuestions();
    currentIndex = 0;
    score = { correct: 0, wrong: 0, unanswered: 0 };
    timer = 30;
    isAnswered = false;
    isQuizEnded = false;
    timerDisplay.textContent = "30";
    // show quiz card, hide result
    quizCard.classList.remove("hidden");
    resultCard.classList.add("hidden");
    // update UI
    updateScoreDisplay();
    loadQuestion();
  }

  // load question by index
  function loadQuestion() {
    if (isQuizEnded) return;
    if (currentIndex >= questions.length) {
      endQuiz();
      return;
    }

    // reset answer flag and timer
    isAnswered = false;
    const q = questions[currentIndex];
    questionText.textContent = q.question;
    // build options with keyboard data attributes
    optionsContainer.innerHTML = "";
    q.options.forEach((opt, idx) => {
      const btn = document.createElement("button");
      btn.className = `option-btn w-full text-left px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-all duration-200 flex items-center gap-3 text-white font-medium`;
      btn.setAttribute("data-opt-index", idx);
      btn.setAttribute("data-key", idx + 1);
      btn.innerHTML = `<span class="inline-block w-7 h-7 rounded-full bg-white/10 text-center leading-7 text-sm font-bold">${String.fromCharCode(65 + idx)}</span> ${opt}`;
      btn.addEventListener("click", () => handleOptionClick(idx));
      optionsContainer.appendChild(btn);
    });

    // update progress
    updateProgress();
    // start timer
    startTimer();
  }

  function updateProgress() {
    const total = questions.length;
    const pct = total > 0 ? (currentIndex / total) * 100 : 0;
    progressFill.style.width = Math.min(pct, 100) + "%";
    questionCounter.textContent = `${currentIndex + 1} / ${total}`;
  }

  function updateScoreDisplay() {
    correctCount.textContent = score.correct;
    wrongCount.textContent = score.wrong;
    unansweredCount.textContent = score.unanswered;
    const total = score.correct + score.wrong + score.unanswered;
    const pct = total > 0 ? Math.round((score.correct / total) * 100) : 0;
    scorePercent.textContent = pct + "%";
  }

  // ---------- TIMER ----------
  function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timer = 30;
    timerDisplay.textContent = timer;
    timerInterval = setInterval(() => {
      timer -= 1;
      timerDisplay.textContent = timer;
      if (timer <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        // time out → unanswered
        if (!isAnswered && !isQuizEnded) {
          // mark unanswered
          score.unanswered += 1;
          updateScoreDisplay();
          // show correct answer
          const q = questions[currentIndex];
          const btns = optionsContainer.querySelectorAll(".option-btn");
          btns.forEach((btn, idx) => {
            btn.disabled = true;
            if (idx === q.correct) {
              btn.classList.add("show-correct");
            }
          });
          isAnswered = true;
          // after 1s go next
          setTimeout(() => {
            if (!isQuizEnded) {
              currentIndex++;
              loadQuestion();
            }
          }, 1000);
        }
      }
    }, 1000);
  }

  // ---------- ANSWER LOGIC ----------
  function handleOptionClick(selectedIdx) {
    if (isAnswered || isQuizEnded) return;
    const q = questions[currentIndex];
    const btns = optionsContainer.querySelectorAll(".option-btn");
    // disable all buttons
    btns.forEach((btn) => (btn.disabled = true));
    isAnswered = true;
    // stop timer
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }

    // check answer
    const isCorrect = selectedIdx === q.correct;
    if (isCorrect) {
      score.correct += 1;
      btns[selectedIdx].classList.add("correct-highlight");
    } else {
      score.wrong += 1;
      btns[selectedIdx].classList.add("wrong-highlight");
      // show correct answer
      btns[q.correct].classList.add("show-correct");
    }
    updateScoreDisplay();

    // after 1s next
    setTimeout(() => {
      if (!isQuizEnded) {
        currentIndex++;
        loadQuestion();
      }
    }, 1000);
  }

  // ---------- END QUIZ ----------
  function endQuiz() {
    isQuizEnded = true;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    // hide quiz, show result
    quizCard.classList.add("hidden");
    resultCard.classList.remove("hidden");
    // fill result data
    const total = score.correct + score.wrong + score.unanswered;
    const pct = total > 0 ? Math.round((score.correct / total) * 100) : 0;
    rCorrect.textContent = score.correct;
    rWrong.textContent = score.wrong;
    rUnanswered.textContent = score.unanswered;
    rPercent.textContent = pct + "%";

    // message & icon
    let title, msg, icon;
    if (pct >= 90) {
      title = "🏆 Excellent!";
      msg = "Outstanding performance!";
      icon = "🏆";
    } else if (pct >= 70) {
      title = "🎉 Great Job!";
      msg = "You really know your stuff!";
      icon = "🎉";
    } else if (pct >= 50) {
      title = "👍 Good Effort!";
      msg = "Keep learning, you're on track!";
      icon = "👍";
    } else {
      title = "📚 Keep Practicing!";
      msg = "Review and try again!";
      icon = "📚";
    }
    resultTitle.textContent = title;
    resultMessage.textContent = msg;
    resultIcon.textContent = icon;
    // animate result
    resultCard.classList.add("fade-enter");
    setTimeout(() => resultCard.classList.remove("fade-enter"), 400);
  }

  // ---------- RESTART ----------
  function restartQuiz() {
    resetGame();
    // also shuffle again inside resetGame
  }

  // ---------- KEYBOARD SUPPORT ----------
  document.addEventListener("keydown", (e) => {
    if (isQuizEnded) return;
    const key = e.key;
    if (key >= "1" && key <= "4") {
      const idx = parseInt(key) - 1;
      const btns = optionsContainer.querySelectorAll(".option-btn");
      if (btns[idx] && !btns[idx].disabled) {
        btns[idx].click();
      }
    }
    if (key === "r" || key === "R") {
      restartQuiz();
    }
  });

  // ---------- EVENT LISTENERS ----------
  restartBtn.addEventListener("click", restartQuiz);
  restartFromResult.addEventListener("click", restartQuiz);

  // ---------- INIT ----------
  resetGame();

  // optional: prevent page refresh loss (simple warning)
  window.addEventListener("beforeunload", (e) => {
    if (!isQuizEnded) {
      e.preventDefault();
      e.returnValue = "Your quiz progress will be lost.";
    }
  });
})();

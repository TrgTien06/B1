document.addEventListener('DOMContentLoaded', () => {
    // Check if questions are loaded
    if (typeof quizQuestions === 'undefined' || quizQuestions.length === 0) {
        document.getElementById('question-text').innerText = "Lỗi: Không tìm thấy dữ liệu câu hỏi.";
        return;
    }

    // State
    let selectedPart = '1-A'; // Default part
    let activeQuestions = getQuestionsByPart(selectedPart);
    let currentQuestionIndex = 0;
    let userAnswers = new Array(activeQuestions.length).fill(null);
    let isReviewMode = false;

    // DOM Elements
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultScreen = document.getElementById('result-screen');
    
    const startBtn = document.getElementById('start-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const resetQBtn = document.getElementById('reset-q-btn');
    const submitBtn = document.getElementById('submit-btn');
    const restartBtn = document.getElementById('restart-btn');
    const homeBtn = document.getElementById('home-btn');
    const reviewBtn = document.getElementById('review-btn');
    
    const partCards = document.querySelectorAll('.part-card');
    const questionContainer = document.querySelector('.question-container');
    const activePartBadge = document.getElementById('active-part-badge');
    const readingContainer = document.getElementById('reading-container');
    const signContainer = document.getElementById('sign-container');
    const optionsContainer = document.getElementById('options-container');
    const writingContainer = document.getElementById('writing-container');
    
    const questionText = document.getElementById('question-text');
    const currentQNum = document.getElementById('current-q-num');
    const totalQNum = document.getElementById('total-q-num');
    const currentScoreDisplay = document.getElementById('current-score');
    const progressBar = document.getElementById('progress-bar');
    
    // Quick Select & Question Grid Modal Elements
    const quickQSelect = document.getElementById('quick-q-select');
    const openQGridBtn = document.getElementById('open-q-grid-btn');
    const closeQGridBtn = document.getElementById('close-q-grid-btn');
    const questionGridModal = document.getElementById('question-grid-modal');
    const questionGrid = document.getElementById('question-grid');
    const jumpQInput = document.getElementById('jump-q-input');
    const jumpQBtn = document.getElementById('jump-q-btn');

    // Writing Elements
    const originalSentenceText = document.getElementById('original-sentence-text');
    const keywordBadge = document.getElementById('keyword-badge');
    const prefixText = document.getElementById('prefix-text');
    const suffixText = document.getElementById('suffix-text');
    const writingInput = document.getElementById('writing-input');
    const checkWritingBtn = document.getElementById('check-writing-btn');
    const revealWritingBtn = document.getElementById('reveal-writing-btn');
    const writingFeedback = document.getElementById('writing-feedback');

    // Listening Fill Elements
    const listeningFillContainer = document.getElementById('listening-fill-container');
    const listeningFillInput = document.getElementById('listening-fill-input');
    const checkListeningFillBtn = document.getElementById('check-listening-fill-btn');
    const revealListeningFillBtn = document.getElementById('reveal-listening-fill-btn');
    const listeningFillFeedback = document.getElementById('listening-fill-feedback');
    
    const finalScoreDisplay = document.getElementById('final-score');
    const finalTotalDisplay = document.getElementById('final-total');
    const resultMessage = document.getElementById('result-message');

    // Part Selection Logic
    partCards.forEach(card => {
        card.addEventListener('click', () => {
            partCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedPart = card.dataset.part;
        });
    });

    // Event Listeners
    startBtn.addEventListener('click', startQuiz);
    prevBtn.addEventListener('click', showPrevQuestion);
    nextBtn.addEventListener('click', showNextQuestion);
    if (resetQBtn) resetQBtn.addEventListener('click', resetCurrentQuestion);
    submitBtn.addEventListener('click', showResults);
    restartBtn.addEventListener('click', restartQuiz);
    if (homeBtn) homeBtn.addEventListener('click', goHome);
    reviewBtn.addEventListener('click', enterReviewMode);

    // Clickable Logo -> Home Navigation
    const clickableLogos = document.querySelectorAll('.clickable-logo');
    clickableLogos.forEach(logo => {
        logo.addEventListener('click', goHome);
    });

    quickQSelect.addEventListener('change', (e) => {
        const targetIndex = parseInt(e.target.value, 10);
        if (!isNaN(targetIndex) && targetIndex >= 0 && targetIndex < activeQuestions.length) {
            loadQuestion(targetIndex);
        }
    });

    openQGridBtn.addEventListener('click', openQuestionGridModal);
    closeQGridBtn.addEventListener('click', closeQuestionGridModal);
    questionGridModal.addEventListener('click', (e) => {
        if (e.target === questionGridModal) {
            closeQuestionGridModal();
        }
    });

    jumpQBtn.addEventListener('click', handleJumpInput);
    jumpQInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            handleJumpInput();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !questionGridModal.classList.contains('hidden')) {
            closeQuestionGridModal();
            return;
        }

        // Arrow navigation only when inside quiz screen
        if (!quizScreen.classList.contains('active')) return;

        // Ignore if grid modal is open
        if (!questionGridModal.classList.contains('hidden')) return;

        // Ignore if user is currently typing inside an input or textarea
        const activeTagName = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
        if (activeTagName === 'input' || activeTagName === 'textarea') return;

        if (e.key === 'ArrowRight') {
            e.preventDefault();
            showNextQuestion();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            showPrevQuestion();
        }
    });

    checkWritingBtn.addEventListener('click', () => {
        checkWritingAnswer();
        writingInput.blur();
    });
    revealWritingBtn.addEventListener('click', () => {
        revealWritingAnswer();
        writingInput.blur();
    });
    writingInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            checkWritingAnswer();
            writingInput.blur();
        }
    });

    checkListeningFillBtn.addEventListener('click', () => {
        checkListeningFillAnswer();
        listeningFillInput.blur();
    });
    revealListeningFillBtn.addEventListener('click', () => {
        revealListeningFillAnswer();
        listeningFillInput.blur();
    });
    listeningFillInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            checkListeningFillAnswer();
            listeningFillInput.blur();
        }
    });

    // Functions
    function getQuestionsByPart(part) {
        if (part === '1-A') {
            return typeof quizQuestionsPartA !== 'undefined' ? quizQuestionsPartA : quizQuestions.filter(q => q.part === '1-A');
        } else if (part === '1-B') {
            return typeof quizQuestionsPartB !== 'undefined' ? quizQuestionsPartB : quizQuestions.filter(q => q.part === '1-B');
        } else if (part === '1-ALL') {
            const pA = typeof quizQuestionsPartA !== 'undefined' ? quizQuestionsPartA : [];
            const pB = typeof quizQuestionsPartB !== 'undefined' ? quizQuestionsPartB : [];
            return [...pA, ...pB];
        } else if (part === '2-READING') {
            return typeof quizQuestionsReading !== 'undefined' ? quizQuestionsReading : quizQuestions.filter(q => q.part === '2-READING');
        } else if (part === '2-CLOZE') {
            return typeof quizQuestionsCloze !== 'undefined' ? quizQuestionsCloze : quizQuestions.filter(q => q.part === '2-CLOZE');
        } else if (part === '2-WRITING') {
            return typeof quizQuestionsWriting !== 'undefined' ? quizQuestionsWriting : quizQuestions.filter(q => q.part === 'WRITING');
        } else if (part === '3-LISTENING') {
            return typeof quizQuestionsListening !== 'undefined' ? quizQuestionsListening : quizQuestions.filter(q => q.part === '3-LISTENING');
        } else {
            return quizQuestions;
        }
    }

    function switchScreen(screenToHide, screenToShow) {
        screenToHide.classList.remove('active');
        screenToShow.classList.add('active');
    }

    function startQuiz() {
        activeQuestions = getQuestionsByPart(selectedPart);
        currentQuestionIndex = 0;
        userAnswers = new Array(activeQuestions.length).fill(null);
        isReviewMode = false;

        totalQNum.textContent = activeQuestions.length;
        finalTotalDisplay.textContent = activeQuestions.length;

        // Update Part badge in quiz header
        if (selectedPart === '1-A') {
            activePartBadge.textContent = 'Phần 1-A. Incomplete';
        } else if (selectedPart === '1-B') {
            activePartBadge.textContent = 'Phần 1-B. Signs';
        } else if (selectedPart === '1-ALL') {
            activePartBadge.textContent = 'Toàn bộ Phần 1';
        } else if (selectedPart === '2-READING') {
            activePartBadge.textContent = 'Phần 2-A. Reading';
        } else if (selectedPart === '2-CLOZE') {
            activePartBadge.textContent = 'Phần 2-B. Cloze Text';
        } else if (selectedPart === '2-WRITING') {
            activePartBadge.textContent = 'Phần 2-C. Writing';
        } else if (selectedPart === '3-LISTENING') {
            activePartBadge.textContent = 'Phần 3. Listening';
        } else {
            activePartBadge.textContent = 'Tất cả phần';
        }

        populateQuickSelectOptions();
        switchScreen(startScreen, quizScreen);
        loadQuestion(0);
    }

    function populateQuickSelectOptions() {
        quickQSelect.innerHTML = '';
        activeQuestions.forEach((q, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = `Câu ${index + 1} (Mã #${q.id})`;
            quickQSelect.appendChild(option);
        });
    }

    function formatClozePassage(q) {
        if (!q || !q.passage) return '';
        if (q.part !== '2-CLOZE' && !q.passage.includes('_____')) return q.passage;

        // Find all questions belonging to this same Cloze passage
        const passageQuestions = activeQuestions.filter(item => 
            (q.textTitle && item.textTitle === q.textTitle) || item.passage === q.passage
        );
        
        let formattedText = q.passage;

        passageQuestions.forEach(pQ => {
            const pQIndex = activeQuestions.indexOf(pQ);
            const ansIndex = userAnswers[pQIndex];
            
            // Extract blank number from pQ.question, e.g. "1. Chọn từ phù hợp cho chỗ trống (1):" or "(1)"
            const match = pQ.question.match(/\((\d+)\)/);
            if (!match) return;
            const blankNum = match[1];

            const blankPattern = new RegExp(`\\(${blankNum}\\)\\s*_____`, 'g');

            if (ansIndex !== null && ansIndex !== undefined) {
                const userWord = pQ.options[ansIndex] ? pQ.options[ansIndex].replace(/^[A-D]\.\s*/, '').trim() : '';
                const correctWord = pQ.options[pQ.correct] ? pQ.options[pQ.correct].replace(/^[A-D]\.\s*/, '').trim() : '';

                if (ansIndex === pQ.correct) {
                    formattedText = formattedText.replace(blankPattern, `(${blankNum}) <span class="cloze-highlight correct">${correctWord}</span>`);
                } else {
                    formattedText = formattedText.replace(blankPattern, `(${blankNum}) <span class="cloze-highlight incorrect">${userWord}</span> <span class="cloze-highlight correct">(${correctWord})</span>`);
                }
            }
        });

        return formattedText;
    }

    function loadQuestion(index) {
        if (autoAdvanceTimeout) clearTimeout(autoAdvanceTimeout);
        currentQuestionIndex = index;
        const q = activeQuestions[index];
        
        // Update header & quick select
        currentQNum.textContent = index + 1;
        quickQSelect.value = index;
        updateProgressBar();
        updateScore();

        // Check Reading / Cloze passage
        if (q.passage) {
            readingContainer.classList.remove('hidden');
            const titleHtml = q.textTitle ? `<div class="reading-title">${q.textTitle}</div>` : '';
            const passageContent = q.part === 'LISTENING-FILL' ? formatListeningFillPassage(q) : formatClozePassage(q);
            readingContainer.innerHTML = `${titleHtml}<div class="reading-passage">${passageContent}</div>`;
        } else {
            readingContainer.classList.add('hidden');
            readingContainer.innerHTML = '';
        }

        // Check question type: Multiple Choice vs Writing vs Listening Fill
        if (q.part === 'WRITING') {
            // Render Writing question UI
            signContainer.classList.add('hidden');
            optionsContainer.classList.add('hidden');
            writingContainer.classList.remove('hidden');
            listeningFillContainer.classList.add('hidden');

            questionText.innerHTML = `Câu ${q.id}: Viết lại câu giữ nguyên nghĩa với từ gợi ý.`;
            originalSentenceText.textContent = q.original;
            keywordBadge.textContent = `TỪ GỢI Ý: (${q.keyword.toUpperCase()})`;
            prefixText.textContent = q.prefix;
            suffixText.textContent = q.suffix;

            writingInput.value = userAnswers[index] ? (userAnswers[index].typed || '') : '';
            writingFeedback.className = 'writing-feedback hidden';
            writingFeedback.innerHTML = '';

            if (userAnswers[index]) {
                if (userAnswers[index].isCorrect) {
                    writingFeedback.className = 'writing-feedback success';
                    writingFeedback.innerHTML = `✓ Chính xác! Đáp án mực xanh: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
                } else {
                    writingFeedback.className = 'writing-feedback error';
                    writingFeedback.innerHTML = `✗ Đáp án mực xanh: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
                }
            }
        } else if (q.part === 'LISTENING-FILL') {
            // Render Listening Fill-in-the-blank UI
            signContainer.classList.add('hidden');
            optionsContainer.classList.add('hidden');
            writingContainer.classList.add('hidden');
            listeningFillContainer.classList.remove('hidden');

            // Layout: Reading passage -> Question text -> Listening Fill input (BELOW)
            questionContainer.appendChild(readingContainer);
            questionContainer.appendChild(questionText);
            questionContainer.appendChild(listeningFillContainer);

            questionText.innerHTML = `Câu ${q.id}: ${q.question}`;

            listeningFillInput.value = userAnswers[index] ? (userAnswers[index].typed || '') : '';
            listeningFillFeedback.className = 'writing-feedback hidden';
            listeningFillFeedback.innerHTML = '';

            if (userAnswers[index]) {
                if (userAnswers[index].isCorrect) {
                    listeningFillFeedback.className = 'writing-feedback success';
                    listeningFillFeedback.innerHTML = `✓ Chính xác! Đáp án: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
                } else {
                    listeningFillFeedback.className = 'writing-feedback error';
                    listeningFillFeedback.innerHTML = `✗ Chưa đúng. Đáp án: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
                }
            }
        } else {
            // Render Multiple Choice question UI
            writingContainer.classList.add('hidden');
            listeningFillContainer.classList.add('hidden');
            optionsContainer.classList.remove('hidden');

            // Strictly position options:
            // ONLY Part 1-B (Signs) has options ABOVE the sign image.
            // ALL other parts have options BELOW the question text and reading passage.
            if (q.part === '1-B' && (q.image || q.sign)) {
                questionContainer.appendChild(readingContainer);
                questionContainer.appendChild(questionText);
                questionContainer.appendChild(optionsContainer);
                questionContainer.appendChild(signContainer);

                signContainer.classList.remove('hidden');
                let contentHtml = '';
                
                if (q.image) {
                    contentHtml += `<img src="${q.image}" alt="Biển báo câu ${q.id}" class="sign-image" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='block';" />`;
                }
                
                if (q.sign) {
                    const styleClass = q.signStyle || 'notice';
                    const hideStyle = q.image ? 'style="display:none;"' : '';
                    contentHtml += `
                        <div class="sign-board ${styleClass}" ${hideStyle}>
                            <div>${q.sign.replace(/\n/g, '<br>')}</div>
                        </div>
                    `;
                }
                
                signContainer.innerHTML = contentHtml;
            } else {
                // Layout for ALL OTHER PARTS: Reading passage -> Question text -> Options (BELOW question)
                questionContainer.appendChild(readingContainer);
                questionContainer.appendChild(signContainer);
                questionContainer.appendChild(questionText);
                questionContainer.appendChild(optionsContainer);
                questionContainer.appendChild(writingContainer);

                signContainer.classList.add('hidden');
                signContainer.innerHTML = '';
            }
            
            // Update question text
            questionText.innerHTML = `Câu ${q.id}: ${q.question}`;
            
            // Render options
            optionsContainer.innerHTML = '';
            const letters = ['A', 'B', 'C', 'D'];
            
            q.options.forEach((optionText, i) => {
                const optDiv = document.createElement('div');
                optDiv.className = 'option';
                
                // Check if already answered in normal mode
                if (!isReviewMode && userAnswers[index] !== null) {
                    if (i === q.correct) {
                        optDiv.classList.add('correct');
                    } else if (userAnswers[index] === i) {
                        optDiv.classList.add('incorrect');
                    }
                }

                // If in review mode, show correct/incorrect
                if (isReviewMode) {
                    if (i === q.correct) {
                        optDiv.classList.add('correct');
                    } else if (userAnswers[index] === i && i !== q.correct) {
                        optDiv.classList.add('incorrect');
                    }
                } else if (userAnswers[index] === null) {
                    optDiv.addEventListener('click', () => selectOption(i));
                }
                
                optDiv.innerHTML = `
                    <div class="option-letter">${letters[i]}</div>
                    <div class="option-text">${optionText}</div>
                `;
                optionsContainer.appendChild(optDiv);
            });
        }

        // Update buttons
        prevBtn.disabled = index === 0;
        
        if (index === activeQuestions.length - 1) {
            nextBtn.classList.add('hidden');
            if (!isReviewMode) {
                submitBtn.classList.remove('hidden');
            }
        } else {
            nextBtn.classList.remove('hidden');
            submitBtn.classList.add('hidden');
        }

        // Refresh grid modal if open
        if (!questionGridModal.classList.contains('hidden')) {
            renderQuestionGrid();
        }
    }

    function openQuestionGridModal() {
        renderQuestionGrid();
        questionGridModal.classList.remove('hidden');
        jumpQInput.focus();
    }

    function closeQuestionGridModal() {
        questionGridModal.classList.add('hidden');
    }

    function renderQuestionGrid() {
        questionGrid.innerHTML = '';
        activeQuestions.forEach((q, i) => {
            const btn = document.createElement('button');
            btn.className = 'q-grid-btn';
            
            if (i === currentQuestionIndex) {
                btn.classList.add('current');
            }

            if (userAnswers[i] !== null) {
                if (q.part === 'WRITING' || q.part === 'LISTENING-FILL') {
                    if (userAnswers[i].isCorrect) {
                        btn.classList.add('correct');
                    } else {
                        btn.classList.add('incorrect');
                    }
                } else {
                    if (userAnswers[i] === q.correct) {
                        btn.classList.add('correct');
                    } else {
                        btn.classList.add('incorrect');
                    }
                }
            }

            btn.innerHTML = `
                <span class="q-num">${i + 1}</span>
                <span class="q-subid">#${q.id}</span>
            `;

            btn.addEventListener('click', () => {
                loadQuestion(i);
                closeQuestionGridModal();
            });

            questionGrid.appendChild(btn);
        });
    }

    function handleJumpInput() {
        const valStr = jumpQInput.value.trim();
        if (!valStr) return;

        const val = parseInt(valStr, 10);
        if (isNaN(val)) return;

        let targetIndex = -1;

        // 1. Check if user entered an ordinal index (1 to activeQuestions.length)
        if (val >= 1 && val <= activeQuestions.length) {
            targetIndex = val - 1;
        } else {
            // 2. Search by Question ID (e.g. 105, 37, 68)
            targetIndex = activeQuestions.findIndex(q => q.id === val);
        }

        if (targetIndex !== -1) {
            loadQuestion(targetIndex);
            closeQuestionGridModal();
            jumpQInput.value = '';
        } else {
            alert(`Không tìm thấy câu hỏi ${val} trong phần làm bài hiện tại.`);
        }
    }

    function normalizeText(text) {
        return text.toLowerCase().trim().replace(/\s+/g, ' ').replace(/['’]/g, "'");
    }

    function checkWritingAnswer() {
        const q = activeQuestions[currentQuestionIndex];
        const userTyped = writingInput.value.trim();
        if (!userTyped) return;

        const normalizedTyped = normalizeText(userTyped);
        const validAnswers = q.acceptableAnswers.map(a => normalizeText(a));

        const isCorrect = validAnswers.includes(normalizedTyped);
        userAnswers[currentQuestionIndex] = {
            typed: userTyped,
            isCorrect: isCorrect
        };

        if (isCorrect) {
            writingFeedback.className = 'writing-feedback success';
            writingFeedback.innerHTML = `✓ Chính xác! Đáp án mực xanh: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
        } else {
            writingFeedback.className = 'writing-feedback error';
            writingFeedback.innerHTML = `✗ Chưa đúng. Đáp án viết tay mực xanh: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
        }

        updateScore();
        writingInput.blur();
    }

    function revealWritingAnswer() {
        const q = activeQuestions[currentQuestionIndex];
        writingFeedback.className = 'writing-feedback success';
        writingFeedback.innerHTML = `💡 Đáp án mẫu viết tay mực xanh: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
        writingInput.blur();
    }

    function checkListeningFillAnswer() {
        const q = activeQuestions[currentQuestionIndex];
        const userTyped = listeningFillInput.value.trim();
        if (!userTyped) return;

        const normalizedTyped = normalizeText(userTyped);
        const validAnswers = q.acceptableAnswers.map(a => normalizeText(a));

        const isCorrect = validAnswers.includes(normalizedTyped);
        userAnswers[currentQuestionIndex] = {
            typed: userTyped,
            isCorrect: isCorrect
        };

        if (isCorrect) {
            listeningFillFeedback.className = 'writing-feedback success';
            listeningFillFeedback.innerHTML = `✓ Chính xác! Đáp án: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
        } else {
            listeningFillFeedback.className = 'writing-feedback error';
            listeningFillFeedback.innerHTML = `✗ Chưa đúng. Đáp án: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;
        }

        // Refresh passage to highlight the filled-in answer
        if (q.passage) {
            const titleHtml = q.textTitle ? `<div class="reading-title">${q.textTitle}</div>` : '';
            const passageContent = formatListeningFillPassage(q);
            readingContainer.innerHTML = `${titleHtml}<div class="reading-passage">${passageContent}</div>`;
        }

        updateScore();
        listeningFillInput.blur();
    }

    function revealListeningFillAnswer() {
        const q = activeQuestions[currentQuestionIndex];
        listeningFillFeedback.className = 'writing-feedback success';
        listeningFillFeedback.innerHTML = `💡 Đáp án: <span class="correct-answer-highlight">${q.correctAnswer}</span>`;

        // Also fill passage with the correct answer
        userAnswers[currentQuestionIndex] = {
            typed: q.correctAnswer,
            isCorrect: true
        };
        if (q.passage) {
            const titleHtml = q.textTitle ? `<div class="reading-title">${q.textTitle}</div>` : '';
            const passageContent = formatListeningFillPassage(q);
            readingContainer.innerHTML = `${titleHtml}<div class="reading-passage">${passageContent}</div>`;
        }
    }

    function formatListeningFillPassage(q) {
        if (!q.passage) return '';
        let text = q.passage;

        // Get question number from question text, e.g. "1. Điền từ..." -> 1
        const qNumMatch = q.question.match(/^(\d+)\./); 
        const qNum = qNumMatch ? qNumMatch[1] : null;

        // Get all questions from same text
        const sameTextQs = activeQuestions.filter(aq => aq.textTitle === q.textTitle && aq.part === 'LISTENING-FILL');

        sameTextQs.forEach(tq => {
            const numMatch = tq.question.match(/^(\d+)\./);
            const num = numMatch ? numMatch[1] : null;
            if (!num) return;

            const idx = activeQuestions.indexOf(tq);
            const ans = userAnswers[idx];

            if (ans && ans.typed) {
                const cssClass = ans.isCorrect ? 'correct' : 'incorrect';
                const replacement = `<span class="cloze-highlight ${cssClass}">(${num}) ${ans.typed}</span>`;
                text = text.replace(`(${num}) _____`, replacement);
            }
        });

        return text.replace(/\n/g, '<br>');
    }

    let autoAdvanceTimeout = null;

    function selectOption(optionIndex) {
        if (isReviewMode) return;
        if (userAnswers[currentQuestionIndex] !== null) return;
        
        userAnswers[currentQuestionIndex] = optionIndex;
        const q = activeQuestions[currentQuestionIndex];
        
        // Update UI
        const options = optionsContainer.querySelectorAll('.option');
        
        if (optionIndex === q.correct) {
            options[optionIndex].classList.add('correct');
        } else {
            options[optionIndex].classList.add('incorrect');
            options[q.correct].classList.add('correct');
        }
        
        updateScore();

        // Immediately refresh passage highlights for Cloze questions
        if (q.passage) {
            const titleHtml = q.textTitle ? `<div class="reading-title">${q.textTitle}</div>` : '';
            const passageContent = formatClozePassage(q);
            readingContainer.innerHTML = `${titleHtml}<div class="reading-passage">${passageContent}</div>`;
        }
        
        // Fast auto-advance (350ms) if not the last question
        if (currentQuestionIndex < activeQuestions.length - 1) {
            if (autoAdvanceTimeout) clearTimeout(autoAdvanceTimeout);
            autoAdvanceTimeout = setTimeout(showNextQuestion, 350);
        } else {
            submitBtn.classList.remove('hidden');
            nextBtn.classList.add('hidden');
        }
    }

    function showPrevQuestion() {
        if (autoAdvanceTimeout) clearTimeout(autoAdvanceTimeout);
        if (currentQuestionIndex > 0) {
            loadQuestion(currentQuestionIndex - 1);
        }
    }

    function showNextQuestion() {
        if (autoAdvanceTimeout) clearTimeout(autoAdvanceTimeout);
        if (currentQuestionIndex < activeQuestions.length - 1) {
            loadQuestion(currentQuestionIndex + 1);
        }
    }

    function calculateScore() {
        let score = 0;
        userAnswers.forEach((ans, index) => {
            const q = activeQuestions[index];
            if (q.part === 'WRITING' || q.part === 'LISTENING-FILL') {
                if (ans && ans.isCorrect) score++;
            } else {
                if (ans === q.correct) score++;
            }
        });
        return score;
    }

    function updateScore() {
        currentScoreDisplay.textContent = calculateScore();
    }

    function updateProgressBar() {
        const progress = ((currentQuestionIndex + 1) / activeQuestions.length) * 100;
        progressBar.style.width = `${progress}%`;
    }

    function showResults() {
        const score = calculateScore();
        finalScoreDisplay.textContent = score;
        finalTotalDisplay.textContent = activeQuestions.length;
        
        const percent = score / activeQuestions.length;
        if (percent >= 0.8) {
            resultMessage.textContent = "Tuyệt vời! Bạn nắm bài rất vững.";
        } else if (percent >= 0.5) {
            resultMessage.textContent = "Khá tốt! Nhưng vẫn cần ôn tập thêm.";
        } else {
            resultMessage.textContent = "Bạn cần cố gắng nhiều hơn nữa.";
        }
        
        switchScreen(quizScreen, resultScreen);
    }

    function restartQuiz() {
        userAnswers.fill(null);
        currentQuestionIndex = 0;
        isReviewMode = false;
        switchScreen(resultScreen, quizScreen);
        loadQuestion(0);
    }

    function resetCurrentQuestion() {
        if (!confirm('Bạn có chắc muốn làm lại tất cả câu hỏi? Toàn bộ câu trả lời sẽ bị xoá.')) return;
        userAnswers.fill(null);
        currentQuestionIndex = 0;
        isReviewMode = false;
        updateScore();
        loadQuestion(0);
        if (!questionGridModal.classList.contains('hidden')) {
            renderQuestionGrid();
        }
    }

    function goHome() {
        switchScreen(resultScreen, startScreen);
        switchScreen(quizScreen, startScreen);
    }

    function enterReviewMode() {
        isReviewMode = true;
        switchScreen(resultScreen, quizScreen);
        loadQuestion(0);
        
        submitBtn.classList.add('hidden');
        if (activeQuestions.length > 1) {
            nextBtn.classList.remove('hidden');
        }
    }
});

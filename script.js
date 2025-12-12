// --- DOM Elements Selection ---
const modal = document.getElementById('productModal');
const modalImg = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalQuote = document.getElementById('modalQuote');

// Quiz & Info Elements
const modalQuiz = document.getElementById('modalQuiz');
const modalInfo = document.getElementById('modalInfo');
const quizQuestionEl = document.getElementById('quizQuestion');
const quizOptionsEl = document.getElementById('quizOptions');
const nextBtn = document.getElementById('nextBtn');
const quizResultEl = document.getElementById('quizResult');

// Candle Body Image Selection
const modalCandleBody = document.getElementById('modalCandleBody'); 

// Global Variables
let activeBox = null;
let currentCorrectAnswer = ""; 
let isQuizValidated = false; 

// --- Function called when a box is clicked ---
function openModal(element) {
    // 1. Get Data from the clicked box
    const title = element.getAttribute('data-title');
    const quote = element.getAttribute('data-quote');
    const smallImgSrc = element.getAttribute('data-img-src');
    
    // Quiz Data
    const question = element.getAttribute('data-question');
    const optionsString = element.getAttribute('data-options'); 
    const options = optionsString ? optionsString.split(',') : ['Option A', 'Option B', 'Option C'];
    
    // Correct Answer
    const correct = element.getAttribute('data-correct');
    currentCorrectAnswer = correct; 

    // Color Data
    const candleColor = element.getAttribute('data-color') || '#ff6a00';

    // --- NEW: SET THEME COLOR DYNAMICALLY ---
    // Ye line CSS variable ko update karegi, jisse pura modal us color ka ho jayega
    document.documentElement.style.setProperty('--theme-color', candleColor);
    document.body.style.overflow = 'hidden';

    // Candle Body Image
    const candleBodySrc = element.getAttribute('data-candle-body');

    // 2. Logic to change main image name
    const bigImgSrc = smallImgSrc.replace('.png', '_1.png');

    // 3. RESET MODAL STATE
    modalQuiz.style.display = 'flex';
    modalInfo.style.display = 'none';
    
    // Reset Button & Result Area
    nextBtn.style.display = 'none'; // Shuru me button hide rahega
    nextBtn.innerText = "Next"; 
    nextBtn.classList.remove('active');
    
    quizResultEl.innerHTML = ''; 
    isQuizValidated = false; 

    // 4. POPULATE QUIZ CONTENT
    quizQuestionEl.innerText = question || "Guess the scent?";
    quizOptionsEl.innerHTML = ''; 

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option'; 
        btn.innerText = opt.trim();
        
        // --- CLICK LOGIC (Auto Check) ---
        btn.onclick = function() {
            if(isQuizValidated) return;

            // 1. User click karte hi lock karo
            isQuizValidated = true;
            this.classList.add('selected'); // Temporary selection state

            // Disable all options
            const allOpts = quizOptionsEl.querySelectorAll('.quiz-option');
            allOpts.forEach(o => o.classList.add('disabled'));

            // 2. 0.5 Second Delay ke baad result dikhao
            setTimeout(() => {
                const userAnswer = this.innerText;
                
                if (userAnswer === currentCorrectAnswer) {
                    // Sahi Jawab (Green)
                    this.classList.remove('selected');
                    this.classList.add('correct'); 
                    quizResultEl.innerHTML = '<span class="success-text">Your answer is correct!</span>';
                } else {
                    // Galat Jawab (Red)
                    this.classList.remove('selected');
                    this.classList.add('wrong'); 
                    quizResultEl.innerHTML = `
                        <span class="error-text">Wrong answer!</span>
                        <div class="correct-answer-info">Correct answer is: ${currentCorrectAnswer}</div>
                    `;
                }

                // 3. Show Next Button
                nextBtn.style.display = 'block'; 
                nextBtn.classList.add('active'); 
                
            }, 500); // 0.5 second delay
        };
        quizOptionsEl.appendChild(btn);
    });

    // 5. PREPARE INFO CONTENT
    modalQuote.innerText = `"${quote}"`;
    
    const parts = title.split(' — ');
    const candleNameEl = document.querySelector('#modalTitle .candle-name');
    const locationEl = document.querySelector('#modalTitle .location');
    if (parts.length === 2) {
        candleNameEl.textContent = parts[0];
        locationEl.textContent = parts[1];
    } else {
        candleNameEl.textContent = title;
        locationEl.textContent = '';
    }
    
    modalImg.src = bigImgSrc;

    // Set Candle Body Image
    if (modalCandleBody && candleBodySrc) {
        modalCandleBody.src = candleBodySrc;
    }

    // 6. ANIMATION LOGIC (FLIP Technique)
    const smallImg = element.querySelector('img');
    const smallRect = smallImg.getBoundingClientRect();
    
    modal.style.display = 'flex'; 
    
    const bigRect = modalImg.getBoundingClientRect();

    const translateX = smallRect.left - bigRect.left + (smallRect.width / 2) - (bigRect.width / 2);
    const translateY = smallRect.top - bigRect.top + (smallRect.height / 2) - (bigRect.height / 2);
    const scale = smallRect.width / bigRect.width;

    modalImg.style.transition = 'none';
    modalImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;

    modalImg.offsetHeight; // Reflow

    requestAnimationFrame(() => {
        modal.classList.add('active'); 
        modalImg.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        modalImg.style.transform = 'translate(0, 0) scale(1)';
    });

    activeBox = element;
}

// --- BUTTON LOGIC: Go to Details ---
nextBtn.onclick = function() {
    showCandleDetails();
};

// --- Function to Switch UI from Quiz to Details ---
function showCandleDetails() {
    modalQuiz.style.display = 'none';
    modalInfo.style.display = 'block';
    modalInfo.style.animation = 'fadeIn 0.5s ease';
}

// --- Function to close the modal ---
function closeModal(event) {
    if (event && event.target !== modal && !event.target.classList.contains('close-icon')) {
        return;
    }

    document.body.style.overflow = '';
    modal.classList.remove('active'); 
    
    if (activeBox) {
            const smallImg = activeBox.querySelector('img');
            const smallRect = smallImg.getBoundingClientRect();
            const bigRect = modalImg.getBoundingClientRect();
            
            const translateX = smallRect.left - bigRect.left + (smallRect.width/2 - bigRect.width/2);
            const translateY = smallRect.top - bigRect.top + (smallRect.height/2 - bigRect.height/2);
            const scale = smallRect.width / bigRect.width;
            
            modalImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    }

    setTimeout(() => {
        modal.style.display = 'none';
        modalImg.style.transform = 'none';
    }, 300);
}
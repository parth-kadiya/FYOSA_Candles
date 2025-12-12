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
const quizResultEl = document.getElementById('quizResult'); // Result message ke liye
const modalWax = document.querySelector('#productModal .wax'); 

// Global Variables
let activeBox = null;
let currentCorrectAnswer = ""; // Sahi jawab store karne ke liye
let isQuizValidated = false; // Track karega ki check ho chuka hai ya nahi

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
    
    // NEW: Get Correct Answer
    const correct = element.getAttribute('data-correct');
    currentCorrectAnswer = correct; // Store for validation

    // Color Data
    const candleColor = element.getAttribute('data-color') || '#f5f5f5';

    // 2. Logic to change image name
    const bigImgSrc = smallImgSrc.replace('.png', '_1.png');

    // 3. RESET MODAL STATE
    modalQuiz.style.display = 'flex';
    modalInfo.style.display = 'none';
    
    // Reset Button & Result Area
    nextBtn.innerText = "Check Answer"; // Pehle Check karega
    nextBtn.disabled = true;
    nextBtn.classList.remove('active');
    
    quizResultEl.innerHTML = ''; // Purane results clear
    isQuizValidated = false; // Reset validation flag

    // 4. POPULATE QUIZ CONTENT
    quizQuestionEl.innerText = question || "Guess the scent?";
    quizOptionsEl.innerHTML = ''; 

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option'; 
        btn.innerText = opt.trim();
        
        btn.onclick = function() {
            // Agar validation ho chuka hai, to option change mat karne do
            if(isQuizValidated) return;

            // Highlight Selection
            const allOpts = quizOptionsEl.querySelectorAll('.quiz-option');
            allOpts.forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            
            // Enable Next Button
            nextBtn.disabled = false;
            nextBtn.classList.add('active');
        };
        quizOptionsEl.appendChild(btn);
    });

    // 5. PREPARE INFO CONTENT (Background me set)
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

    // --- APPLY COLOR LOGIC (3D Effect) ---
    modalWax.style.background = `linear-gradient(to right, 
        ${adjustColor(candleColor, -40)}, 
        ${candleColor} 20%, 
        ${adjustColor(candleColor, 40)} 50%, 
        ${candleColor} 80%, 
        ${adjustColor(candleColor, -40)}
    )`;
    modalWax.style.backgroundColor = candleColor; 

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

// --- MAIN LOGIC: Validate Answer / Show Details ---
nextBtn.onclick = function() {
    // 1. Agar validation ho chuka hai, to details dikhao
    if (isQuizValidated) {
        showCandleDetails();
        return;
    }

    // 2. Abhi validate karna baaki hai
    const selectedOption = document.querySelector('.quiz-option.selected');
    if (!selectedOption) return;

    const userAnswer = selectedOption.innerText;
    
    // Check: Sahi ya Galat?
    if (userAnswer === currentCorrectAnswer) {
        // CORRECT
        quizResultEl.innerHTML = '<span class="success-text">Your answer is correct!</span>';
    } else {
        // WRONG
        quizResultEl.innerHTML = `
            <span class="error-text">Wrong answer!</span>
            <div class="correct-answer-info">Correct answer is: ${currentCorrectAnswer}</div>
        `;
    }

    // Button ka text aur kaam badal do
    nextBtn.innerText = "Continue";
    isQuizValidated = true; // Flag true, taaki agli baar click pe details dikhe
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

// --- HELPER FUNCTION: Adjust Color Brightness ---
function adjustColor(color, percent) {
    var num = parseInt(color.replace("#",""),16),
    amt = Math.round(2.55 * percent),
    R = (num >> 16) + amt,
    B = (num >> 8 & 0x00FF) + amt,
    G = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R<255?R<1?0:R:255)*0x10000 + (B<255?B<1?0:B:255)*0x100 + (G<255?G<1?0:G:255)).toString(16).slice(1);
}
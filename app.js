// State management
let historyData = JSON.parse(localStorage.getItem('lungGadgetHistory')) || [];

// DOM Elements
const tabs = document.querySelectorAll('.tab-btn');
const contents = document.querySelectorAll('.tab-content');

// --- Tab Switching Logic ---
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Remove active class from all tabs and contents
        tabs.forEach(t => t.classList.remove('active'));
        contents.forEach(c => c.classList.add('hidden'));

        // Add active class to clicked tab and corresponding content
        tab.classList.add('active');
        const targetId = tab.getAttribute('data-target');
        document.getElementById(targetId).classList.remove('hidden');

        // If history tab is clicked, re-render
        if(targetId === 'history-section') {
            renderHistory();
        }
    });
});

// --- Utility: Get Current Date String ---
function getCurrentDateString() {
    const now = new Date();
    return `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

// --- Utility: Save to History ---
function saveToHistory(record) {
    record.date = getCurrentDateString();
    // Add to beginning of array
    historyData.unshift(record);
    // Keep only last 50 records
    if(historyData.length > 50) historyData.pop();
    localStorage.setItem('lungGadgetHistory', JSON.stringify(historyData));
}


// --- 1. ACT Calculator ---
const actForm = document.getElementById('act-form');
actForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get values
    const q1 = parseInt(document.querySelector('input[name="act1"]:checked').value);
    const q2 = parseInt(document.querySelector('input[name="act2"]:checked').value);
    const q3 = parseInt(document.querySelector('input[name="act3"]:checked').value);
    const q4 = parseInt(document.querySelector('input[name="act4"]:checked').value);
    const q5 = parseInt(document.querySelector('input[name="act5"]:checked').value);
    
    const totalScore = q1 + q2 + q3 + q4 + q5;
    
    // Display result
    const scoreSpan = document.getElementById('act-score');
    const adviceP = document.getElementById('act-advice');
    
    scoreSpan.textContent = totalScore;
    
    let adviceText = "";
    let colorClass = "";
    
    if (totalScore === 25) {
        adviceText = "您的氣喘已達到「完全控制」，請繼續保持，並按時回診喔！";
        colorClass = "text-green-600";
    } else if (totalScore >= 20) {
        adviceText = "您的氣喘控制「良好」，請繼續遵從醫囑用藥，定期追蹤。";
        colorClass = "text-blue-600";
    } else {
        adviceText = "您的氣喘「控制不佳」，請務必盡快回診，與高醫師討論是否需要調整藥物。";
        colorClass = "text-red-600";
    }
    
    adviceP.textContent = adviceText;
    adviceP.className = `text-lg font-bold mt-2 ${colorClass}`;
    
    document.getElementById('act-result').classList.remove('hidden');

    // Save to history
    saveToHistory({
        type: 'ACT',
        score: totalScore,
        details: `${totalScore} 分`
    });
});


// --- 2. PEFR Calculator ---
const pefrForm = document.getElementById('pefr-form');
pefrForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const age = parseInt(document.getElementById('age').value);
    const height = parseFloat(document.getElementById('height').value);
    const actualPefr = parseFloat(document.getElementById('actual-pefr').value);
    
    let predictedPefr = 0;
    
    if (gender === 'male') {
        predictedPefr = (3.89 * height) - (2.95 * age) + 43.59;
    } else {
        predictedPefr = (4.10 * height) - (1.61 * age) - 173.55;
    }
    
    // Ensure predicted is not negative or zero
    if (predictedPefr <= 0) predictedPefr = 1;
    
    const percentPredicted = (actualPefr / predictedPefr) * 100;
    
    // Display results
    document.getElementById('pefr-predicted').textContent = predictedPefr.toFixed(1);
    const percentEl = document.getElementById('pefr-percent');
    percentEl.textContent = percentPredicted.toFixed(1);
    
    // Color coding for percentage (>80% Green, 50-80% Yellow/Orange, <50% Red)
    const container = document.getElementById('pefr-percent-container');
    if (percentPredicted >= 80) {
        container.className = "text-3xl font-bold text-green-600";
    } else if (percentPredicted >= 50) {
        container.className = "text-3xl font-bold text-orange-500";
    } else {
        container.className = "text-3xl font-bold text-red-600";
    }
    
    document.getElementById('pefr-result').classList.remove('hidden');

    // Save to history
    saveToHistory({
        type: 'PEFR',
        score: percentPredicted.toFixed(1),
        details: `${percentPredicted.toFixed(1)}% (預測:${predictedPefr.toFixed(0)})`
    });
});


// --- 3. PEF Variability Calculator ---
const varForm = document.getElementById('var-form');
varForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const maxPef = parseFloat(document.getElementById('pef-max').value);
    const minPef = parseFloat(document.getElementById('pef-min').value);
    
    if (maxPef <= 0) {
        alert("最高 PEF 必須大於 0");
        return;
    }
    
    if (minPef > maxPef) {
        alert("最低 PEF 不應大於最高 PEF");
        return;
    }
    
    const variability = ((maxPef - minPef) / maxPef) * 100;
    
    const varPercentEl = document.getElementById('var-percent');
    varPercentEl.textContent = variability.toFixed(1);
    
    const varAdvice = document.getElementById('var-advice');
    if (variability > 20) {
        varAdvice.textContent = "變異率大於 20%，顯示氣喘可能控制不佳，請留意症狀並回診。";
        varPercentEl.className = "text-4xl text-red-600";
    } else {
        varAdvice.textContent = "變異率在正常範圍內。";
        varPercentEl.className = "text-4xl text-green-600";
    }
    
    document.getElementById('var-result').classList.remove('hidden');

    // Save to history
    saveToHistory({
        type: 'VAR',
        score: variability.toFixed(1),
        details: `${variability.toFixed(1)}%`
    });
});


// --- COPD symptom scores ---
const caatItems = [
    {
        title: '咳嗽',
        low: '我從不咳嗽。',
        high: '我一直在咳嗽。'
    },
    {
        title: '痰',
        low: '我胸腔裡一點痰也沒有。',
        high: '我胸腔裡有很多痰（黏液）。'
    },
    {
        title: '胸悶',
        low: '我完全不覺得胸悶。',
        high: '我的胸悶很嚴重。'
    },
    {
        title: '上坡或爬樓梯時喘',
        low: '走上坡或爬一層樓梯時，我不會喘。',
        high: '走上坡或爬一層樓梯時，我非常喘。'
    },
    {
        title: '居家活動',
        low: '在家做日常活動時，我不受限制。',
        high: '在家做日常活動時，我受到很大限制。'
    },
    {
        title: '外出的信心',
        low: '即使有肺病，我仍有信心出門。',
        high: '肺病讓我對出門完全沒信心。'
    },
    {
        title: '睡眠',
        low: '我睡得很安穩。',
        high: '肺病讓我睡不安穩。'
    },
    {
        title: '體力',
        low: '我覺得精力十分充沛。',
        high: '我覺得完全沒有精力。'
    }
];

document.getElementById('caat-questions').innerHTML = caatItems.map(({ title, low, high }, index) => {
    const question = index + 1;
    const choices = Array.from({ length: 6 }, (_, score) => `
        <label class="caat-choice">
            <input type="radio" name="caat-${question}" value="${score}" required>
            <span>${score}</span>
        </label>`
    ).join('');

    return `
        <fieldset class="caat-question" aria-describedby="caat-${question}-low caat-${question}-high">
            <legend>第 ${question} 題 · ${title}</legend>
            <div class="caat-scale">
                <p id="caat-${question}-low" class="caat-anchor caat-anchor-low"><strong>0 分</strong> ${low}</p>
                <p id="caat-${question}-high" class="caat-anchor caat-anchor-high"><strong>5 分</strong> ${high}</p>
                <div class="caat-options">${choices}</div>
            </div>
        </fieldset>`;
}).join('');

function bindCopdScore(id, type, unit, calculateScore) {
    const form = document.getElementById(`${id}-form`);
    const result = document.getElementById(`${id}-result`);
    const scoreText = document.getElementById(`${id}-score`);

    form.addEventListener('change', () => {
        result.hidden = true;
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const score = calculateScore(new FormData(form));

        scoreText.textContent = score;
        result.hidden = false;
        result.querySelector('h3').focus();
        saveToHistory({ type, score, details: `${score} ${unit}` });
    });
}

bindCopdScore('caat', 'CAAT', '分', (answers) => (
    caatItems.reduce((total, _, index) => total + Number(answers.get(`caat-${index + 1}`)), 0)
));
bindCopdScore('mmrc', 'MMRC', '級', (answers) => Number(answers.get('mmrc')));


// --- History Rendering ---
function renderHistory() {
    const tbody = document.getElementById('history-table-body');
    const noMsg = document.getElementById('no-history-msg');
    
    tbody.innerHTML = '';
    
    if (historyData.length === 0) {
        noMsg.classList.remove('hidden');
        tbody.parentElement.classList.add('hidden');
        return;
    }
    
    noMsg.classList.add('hidden');
    tbody.parentElement.classList.remove('hidden');
    
    historyData.forEach(record => {
        const tr = document.createElement('tr');
        tr.className = "border-b border-brand-100/50 hover:bg-brand-50/50 transition-colors";
        
        let actCol = '-';
        let pefrCol = '-';
        let varCol = '-';
        const caatCol = record.type === 'CAAT' ? `${Number(record.score)} 分` : '-';
        const mmrcCol = record.type === 'MMRC' ? `${Number(record.score)} 級` : '-';
        
        if (record.type === 'ACT') actCol = `<span class="font-bold text-blue-700">${record.details}</span>`;
        if (record.type === 'PEFR') {
            const num = parseFloat(record.score);
            let color = num >= 80 ? 'text-green-600' : (num >= 50 ? 'text-orange-500' : 'text-red-600');
            pefrCol = `<span class="font-bold ${color}">${record.details}</span>`;
        }
        if (record.type === 'VAR') {
            const num = parseFloat(record.score);
            let color = num > 20 ? 'text-red-600' : 'text-green-600';
            varCol = `<span class="font-bold ${color}">${record.details}</span>`;
        }
        
        tr.innerHTML = `
            <td class="p-3 text-sm text-gray-600">${record.date}</td>
            <td class="p-3">${actCol}</td>
            <td class="p-3">${pefrCol}</td>
            <td class="p-3">${varCol}</td>
            <td class="p-3">${caatCol}</td>
            <td class="p-3">${mmrcCol}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Clear History
document.getElementById('clear-history-btn').addEventListener('click', () => {
    if (confirm("確定要清除所有歷史紀錄嗎？")) {
        historyData = [];
        localStorage.removeItem('lungGadgetHistory');
        renderHistory();
    }
});

// Initialize History on load
renderHistory();

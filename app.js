// Questionnaire Data
const surveyElements = [
    { id: 'a', text: '清晰的事业发展前景' },
    { id: 'b', text: '享受目前的工作' },
    { id: 'c', text: '不错的薪酬' },
    { id: 'd', text: '晋升机会' },
    { id: 'e', text: '个人被表扬' },
    { id: 'f', text: '满足感' },
    { id: 'g', text: '挑战性' },
    { id: 'h', text: '个人自我提升' },
    { id: 'i', text: '工作环境' },
    { id: 'j', text: '独立及伸缩性' }
];

let currentStep = 0;
const totalSteps = 8;
const formData = {};
const STORAGE_KEY = 'survey_submissions';

// Initial check for storage
if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
}

// Initialize Lucide icons
lucide.createIcons();

// DOM Elements
const steps = document.querySelectorAll('.step');
const progressBar = document.getElementById('progressBar');
const currentStepText = document.getElementById('currentStepText');

function updateProgress() {
    const progress = (currentStep / totalSteps) * 100;
    progressBar.style.width = `${progress}%`;
    if (currentStepText) {
        currentStepText.textContent = Math.min(currentStep, totalSteps);
    }
}

function showStep(stepIndex) {
    steps.forEach((step, index) => {
        step.classList.toggle('active', index === stepIndex);
    });
    window.scrollTo(0, 0);
    updateProgress();
}

function nextStep() {
    if (currentStep < totalSteps) {
        currentStep++;
        showStep(currentStep);
    }
}

function prevStep() {
    if (currentStep > 0) {
        currentStep--;
        showStep(currentStep);
    }
}

// Render Step 2: Rating List
function renderRatingList() {
    const container = document.getElementById('ratingList');
    if (!container) return;
    
    container.innerHTML = surveyElements.map(el => `
        <div class="rating-item">
            <label>${el.text}</label>
            <div class="rating-options">
                ${[1, 2, 3, 4, 5].map(num => `
                    <label class="rating-opt">
                        <input type="radio" name="rating_${el.id}" value="${num}">
                        <div class="circle">${num}</div>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('') + `
        <div class="rating-item">
            <label><strong>总体而言，你对目前工作的评价如何？</strong></label>
            <div class="rating-options">
                ${[1, 2, 3, 4, 5].map(num => `
                    <label class="rating-opt">
                        <input type="radio" name="rating_overall" value="${num}">
                        <div class="circle">${num}</div>
                    </label>
                `).join('')}
            </div>
        </div>
    `;
}

// Render Step 3: Multi-Select
function renderTopThree() {
    const container = document.getElementById('topThreeSelection');
    if (!container) return;

    container.innerHTML = surveyElements.map(el => `
        <div class="select-card" onclick="toggleSelect(this, '${el.id}')">
            <div class="check-box"></div>
            <span>${el.text}</span>
            <input type="checkbox" name="top3" value="${el.id}" style="display:none;">
        </div>
    `).join('');
}

function toggleSelect(card, id) {
    const checkbox = card.querySelector('input');
    const selectedCount = document.querySelectorAll('input[name="top3"]:checked').length;

    if (!checkbox.checked && selectedCount >= 3) {
        return;
    }

    checkbox.checked = !checkbox.checked;
    card.classList.toggle('selected', checkbox.checked);
}

// Add Summary Generation Logic
function generateSummary() {
    collectFormData();
    const container = document.getElementById('summaryContent');
    if (!container) return;

    const houseMap = { rent: '租房', buy_small: '自购 (<1000sqft)', buy_large: '自购 (1000-3000sqft)', bungalow: '独立式洋房' };
    const carMap = { local: '国产车', foreign: '外国车', luxury: '豪华车' };

    container.innerHTML = `
        <div class="summary-row"><span class="summary-key">理想居所</span><span class="summary-val">${houseMap[formData.lifestyle.house]}</span></div>
        <div class="summary-row"><span class="summary-key">汽车座驾</span><span class="summary-val">${carMap[formData.lifestyle.car]} (${formData.lifestyle.dream_car || '未填'})</span></div>
        <div class="summary-row"><span class="summary-key">旅行频率</span><span class="summary-val">${document.getElementById('lifestyle_travel').options[document.getElementById('lifestyle_travel').selectedIndex].text}</span></div>
        <div class="summary-row"><span class="summary-key">退休计划</span><span class="summary-val">${document.getElementById('lifestyle_retire').options[document.getElementById('lifestyle_retire').selectedIndex].text}</span></div>
        <div class="summary-row"><span class="summary-key">相处时间</span><span class="summary-val">${document.getElementById('lifestyle_time').options[document.getElementById('lifestyle_time').selectedIndex].text}</span></div>
        <div class="summary-row"><span class="summary-key">所需年薪</span><span class="summary-val">RM ${formData.annual_income_needed || '待定'}</span></div>
    `;
    nextStep();
}

function collectFormData() {
    formData.name = document.getElementById('name').value;
    formData.gender = document.querySelector('input[name="gender"]:checked')?.value;
    
    // Ratings
    surveyElements.forEach(el => {
        formData[`rating_${el.id}`] = document.querySelector(`input[name="rating_${el.id}"]:checked`)?.value;
    });
    formData.rating_overall = document.querySelector('input[name="rating_overall"]:checked')?.value;

    // Top 3
    formData.top3 = Array.from(document.querySelectorAll('input[name="top3"]:checked')).map(cb => {
        const el = surveyElements.find(e => e.id === cb.value);
        return el ? el.text : cb.value;
    });

    // Q3
    formData.q3_can_provide = document.querySelector('input[name="q3_can_provide"]:checked')?.value;
    formData.q3_time = document.getElementById('q3_time').value;

    // Lifestyle
    formData.lifestyle = {
        house: document.getElementById('lifestyle_house').value,
        car: document.getElementById('lifestyle_car').value,
        dream_car: document.getElementById('dream_car').value,
        travel: document.getElementById('lifestyle_travel').value,
        retire: document.getElementById('lifestyle_retire').value,
        edu: document.getElementById('lifestyle_edu').value,
        time: document.getElementById('lifestyle_time').value
    };

    // Q5, Q6, Q7
    formData.annual_income_needed = document.getElementById('annual_income_needed').value;
    formData.q6_can_achieve = document.querySelector('input[name="q6_can_achieve"]:checked')?.value;
    formData.q6_time = document.getElementById('q6_time').value;
    formData.q7_wish = document.querySelector('input[name="q7_wish"]:checked')?.value;
}

// Handle Q3 & Q6 Conditional Inputs
document.addEventListener('change', (e) => {
    if (e.target.name === 'q3_can_provide') {
        const input = document.getElementById('q3_time_input');
        input.style.display = e.target.value === 'yes' ? 'block' : 'none';
    }
    if (e.target.name === 'q6_can_achieve') {
        const input = document.getElementById('q6_time_input');
        input.style.display = e.target.value === 'yes' ? 'block' : 'none';
    }
});

function renderFinalReport() {
    const container = document.getElementById('reportSummary');
    if (!container) return;

    // Safety checks for data
    const houseVal = formData.lifestyle?.house || 'rent';
    const carVal = formData.lifestyle?.car || 'local';
    const travelEl = document.getElementById('lifestyle_travel');
    const travelText = travelEl ? travelEl.options[travelEl.selectedIndex]?.text : '未填';

    const houseMap = { 
        rent: '租房', 
        buy_small: '自购 (<1000sqft)', 
        buy_large: '自购 (1000-3000sqft)', 
        bungalow: '独立式洋房' 
    };
    const carMap = { 
        local: '国产车', 
        foreign: '外国车', 
        luxury: '豪华车' 
    };
    
    container.innerHTML = `
        <div class="report-card" id="pdfReportContent">
            <div class="report-card-inner">
                <div class="report-header" style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #cf152d; padding-bottom: 15px;">
                    <h2 style="color: #cf152d; margin: 0;">职业与生活方案公开报告</h2>
                    <p style="color: #64748b; margin: 5px 0 0 0;">Personal Career & Lifestyle Blueprint</p>
                </div>

                <div class="report-section">
                    <h4>👤 个人资料 / Personal Info</h4>
                    <p><strong>姓名:</strong> ${formData.name || '未填'}</p>
                    <p><strong>性别:</strong> ${formData.gender === 'male' ? '男' : '女'}</p>
                </div>
                
                <div class="report-section">
                    <h4>📊 工作现状 / Current Status</h4>
                    <p><strong>当前满意度:</strong> ${formData.rating_overall || 0} / 5</p>
                    <p><strong>关键三要素:</strong> ${(formData.top3 || []).join(', ')}</p>
                    <p><strong>目前能否提供:</strong> ${formData.q3_can_provide === 'yes' ? '可以 (' + (formData.q3_time || '-') + ')' : '不可以'}</p>
                </div>

                <div class="report-section">
                    <h4>🏠 理想生活蓝图 / Dream Lifestyle</h4>
                    <p><strong>居住方案:</strong> ${houseMap[houseVal] || houseVal}</p>
                    <p><strong>汽车座驾:</strong> ${carMap[carVal] || carVal} ${formData.lifestyle?.dream_car ? '(' + formData.lifestyle.dream_car + ')' : ''}</p>
                    <p><strong>旅行频率:</strong> ${travelText}</p>
                    <p><strong>所需年薪:</strong> RM ${formData.annual_income_needed || '0'}</p>
                </div>

                <div class="report-section">
                    <h4>💡 未来展望 / Future Outlook</h4>
                    <p><strong>能否通过当前工作实现:</strong> ${formData.q6_can_achieve === 'yes' ? '是 (' + (formData.q6_time || '-') + ')' : '否'}</p>
                    <p><strong>了解系统意愿:</strong> ${formData.q7_wish === 'willing' ? '愿意' : formData.q7_wish === 'consider' ? '会考虑' : '下次'}</p>
                </div>
                
                <div class="report-footer-note" style="margin-top: 20px; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 15px;">
                    <p style="font-style: italic; color: #64748b;">“在这个世界上，没有由于目标太高而达不到的，只有由于没有目标而达不到的。”</p>
                </div>
            </div>
        </div>
    `;
}

async function generatePDFReport() {
    console.log('Starting PDF generation...');
    const element = document.getElementById('pdfReportContent');
    if (!element) {
        console.error('Report element not found');
        return;
    }

    if (typeof html2canvas === 'undefined') {
        alert('加载组件中，请稍候再试');
        return;
    }

    const btn = document.querySelector('button[onclick="generatePDFReport()"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i data-lucide="loader-2" class="animate-spin"></i> 正在生成报告...';
    btn.disabled = true;
    lucide.createIcons();

    // Use a small delay to ensure icons and styles are applied
    setTimeout(async () => {
        try {
            console.log('Capturing canvas...');
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                backgroundColor: '#ffffff',
                logging: false,
                windowWidth: element.scrollWidth,
                windowHeight: element.scrollHeight
            });

            console.log('Canvas captured, generating PDF...');
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF('p', 'mm', 'a4');

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfPageHeight = pdf.internal.pageSize.getHeight();

            // Calculate the image height in mm to match the PDF width
            const imgWidthPx = canvas.width;
            const imgHeightPx = canvas.height;
            const ratio = pdfWidth / imgWidthPx;
            const imgHeightMm = imgHeightPx * ratio;

            // Calculate number of pages needed
            const totalPages = Math.ceil(imgHeightMm / pdfPageHeight);

            // Slice the canvas across multiple pages
            for (let pageNum = 0; pageNum < totalPages; pageNum++) {
                if (pageNum > 0) {
                    pdf.addPage();
                }

                // How many canvas pixels fit in one PDF page
                const pageHeightPx = pdfPageHeight / ratio;
                const srcY = pageNum * pageHeightPx;
                const srcH = Math.min(pageHeightPx, imgHeightPx - srcY);

                // Create a temporary canvas for this page slice
                const pageCanvas = document.createElement('canvas');
                pageCanvas.width = imgWidthPx;
                pageCanvas.height = srcH;
                const ctx = pageCanvas.getContext('2d');
                ctx.drawImage(canvas, 0, srcY, imgWidthPx, srcH, 0, 0, imgWidthPx, srcH);

                const pageImgData = pageCanvas.toDataURL('image/png');
                const pageImgHeightMm = srcH * ratio;
                pdf.addImage(pageImgData, 'PNG', 0, 0, pdfWidth, pageImgHeightMm);
            }

            pdf.save(`职业和生活报告_${formData.name || '未命名'}.pdf`);
            console.log(`PDF saved successfully (${totalPages} pages)`);
        } catch (error) {
            console.error('PDF generation failed:', error);
            alert('生成 PDF 失败，可能是浏览器内存不足或网络问题，请重试');
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
            lucide.createIcons();
        }
    }, 500);
}

function submitForm() {
    collectFormData();

    // Save to local storage
    const submissions = JSON.parse(localStorage.getItem(STORAGE_KEY));
    submissions.push({
        ...formData,
        timestamp: new Date().toISOString()
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));

    console.log('Form Submitted and Saved:', formData);
    
    // Render the final report summary
    renderFinalReport();

    // Show success screen
    currentStep = 8; // Move to stepSuccess
    document.getElementById('formStepper').querySelectorAll('.step').forEach(s => s.classList.remove('active'));
    document.getElementById('stepSuccess').classList.add('active');
    updateProgress();
    lucide.createIcons();
}

// Admin / Data Export Feature
function downloadData() {
    const submissions = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (submissions.length === 0) {
        alert('目前还没有任何提交数据');
        return;
    }

    // Simple CSV conversion
    const headers = ['姓名', '性别', '时间', '理想年收入', '愿否了解机会', 'Q1-总体评价'];
    const rows = submissions.map(s => [
        s.name,
        s.gender === 'male' ? '男' : '女',
        new Date(s.timestamp).toLocaleString(),
        s.annual_income_needed,
        s.q7_wish,
        s.rating_overall
    ]);

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // BOM for Excel UTF-8
    csvContent += headers.join(",") + "\r\n";
    rows.forEach(row => {
        csvContent += row.join(",") + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `问卷数据_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
}

// Secret trigger: Triple click logo to download
function handleLogoClick(e) {
    if (e.detail === 3) {
        downloadData();
    }
}

// QR Code Toggle and Generation
function toggleQR() {
    const modal = document.getElementById('qrModal');
    const qrImage = document.getElementById('qrImage');
    
    if (!modal.classList.contains('active')) {
        // Generate QR code for the current location URL
        const currentUrl = window.location.href;
        const qrApi = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(currentUrl)}`;
        qrImage.src = qrApi;
        modal.classList.add('active');
    } else {
        modal.classList.remove('active');
    }
}

// Static Particles
function createParticles() {
    const container = document.querySelector('.bg-gradient');
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'particles';
    container.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 3 + 1;
        p.style.width = `${size}px`;
        p.style.height = `${size}px`;
        p.style.left = `${Math.random() * 100}%`;
        p.style.top = `${Math.random() * 100}%`;
        p.style.animationDelay = `${Math.random() * 5}s`;
        particlesContainer.appendChild(p);
    }
}

// Initial calls
createParticles();
renderRatingList();
renderTopThree();
showStep(0);

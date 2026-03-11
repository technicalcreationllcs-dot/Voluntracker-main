/**
 * Voluntracker UI Prototype Logic
 * Note: This is an HTML/CSS/JS frontend designed to simulate a native app experience.
 * It is fully responsive and intended to eventually be deployed as a PWA, wrapped in
 * Capacitor, or ported to React Native for iOS/Android/Web distribution.
 */

document.addEventListener('DOMContentLoaded', () => {
    // ---- DOM Elements ----
    
    // Screens
    const loginScreen = document.getElementById('login-screen');
    const dashboardScreen = document.getElementById('dashboard-screen');
    const loadingOverlay = document.getElementById('loading-overlay');
    const supervisorModal = document.getElementById('supervisor-modal');

    // Buttons
    const googleLoginBtn = document.getElementById('google-login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const timerActionBtn = document.getElementById('timer-action-btn');
    const cancelSubmissionBtn = document.getElementById('cancel-submission-btn');
    
    // Timer text
    const timerText = document.getElementById('timer-text');
    const timerStatus = document.getElementById('timer-status');
    const totalHoursDisplay = document.getElementById('total-hours');

    // Form elements
    const submissionForm = document.getElementById('submission-form');
    const orgTypeSelect = document.getElementById('orgType');
    const academicFields = document.getElementById('academic-fields');
    const regularFields = document.getElementById('regular-fields');
    const schoolContactSearch = document.getElementById('school-contact-search');
    const supervisorNameInput = document.getElementById('supervisorName');

    // Modal display elements
    const modalTimeLogged = document.getElementById('modal-time-logged');
    const modalRoundedHours = document.getElementById('modal-rounded-hours');
    
    // Submissions list
    const submissionsList = document.getElementById('submissions-list');


    // ---- State ----
    let isTimerRunning = false;
    let startTime = null;
    let timerInterval = null;
    let currentTotalHours = 24; // Mock initial data
    let currentSessionSeconds = 0;


    // ---- Functions ----

    function showLoading(ms, callback) {
        loadingOverlay.classList.remove('hidden');
        setTimeout(() => {
            loadingOverlay.classList.add('hidden');
            if(callback) callback();
        }, ms);
    }

    // Auth Simulation
    googleLoginBtn.addEventListener('click', () => {
        showLoading(800, () => {
            loginScreen.classList.add('hidden');
            dashboardScreen.classList.remove('hidden');
        });
    });

    logoutBtn.addEventListener('click', () => {
        loginScreen.classList.remove('hidden');
        dashboardScreen.classList.add('hidden');
    });


    // Timer Logic
    function formatTime(totalSeconds) {
        const h = Math.floor(totalSeconds / 3600);
        const m = Math.floor((totalSeconds % 3600) / 60);
        const s = totalSeconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    function calculateRoundedHours(seconds) {
        const hours = seconds / 3600;
        
        // Rounding Rule: total time rounded to nearest whole hour, 
        // with any half-hour increment rounding up.
        // Math.round() behavior: 0.5 rounds to 1, 0.49 rounds to 0. 
        // This perfectly matches the requested behavior!
        let rounded = Math.round(hours);
        
        // Minimum log is 1 hour for the prototype demo
        return Math.max(1, rounded); 
    }

    timerActionBtn.addEventListener('click', () => {
        if (!isTimerRunning) {
            // Start Timer
            isTimerRunning = true;
            startTime = Date.now();
            currentSessionSeconds = 0;
            
            timerActionBtn.textContent = 'STOP';
            timerActionBtn.classList.remove('start-state');
            timerActionBtn.classList.add('stop-state');
            timerStatus.textContent = "Session in progress...";
            
            timerInterval = setInterval(() => {
                currentSessionSeconds = Math.floor((Date.now() - startTime) / 1000);
                timerText.textContent = formatTime(currentSessionSeconds);
            }, 1000);
            
        } else {
            // Stop Timer
            isTimerRunning = false;
            clearInterval(timerInterval);
            
            timerActionBtn.textContent = 'START';
            timerActionBtn.classList.remove('stop-state');
            timerActionBtn.classList.add('start-state');
            timerStatus.textContent = "Session ended. Please submit details.";
            
            // For prototype testing: add artificial time if they click fast
            if (currentSessionSeconds < 1800) { 
                currentSessionSeconds = 3600 * 2.5; // Simulate 2.5 hours
            }

            const rounded = calculateRoundedHours(currentSessionSeconds);
            
            // Populate Modal
            modalTimeLogged.textContent = formatTime(currentSessionSeconds);
            modalRoundedHours.textContent = rounded;
            
            // Show Supervisor Modal
            supervisorModal.classList.remove('hidden');
        }
    });


    // Form Conditional Logic
    orgTypeSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        academicFields.classList.add('hidden');
        regularFields.classList.add('hidden');
        
        // Remove 'required' flag dynamically
        document.getElementById('district').required = false;
        document.getElementById('school-contact-search').required = false;
        supervisorNameInput.required = false;

        if (val === 'Academic') {
            academicFields.classList.remove('hidden');
            document.getElementById('district').required = true;
            document.getElementById('school-contact-search').required = true;
        } else if (val === 'Regular') {
            regularFields.classList.remove('hidden');
            supervisorNameInput.required = true;
        }
    });

    // Auto-fill prototype simulation
    schoolContactSearch.addEventListener('input', (e) => {
        if(e.target.value.toLowerCase().includes('smith')) {
            document.getElementById('supervisorEmail').value = 'jsmith@school.edu';
        }
    });


    // Submission Logic
    cancelSubmissionBtn.addEventListener('click', () => {
        supervisorModal.classList.add('hidden');
        resetTimerUI();
    });

    function resetTimerUI() {
        timerText.textContent = '00:00:00';
        timerStatus.textContent = 'Click start to begin session.';
        submissionForm.reset();
        academicFields.classList.add('hidden');
        regularFields.classList.add('hidden');
    }

    submissionForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const description = document.getElementById('description').value;
        const roundedHours = parseInt(modalRoundedHours.textContent);
        
        // Determine supervisor name for display
        let supervisorDisplay = '';
        if (orgTypeSelect.value === 'Academic') {
            supervisorDisplay = document.getElementById('school-contact-search').value || 'School Official';
        } else {
            supervisorDisplay = supervisorNameInput.value;
        }

        // Add to Pending List
        const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        
        const itemHtml = `
            <div class="submission-item">
                <div class="sub-details">
                    <h4>${description}</h4>
                    <p class="text-light">${dateStr} • ${roundedHours} hrs</p>
                    <p class="text-light">Supervisor: ${supervisorDisplay}</p>
                </div>
                <div class="sub-status status-pending">Pending</div>
            </div>
        `;
        
        submissionsList.insertAdjacentHTML('afterbegin', itemHtml);
        
        // Cleanup Modal
        supervisorModal.classList.add('hidden');
        resetTimerUI();
        
        // Optional: show a small toast or just rely on the new list item
    });

    // Add some mock previous submissions
    submissionsList.innerHTML = `
        <div class="submission-item">
            <div class="sub-details">
                <h4>Library Book Sorting</h4>
                <p class="text-light">Oct 24, 2023 • 3 hrs</p>
                <p class="text-light">Supervisor: Mrs. Davis</p>
            </div>
            <div class="sub-status status-approved">Approved</div>
        </div>
        <div class="submission-item">
            <div class="sub-details">
                <h4>Fall Festival Setup</h4>
                <p class="text-light">Oct 18, 2023 • 4 hrs</p>
                <p class="text-light">Supervisor: PTA Coordinator</p>
            </div>
            <div class="sub-status status-approved">Approved</div>
        </div>
    `;

});

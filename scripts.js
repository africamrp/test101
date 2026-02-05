// scripts.js - With Form Tabs and Separate Form Handling (Updated with Form 3)

document.addEventListener("DOMContentLoaded", function() {
    console.log("DOM Loaded - Starting initialization");
    
    // 1. USERNAME DISPLAY
    function updateUserDisplay() {
        const userUsername = document.getElementById("userUsername");
        const currentUser = sessionStorage.getItem("currentUser") || "User";
        if (userUsername) {
            userUsername.textContent = currentUser;
        }
    }
    updateUserDisplay();
    
    // 2. LOGOUT FUNCTIONALITY
    const userLogout = document.getElementById("userLogout");
    if (userLogout) {
        userLogout.addEventListener("click", function() {
            sessionStorage.clear();
            window.location.href = "index.html";
        });
    }
    
    // 3. SIDEBAR NAVIGATION
    const sidebarButtons = document.querySelectorAll(".sidebar-btn");
    
    function showSection(sectionId) {
        console.log("Showing section:", sectionId);
        
        const sections = document.querySelectorAll(".content-area .section");
        sections.forEach(section => {
            section.style.display = "none";
            section.classList.remove("active");
        });
        
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.style.display = "block";
            targetSection.classList.add("active");
        }
        
        sidebarButtons.forEach(button => {
            button.classList.remove("active");
            const buttonSection = button.dataset.section;
            if (buttonSection && sectionId.includes(buttonSection.replace("user-", ""))) {
                button.classList.add("active");
            }
        });
    }
    
    sidebarButtons.forEach(button => {
        button.addEventListener("click", function() {
            const targetId = button.dataset.section;
            console.log("Sidebar button clicked:", targetId);
            
            switch(targetId) {
                case "user-notifications":
                    showSection("userNotificationsSection");
                    break;
                case "user-documents":
                    showSection("userDocumentsSection");
                    break;
                case "user-forms":
                    showSection("userFormsSection");
                    // Show Form 1 by default when entering forms section
                    showForm('form1');
                    break;
                case "user-chat":
                    showSection("userChatSection");
                    break;
            }
        });
    });
    
    // 4. FORM TABS FUNCTIONALITY (UPDATED WITH FORM 3)
    const formTabs = document.querySelectorAll('.form-tab');
    const formContents = document.querySelectorAll('.form-content');
    
    function showForm(formId) {
        console.log("Switching to form:", formId);
        
        // Hide all form contents
        formContents.forEach(content => {
            content.style.display = 'none';
            content.classList.remove('active');
        });
        
        // Show selected form content
        const targetForm = document.getElementById(`${formId}Content`);
        if (targetForm) {
            targetForm.style.display = 'block';
            targetForm.classList.add('active');
        }
        
        // Update active tab
        formTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.form === formId) {
                tab.classList.add('active');
            }
        });
        
        // Initialize Form 2 calculations when Form 2 is shown
        if (formId === 'form2') {
            setTimeout(initializeForm2Calculations, 100);
            loadForm2Draft();
        }
        
        // Load Form 3 draft when Form 3 is shown
        if (formId === 'form3') {
            loadForm3Draft();
            initializeForm3Calculations();
        }
    }
    
    // Add click event listeners to form tabs
    formTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const formId = this.dataset.form;
            showForm(formId);
        });
    });
    
    // Show Form 1 by default
    showForm('form1');
    
    // 5. EMPTY STATES
    const userNotifList = document.getElementById("userNotifList");
    const userDocList = document.getElementById("userDocList");
    const userChatMessages = document.getElementById("userChatMessages");
    
    if (userNotifList && !userNotifList.innerHTML.trim()) {
        userNotifList.innerHTML = '<div class="empty-state">No new notifications</div>';
    }
    
    if (userDocList && !userDocList.innerHTML.trim()) {
        userDocList.innerHTML = '<div class="empty-state">No documents available</div>';
    }
    
    if (userChatMessages && !userChatMessages.innerHTML.trim()) {
        userChatMessages.innerHTML = '<div class="empty-state">Start a conversation with admin</div>';
    }
    
    // 6. FORM 1 SUBMISSION
    const userForm1 = document.getElementById("form1");
    if (userForm1) {
        userForm1.addEventListener("submit", function(e) {
            e.preventDefault();
            console.log("Form 1 submission started");
            
            const formData = new FormData(this);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });
            
            const username = sessionStorage.getItem("currentUser") || "anonymous";
            
            const submissions = JSON.parse(localStorage.getItem("formSubmissions")) || [];
            submissions.push({
                user: username,
                form: "Form 1 - GP Monitoring Tool",
                data: data,
                timestamp: new Date().toISOString()
            });
            
            localStorage.setItem("formSubmissions", JSON.stringify(submissions));
            alert("Form 1 submitted successfully!");
        });
    }
    
    // 7. FORM 2 SUBMISSION
    const form2 = document.getElementById("form2");
    if (form2) {
        form2.addEventListener("submit", function(e) {
            e.preventDefault();
            console.log("Form 2 submission started");
            
            // Basic validation
            const requiredFields = [
                'form2_emis_number',
                'form2_school_name', 
                'form2_district',
                'form2_contact_number',
                'form2_month'
            ];
            
            let isValid = true;
            requiredFields.forEach(fieldName => {
                const field = this.elements[fieldName];
                if (field && !field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#dc3545';
                } else if (field) {
                    field.style.borderColor = '';
                }
            });
            
            if (!isValid) {
                showForm2Status('Please fill in all required fields', 'error');
                return;
            }
            
            // Calculate all totals before submission
            calculateAllForm2Totals();
            
            const formData = new FormData(this);
            const data = {};
            formData.forEach((value, key) => {
                data[key] = value;
            });
            
            const username = sessionStorage.getItem("currentUser") || "anonymous";
            
            const submissions = JSON.parse(localStorage.getItem("formSubmissions")) || [];
            submissions.push({
                user: username,
                form: "Form 2 - Monthly Reporting Pack",
                data: data,
                timestamp: new Date().toISOString()
            });
            
            localStorage.setItem("formSubmissions", JSON.stringify(submissions));
            localStorage.setItem(`form2_${username}`, JSON.stringify(data));
            
            showForm2Status('Form 2 submitted successfully!', 'success');
            
            setTimeout(() => {
                showForm2Status('', '');
            }, 3000);
        });
    }
    
    // 8. FORM 2 DRAFT SAVING
    window.saveForm2Draft = function() {
        console.log("Saving Form 2 draft");
        const form = document.getElementById("form2");
        if (!form) return;
        
        // Calculate totals before saving
        calculateAllForm2Totals();
        
        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });
        
        const username = sessionStorage.getItem("currentUser") || "anonymous";
        localStorage.setItem(`form2_draft_${username}`, JSON.stringify(data));
        
        showForm2Status('Form 2 draft saved successfully!', 'draft');
        
        setTimeout(() => {
            showForm2Status('', '');
        }, 3000);
    };
    
    // 9. FORM 2 STATUS DISPLAY
    function showForm2Status(message, type) {
        const statusDiv = document.getElementById("form2Status");
        if (statusDiv) {
            statusDiv.textContent = message;
            statusDiv.className = "form2-status";
            if (type) {
                statusDiv.classList.add(type);
            }
        }
    }
    
    // 10. FORM 2 DRAFT LOADING
    function loadForm2Draft() {
        const username = sessionStorage.getItem("currentUser") || "anonymous";
        const draft = localStorage.getItem(`form2_draft_${username}`);
        
        if (draft) {
            try {
                const data = JSON.parse(draft);
                const form = document.getElementById("form2");
                
                Object.keys(data).forEach(key => {
                    const element = form.elements[key];
                    if (element) {
                        if (element.type === 'checkbox') {
                            element.checked = data[key] === 'Yes';
                        } else if (element.type === 'select-one') {
                            element.value = data[key] || '';
                        } else {
                            element.value = data[key] || '';
                        }
                    }
                });
                
                // Recalculate totals after loading draft
                setTimeout(calculateAllForm2Totals, 100);
                
                console.log("Form 2 draft loaded");
            } catch (e) {
                console.error("Error loading draft:", e);
            }
        }
    }
    
    // 11. FORM 2 CALCULATION FUNCTIONS
    // ... (Keep all Form 2 calculation functions exactly as before)
    
    // 12. FORM 3 FUNCTIONALITY
    
    // Form 3 LSEN calculation
    function calculateLSENTotal() {
        const lsenFemale = parseFloat(document.querySelector('input[name="form3_lsen_female"]')?.value) || 0;
        const lsenMale = parseFloat(document.querySelector('input[name="form3_lsen_male"]')?.value) || 0;
        const lsenTotal = lsenFemale + lsenMale;
        
        const lsenTotalInput = document.querySelector('input[name="form3_lsen_total"]');
        if (lsenTotalInput) {
            lsenTotalInput.value = lsenTotal;
        }
    }
    
    // Initialize Form 3 calculations
    function initializeForm3Calculations() {
        console.log("Initializing Form 3 calculations");
        
        // LSEN calculation
        const lsenFemaleInput = document.querySelector('input[name="form3_lsen_female"]');
        const lsenMaleInput = document.querySelector('input[name="form3_lsen_male"]');
        
        if (lsenFemaleInput) {
            lsenFemaleInput.addEventListener('input', calculateLSENTotal);
        }
        
        if (lsenMaleInput) {
            lsenMaleInput.addEventListener('input', calculateLSENTotal);
        }
        
        // Calculate initial LSEN total
        calculateLSENTotal();
    }
    
    // 13. FORM 3 SUBMISSION FUNCTIONALITY
    const form3 = document.getElementById("form3");
    if (form3) {
        form3.addEventListener("submit", function(e) {
            e.preventDefault();
            console.log("Form 3 submission started");
            
            // Calculate LSEN total before submission
            calculateLSENTotal();
            
            // Basic validation
            const requiredFields = [
                'form3_school_name',
                'form3_emis_number', 
                'form3_district',
                'form3_date',
                'form3_school_roll',
                'form3_physical_address',
                'form3_principal_name',
                'form3_principal_signature',
                'form3_principal_contact',
                'form3_sgb_name',
                'form3_sgb_signature',
                'form3_sgb_contact',
                'form3_coordinator_name',
                'form3_coordinator_signature',
                'form3_coordinator_contact'
            ];
            
            let isValid = true;
            requiredFields.forEach(fieldName => {
                const field = this.elements[fieldName];
                if (field && !field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#dc3545';
                } else if (field) {
                    field.style.borderColor = '';
                }
            });
            
            // Check radio buttons
            const quintileSelected = document.querySelector('input[name="form3_quintile"]:checked');
            const locationSelected = document.querySelector('input[name="form3_location"]:checked');
            
            if (!quintileSelected || !locationSelected) {
                isValid = false;
                showForm3Status('Please select both quintile and location options', 'error');
                return;
            }
            
            if (!isValid) {
                showForm3Status('Please fill in all required fields', 'error');
                return;
            }
            
            const formData = new FormData(this);
            const data = {};
            formData.forEach((value, key) => {
                if (key.includes('form3_facilities')) {
                    if (!data['form3_facilities']) {
                        data['form3_facilities'] = [];
                    }
                    data['form3_facilities'].push(value);
                } else {
                    data[key] = value;
                }
            });
            
            const username = sessionStorage.getItem("currentUser") || "anonymous";
            
            const submissions = JSON.parse(localStorage.getItem("formSubmissions")) || [];
            submissions.push({
                user: username,
                form: "Form 3 - Verification Form 2025",
                data: data,
                timestamp: new Date().toISOString()
            });
            
            localStorage.setItem("formSubmissions", JSON.stringify(submissions));
            localStorage.setItem(`form3_${username}`, JSON.stringify(data));
            
            showForm3Status('Verification Form 2025 submitted successfully!', 'success');
            
            setTimeout(() => {
                showForm3Status('', '');
            }, 3000);
        });
    }
    
    // 14. FORM 3 STATUS DISPLAY
    function showForm3Status(message, type) {
        const statusDiv = document.getElementById("form3Status");
        if (statusDiv) {
            statusDiv.textContent = message;
            statusDiv.className = "form3-status";
            if (type) {
                statusDiv.classList.add(type);
            }
        }
    }
    
    // 15. FORM 3 DRAFT LOADING
    function loadForm3Draft() {
        const username = sessionStorage.getItem("currentUser") || "anonymous";
        const draft = localStorage.getItem(`form3_${username}`);
        
        if (draft) {
            try {
                const data = JSON.parse(draft);
                const form = document.getElementById("form3");
                
                Object.keys(data).forEach(key => {
                    const element = form.elements[key];
                    if (element) {
                        if (element.type === 'radio' || element.type === 'checkbox') {
                            // Handle radio and checkbox inputs
                            if (Array.isArray(data[key])) {
                                // For facilities checkboxes
                                data[key].forEach(value => {
                                    const checkbox = form.querySelector(`input[name="${key}"][value="${value}"]`);
                                    if (checkbox) {
                                        checkbox.checked = true;
                                    }
                                });
                            } else {
                                const radio = form.querySelector(`input[name="${key}"][value="${data[key]}"]`);
                                if (radio) {
                                    radio.checked = true;
                                }
                            }
                        } else if (element.type === 'select-one') {
                            element.value = data[key] || '';
                        } else {
                            element.value = data[key] || '';
                        }
                    }
                });
                
                // Recalculate LSEN total
                calculateLSENTotal();
                
                console.log("Form 3 draft loaded");
            } catch (e) {
                console.error("Error loading Form 3 draft:", e);
            }
        }
    }
    
    // 16. CHAT FUNCTIONALITY
    const userChatInput = document.getElementById("userChatInput");
    const userSendMsg = document.getElementById("userSendMsg");
    
    if (userSendMsg && userChatInput) {
        userSendMsg.addEventListener("click", sendMessage);
        userChatInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") sendMessage();
        });
        
        function sendMessage() {
            const message = userChatInput.value.trim();
            if (message) {
                const chatMessages = document.getElementById("userChatMessages");
                const messageDiv = document.createElement("div");
                messageDiv.className = "message user";
                messageDiv.innerHTML = `
                    <div>${message}</div>
                    <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                `;
                chatMessages.appendChild(messageDiv);
                userChatInput.value = "";
                chatMessages.scrollTop = chatMessages.scrollHeight;
                
                const emptyText = chatMessages.querySelector('.empty-state');
                if (emptyText) {
                    emptyText.remove();
                }
                
                setTimeout(() => {
                    const replyDiv = document.createElement("div");
                    replyDiv.className = "message admin";
                    replyDiv.innerHTML = `
                        <div>Thank you for your message. We'll get back to you shortly.</div>
                        <div class="message-time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                    `;
                    chatMessages.appendChild(replyDiv);
                    chatMessages.scrollTop = chatMessages.scrollHeight;
                }, 1000);
            }
        }
    }
    
    // 17. INITIALIZE WITH NOTIFICATIONS SECTION
    showSection("userNotificationsSection");
    
    console.log("Initialization complete - All forms should work correctly");
});

// FORM 1 CALCULATION FUNCTIONS (Keep your existing ones)
function calculateSectionB() {
    // Your existing calculation code
}

function calculateRow(group, rowNum) {
    // Your existing calculation code
}
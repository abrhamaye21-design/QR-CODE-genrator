let input = document.querySelector(".input");
let QRimg = document.querySelector("#QRimg");
let actionButtons = document.querySelector("#actionButtons");
let placeholderText = document.querySelector("#placeholderText");
let shareModal = document.querySelector("#shareModal");
let successMessage = document.querySelector("#successMessage");
let successText = document.querySelector(".success-text");

let currentQRData = '';

function GenerateQR(){
    if(!input.value.trim()) {
        showSuccessMessage('⚠️ Please enter some text or URL first!', 'warning');
        return;
    }
    
    let sizeSelect = document.querySelector("#sizeSelect");
    let colorSelect = document.querySelector("#colorSelect");
    
    let size = sizeSelect.value;
    let color = colorSelect.value.replace('#', '');
    currentQRData = input.value;
    
    // Show loading state
    placeholderText.innerHTML = `
        <div class="placeholder-icon">⏳</div>
        <div class="placeholder-text">Creating your amazing QR code...</div>
    `;
    
    QRimg.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}&data=${encodeURIComponent(currentQRData)}&color=${color}&bgcolor=2d2d2d`;
    
    QRimg.onload = function() {
        // Hide placeholder and show QR
        placeholderText.style.display = "none";
        QRimg.style.display = "block";
        actionButtons.style.display = "flex";
        
        showSuccessMessage('🎉 QR code generated successfully!');
    };
    
    QRimg.onerror = function() {
        showSuccessMessage('❌ Failed to generate QR code. Please try again.', 'error');
        placeholderText.innerHTML = `
            <div class="placeholder-icon">❌</div>
            <div class="placeholder-text">Failed to generate. Try again!</div>
        `;
    };
}

function downloadQR(){
    if(!QRimg.src) return;
    
    const link = document.createElement('a');
    link.href = QRimg.src;
    link.download = `QRCode-${new Date().getTime()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessMessage('💾 QR code downloaded successfully!');
    closeShareModal();
}

function shareQR(){
    if(!QRimg.src) {
        showSuccessMessage('⚠️ Please generate a QR code first!', 'warning');
        return;
    }
    shareModal.style.display = 'block';
}

function closeShareModal(){
    shareModal.style.display = 'none';
}

function shareViaWhatsApp(){
    const message = `🔷 Check out this QR code I made with QR Genius!\n\nContent: ${currentQRData}\n\nScan it or check it out!`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    showSuccessMessage('💚 Opening WhatsApp...');
    closeShareModal();
}

function shareViaEmail(){
    const subject = '🔷 Amazing QR Code from QR Genius';
    const body = `I created this awesome QR code using QR Genius!\n\n📱 Content: ${currentQRData}\n\nCheck it out and create your own!`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
    closeShareModal();
}

async function copyQRToClipboard(){
    try {
        const response = await fetch(QRimg.src);
        const blob = await response.blob();
        
        await navigator.clipboard.write([
            new ClipboardItem({
                [blob.type]: blob
            })
        ]);
        
        showSuccessMessage('📋 QR code copied to clipboard!');
    } catch (err) {
        showSuccessMessage('📋 Right-click on QR code and "Copy Image"');
    }
    closeShareModal();
}

function showSuccessMessage(message, type = 'success') {
    successText.textContent = message;
    
    // Update styles based on message type
    if (type === 'warning') {
        successMessage.style.background = 'linear-gradient(135deg, #FF9F43, #FF8C29)';
    } else if (type === 'error') {
        successMessage.style.background = 'linear-gradient(135deg, #FF6B6B, #FF5252)';
    } else {
        successMessage.style.background = 'linear-gradient(135deg, #00b894, #00a085)';
    }
    
    successMessage.style.display = 'flex';
    
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 3000);
}

// Template functions
function setTemplate(type) {
    switch(type) {
        case 'website':
            input.value = 'https://yourwebsite.com';
            break;
        case 'wifi':
            input.value = 'WIFI:S:MyNetwork;T:WPA;P:MyPassword;;';
            break;
        case 'contact':
            input.value = 'BEGIN:VCARD\nVERSION:3.0\nFN:Your Name\nTEL:+1234567890\nEMAIL:your@email.com\nEND:VCARD';
            break;
        case 'email':
            input.value = 'mailto:your@email.com?subject=Hello&body=Hi there!';
            break;
    }
    input.focus();
    showSuccessMessage(`📝 ${type.charAt(0).toUpperCase() + type.slice(1)} template loaded!`);
}

// Generate QR on Enter key press
input.addEventListener('keypress', function(e){
    if(e.key === 'Enter') GenerateQR();
});

// Close modal when clicking outside
window.addEventListener('click', function(event){
    if (event.target === shareModal) {
        closeShareModal();
    }
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', function() {
    // Add pulsing animation to generate button
    const generateBtn = document.querySelector('.generate-btn');
    setInterval(() => {
        generateBtn.style.transform = 'scale(1.05)';
        setTimeout(() => {
            generateBtn.style.transform = 'scale(1)';
        }, 600);
    }, 3000);
});
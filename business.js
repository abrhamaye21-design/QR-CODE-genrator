let currentPhoto = null;
let currentRotation = 0;
let currentVCard = '';
let currentQRUrl = '';
let currentCardColor = '#5107fc';

// Initialize photo upload functionality
document.addEventListener('DOMContentLoaded', function() {
    initializePhotoUpload();
    document.querySelector('.color-option').classList.add('active');
});

function initializePhotoUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const photoUpload = document.getElementById('photoUpload');
    const avatarInput = document.getElementById('avatarInput');

    // Main upload area
    uploadArea.addEventListener('click', () => photoUpload.click());
    photoUpload.addEventListener('change', handlePhotoUpload);
    
    // Avatar click on card
    avatarInput.addEventListener('change', handlePhotoUpload);

    // Drag and drop functionality
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    });
}

function handlePhotoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        handleFile(file);
    }
}

function handleFile(file) {
    // Check file type
    if (!file.type.startsWith('image/')) {
        showSuccessMessage('❌ Please upload an image file (PNG, JPG, JPEG)!', 'error');
        return;
    }

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
        showSuccessMessage('❌ File size must be less than 5MB!', 'error');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        currentPhoto = e.target.result;
        currentRotation = 0; // Reset rotation when new image is uploaded
        updatePhotoPreview();
        showSuccessMessage('📷 Photo uploaded successfully!');
    };
    reader.readAsDataURL(file);
}

function updatePhotoPreview() {
    if (currentPhoto) {
        // Update upload preview
        document.getElementById('uploadPreview').style.display = 'block';
        const previewImage = document.getElementById('previewImage');
        previewImage.src = currentPhoto;
        previewImage.style.transform = `rotate(${currentRotation}deg)`;
        
        // Update card avatar
        const avatarImage = document.getElementById('avatarImage');
        const avatarPlaceholder = document.getElementById('avatarPlaceholder');
        
        avatarImage.src = currentPhoto;
        avatarImage.style.transform = `rotate(${currentRotation}deg)`;
        avatarImage.style.display = 'block';
        avatarPlaceholder.style.display = 'none';
        
        // Hide upload area
        document.getElementById('uploadArea').style.display = 'none';
    }
}

function removePhoto() {
    currentPhoto = null;
    currentRotation = 0;
    
    // Reset upload preview
    document.getElementById('uploadPreview').style.display = 'none';
    document.getElementById('previewImage').src = '';
    
    // Reset card avatar
    const avatarImage = document.getElementById('avatarImage');
    const avatarPlaceholder = document.getElementById('avatarPlaceholder');
    
    avatarImage.style.display = 'none';
    avatarImage.style.transform = 'rotate(0deg)';
    avatarPlaceholder.style.display = 'flex';
    
    // Show upload area
    document.getElementById('uploadArea').style.display = 'block';
    
    showSuccessMessage('🗑️ Photo removed!');
}

function rotatePhoto() {
    if (!currentPhoto) return;
    
    currentRotation = (currentRotation + 90) % 360;
    
    // Update both preview and card images
    const previewImage = document.getElementById('previewImage');
    const avatarImage = document.getElementById('avatarImage');
    
    previewImage.style.transform = `rotate(${currentRotation}deg)`;
    avatarImage.style.transform = `rotate(${currentRotation}deg)`;
    
    showSuccessMessage('🔄 Photo rotated!');
}

function replacePhoto() {
    // Trigger file input click
    document.getElementById('photoUpload').click();
}

function updateCard() {
    document.getElementById('displayName').textContent = 
        document.getElementById('name').value || 'Your Name';
    document.getElementById('displayTitle').textContent = 
        document.getElementById('title').value || 'Your Title';
    document.getElementById('displayCompany').textContent = 
        document.getElementById('company').value || 'Your Company';
    document.getElementById('displayPhone').textContent = 
        document.getElementById('phone').value || '+123 456 7890';
    document.getElementById('displayEmail').textContent = 
        document.getElementById('email').value || 'email@example.com';
    document.getElementById('displayWebsite').textContent = 
        document.getElementById('website').value.replace('https://', '').replace('http://', '') || 'yourwebsite.com';
    
    // Update address display
    const address = document.getElementById('address').value;
    const addressDisplay = document.getElementById('addressDisplay');
    const displayAddress = document.getElementById('displayAddress');
    
    if (address) {
        addressDisplay.style.display = 'flex';
        displayAddress.textContent = address;
    } else {
        addressDisplay.style.display = 'none';
    }
}

function generateBusinessCard() {
    const name = document.getElementById('name').value;
    const title = document.getElementById('title').value;
    const company = document.getElementById('company').value;
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;
    const website = document.getElementById('website').value;
    const address = document.getElementById('address').value;
    const linkedin = document.getElementById('linkedin').value;
    
    if (!name || !email) {
        showSuccessMessage('⚠️ Please fill at least Name and Email fields!', 'warning');
        return;
    }
    
    // Create enhanced vCard with photo
    let vcard = `BEGIN:VCARD
VERSION:3.0
FN:${name}
TITLE:${title}
ORG:${company}
TEL:${phone}
EMAIL:${email}
URL:${website}
ADR:${address}`;

    // Add LinkedIn if provided
    if (linkedin) {
        vcard += `\nURL:${linkedin}`;
    }

    // Add photo if available (base64 encoded)
    if (currentPhoto) {
        // For vCard, we'd need to convert to base64 and add proper encoding
        // This is simplified for demo purposes
        vcard += `\nNOTE:Photo available in digital version`;
    }

    vcard += `\nNOTE:Digital Business Card - Created with BizCard Pro
END:VCARD`;
    
    currentVCard = vcard;
    
    const colorHex = currentCardColor.replace('#', '');
    
    currentQRUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentVCard)}&color=${colorHex}&bgcolor=ffffff`;
    
    // Update QR code display
    document.getElementById('cardQR').innerHTML = `
        <img src="${currentQRUrl}" alt="Business Card QR Code" style="width: 150px; height: 150px; border-radius: 8px;">
    `;
    
    // Show action buttons
    document.getElementById('cardActions').style.display = 'flex';
    
    showSuccessMessage('🎉 Digital Business Card generated successfully!');
}

function changeCardColor(element) {
    const color = element.getAttribute('data-color');
    currentCardColor = color;
    
    // Remove active class from all color options
    document.querySelectorAll('.color-option').forEach(opt => {
        opt.classList.remove('active');
    });
    
    // Add active class to clicked option
    element.classList.add('active');
    
    // Update card color
    const card = document.querySelector('.card-front');
    card.style.background = `linear-gradient(135deg, ${color}, ${lightenColor(color, 20)})`;
    
    // Regenerate QR code with new color if it exists
    if (currentQRUrl) {
        const colorHex = color.replace('#', '');
        currentQRUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(currentVCard)}&color=${colorHex}&bgcolor=ffffff`;
        document.getElementById('cardQR').innerHTML = `
            <img src="${currentQRUrl}" alt="Business Card QR Code" style="width: 150px; height: 150px; border-radius: 8px;">
        `;
    }
}

function lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (
        0x1000000 +
        (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
}

function downloadBusinessCard() {
    if (!currentQRUrl) {
        showSuccessMessage('⚠️ Please generate a business card first!', 'warning');
        return;
    }
    
    const link = document.createElement('a');
    link.href = currentQRUrl;
    link.download = `Business-Card-${document.getElementById('name').value || 'MyCard'}-${new Date().getTime()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showSuccessMessage('💾 QR Code downloaded successfully!');
    closeShareModal();
}

function shareBusinessCard() {
    if (!currentQRUrl) {
        showSuccessMessage('⚠️ Please generate a business card first!', 'warning');
        return;
    }
    document.getElementById('shareModal').style.display = 'block';
}

function closeShareModal() {
    document.getElementById('shareModal').style.display = 'none';
}

function shareViaWhatsApp() {
    const name = document.getElementById('name').value || 'My Business Card';
    const message = `💼 Check out my digital business card!\n\n${name}\n\nScan the QR code to save my contact information.\n\nCreated with BizCard Pro 🚀`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    showSuccessMessage('💚 Opening WhatsApp...');
    closeShareModal();
}

function shareViaEmail() {
    const name = document.getElementById('name').value || 'My Business Card';
    const subject = `💼 Digital Business Card - ${name}`;
    const body = `Hi,\n\nHere's my digital business card. Scan the QR code to save my contact information to your phone!\n\nBest regards,\n${name}\n\n---\nCreated with BizCard Pro`;
    const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
    closeShareModal();
}

async function copyVCard() {
    try {
        await navigator.clipboard.writeText(currentVCard);
        
        // Enhanced visual feedback
        const copyBtn = document.querySelector('.copy-vcard');
        const originalText = copyBtn.innerHTML;
        
        copyBtn.innerHTML = '<span class="btn-icon">✅</span> Copied!';
        copyBtn.style.background = 'linear-gradient(135deg, #00b894, #00a085)';
        
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
            copyBtn.style.background = 'linear-gradient(135deg, #74b9ff, #0984e3)';
        }, 2000);
        
        showSuccessMessage('📋 vCard copied to clipboard!');
    } catch (err) {
        showSuccessMessage('❌ Failed to copy vCard. Please try again.', 'error');
    }
    closeShareModal();
}

function saveFullCard() {
    const cardElement = document.querySelector('.card-front');
    
    // Show loading state
    const saveBtn = document.querySelector('.save-full');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<span class="btn-icon">⏳</span> Saving...';
    saveBtn.disabled = true;
    
    html2canvas(cardElement, {
        backgroundColor: null,
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: false,
        logging: false
    }).then(canvas => {
        const link = document.createElement('a');
        const name = document.getElementById('name').value || 'MyCard';
        link.download = `Business-Card-${name}-${new Date().getTime()}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
        
        // Reset button
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
        
        showSuccessMessage('🖼️ Full business card saved as image!');
    }).catch(err => {
        console.error('Error saving card:', err);
        
        // Reset button
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
        
        showSuccessMessage('❌ Error saving card image. Please try again.', 'error');
    });
}

function shareCardImage() {
    const cardElement = document.querySelector('.card-front');
    
    html2canvas(cardElement, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        allowTaint: false
    }).then(canvas => {
        canvas.toBlob(blob => {
            const file = new File([blob], 'business-card.png', { type: 'image/png' });
            
            if (navigator.share && navigator.canShare({ files: [file] })) {
                navigator.share({
                    files: [file],
                    title: 'My Business Card',
                    text: 'Check out my digital business card!'
                }).then(() => {
                    showSuccessMessage('📤 Card shared successfully!');
                }).catch(err => {
                    console.error('Share failed:', err);
                    saveFullCard(); // Fallback to download
                });
            } else {
                // Fallback: download the image
                saveFullCard();
            }
        });
    }).catch(err => {
        console.error('Error generating card image:', err);
        showSuccessMessage('❌ Error sharing card. Please try saving instead.', 'error');
    });
}

function showSuccessMessage(message, type = 'success') {
    const successMessage = document.getElementById('successMessage');
    const successText = document.querySelector('.success-text');
    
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

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('shareModal');
    if (event.target === modal) {
        closeShareModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter to generate card
    if (e.ctrlKey && e.key === 'Enter') {
        generateBusinessCard();
    }
    
    // Escape to close modal
    if (e.key === 'Escape') {
        closeShareModal();
    }
});
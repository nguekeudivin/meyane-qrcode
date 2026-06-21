function updateFormFields() {
  const type = document.getElementById('qrType').value;
  
  document.getElementById('textField').classList.add('hidden');
  document.getElementById('linkField').classList.add('hidden');
  document.getElementById('phoneField').classList.add('hidden');
  document.getElementById('whatsappField').classList.add('hidden');
  document.getElementById('whatsappMessageField').classList.add('hidden');
  
  switch (type) {
    case 'text':
      document.getElementById('textField').classList.remove('hidden');
      break;
    case 'link':
      document.getElementById('linkField').classList.remove('hidden');
      break;
    case 'phone':
      document.getElementById('phoneField').classList.remove('hidden');
      break;
    case 'whatsapp':
      document.getElementById('whatsappField').classList.remove('hidden');
      break;
    case 'whatsapp_message':
      document.getElementById('whatsappMessageField').classList.remove('hidden');
      break;
  }
}

async function generateQR() {
  const type = document.getElementById('qrType').value;
  let body = { type };
  
  switch (type) {
    case 'text':
      body.content = document.getElementById('textContent').value;
      if (!body.content) return alert('Veuillez entrer un texte');
      break;
    case 'link':
      body.content = document.getElementById('linkContent').value;
      if (!body.content) return alert('Veuillez entrer un lien');
      break;
    case 'phone':
      body.phone = document.getElementById('phoneContent').value;
      if (!body.phone) return alert('Veuillez entrer un numero de telephone');
      break;
    case 'whatsapp':
      body.phone = document.getElementById('whatsappPhone').value;
      if (!body.phone) return alert('Veuillez entrer un numero WhatsApp');
      break;
    case 'whatsapp_message':
      body.phone = document.getElementById('whatsappPhoneMsg').value;
      body.message = document.getElementById('whatsappMessage').value;
      if (!body.phone) return alert('Veuillez entrer un numero WhatsApp');
      break;
  }
  
  try {
    const res = await fetch('/api/qr/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    
    const data = await res.json();
    if (!data.success) throw new Error(data.error);
    
    document.getElementById('qrImage').src = data.qrCode;
    document.getElementById('downloadPng').href = data.qrCode;
    document.getElementById('resultSection').classList.remove('hidden');
    
    // Store for PDF generation
    window.currentQR = data.qrCode;
    
    document.getElementById('resultSection').scrollIntoView({ behavior: 'smooth' });
  } catch (err) {
    alert(err.message || 'Erreur lors de la generation');
  }
}

function downloadPDF() {
  if (!window.currentQR) return;
  
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  
  const img = new Image();
  img.onload = function() {
    const pageWidth = doc.internal.pageSize.getWidth();
    const imgWidth = 120;
    const imgHeight = 120;
    const x = (pageWidth - imgWidth) / 2;
    
    doc.setFontSize(18);
    doc.text('QR Code', pageWidth / 2, 30, { align: 'center' });
    doc.addImage(window.currentQR, 'PNG', x, 50, imgWidth, imgHeight);
    doc.save('qrcode.pdf');
  };
  img.src = window.currentQR;
}

// Initialize
document.addEventListener('DOMContentLoaded', updateFormFields);

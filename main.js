// Main portfolio initialization
console.log('Computational Design Workflows Portfolio Loaded');

// Handle radio button "Other" option for survey
document.addEventListener('DOMContentLoaded', function() {
  const otherRadio = document.querySelector('input[value="other"]');
  const otherContainer = document.getElementById('other-textarea-container');
  if (otherRadio && otherContainer) {
    otherRadio.addEventListener('change', function() {
      otherContainer.style.display = this.checked ? 'block' : 'none';
    });
  }
}); 
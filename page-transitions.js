// Simplified Page Transition Effects
class PageTransitions {
  constructor() {
    this.init();
  }

  init() {
    // Add transition overlay to body
    this.createTransitionOverlay();
    
    // Handle navigation links
    this.handleNavigation();
    
    // Handle back button clicks
    this.handleBackButtons();
    
    // Handle card clicks
    this.handleCardClicks();
  }

  createTransitionOverlay() {
    const overlay = document.createElement('div');
    overlay.className = 'page-transition';
    overlay.id = 'page-transition-overlay';
    document.body.appendChild(overlay);
  }

  handleNavigation() {
    // Handle all navigation links
    const navLinks = document.querySelectorAll('a[href], .nav-card, .back-btn');
    
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        
        let targetUrl;
        
        if (link.classList.contains('nav-card')) {
          targetUrl = link.getAttribute('onclick')?.match(/href='([^']+)'/)?.[1] || link.getAttribute('data-href');
        } else if (link.classList.contains('back-btn')) {
          targetUrl = link.getAttribute('onclick')?.match(/href='([^']+)'/)?.[1] || 'index.html';
        } else {
          targetUrl = link.href;
        }
        
        if (targetUrl) {
          this.transitionToPage(targetUrl);
        }
      });
    });
  }

  handleBackButtons() {
    const backButtons = document.querySelectorAll('.back-btn');
    
    backButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        this.transitionToPage('index.html');
      });
    });
  }

  handleCardClicks() {
    const cards = document.querySelectorAll('.nav-card');
    
    cards.forEach(card => {
      card.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Get the target URL from the onclick attribute
        const onclickAttr = card.getAttribute('onclick');
        const urlMatch = onclickAttr?.match(/href='([^']+)'/);
        const targetUrl = urlMatch ? urlMatch[1] : null;
        
        if (targetUrl) {
          this.transitionToPage(targetUrl);
        }
      });
    });
  }

  transitionToPage(url) {
    const overlay = document.getElementById('page-transition-overlay');
    
    if (overlay) {
      // Show transition overlay
      overlay.classList.add('active');
      
      // Wait for overlay to appear, then navigate
      setTimeout(() => {
        window.location.href = url;
      }, 200);
    } else {
      // Fallback: direct navigation
      window.location.href = url;
    }
  }
}

// Initialize page transitions when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  const pageTransitions = new PageTransitions();
  
  // Remove transition overlay after page load
  setTimeout(() => {
    const overlay = document.getElementById('page-transition-overlay');
    if (overlay) {
      overlay.classList.remove('active');
    }
  }, 300);
});

// Handle browser back/forward buttons
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    // Page was loaded from cache (back/forward navigation)
    const pageTransitions = new PageTransitions();
  }
});

// Smooth scrolling for anchor links
document.addEventListener('DOMContentLoaded', () => {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  
  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      const targetId = link.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
});

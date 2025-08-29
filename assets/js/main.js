// ===== MAIN JAVASCRIPT FILE =====
// Author: ePortfolio Project
// Description: Interactive features for the portfolio website

class PortfolioApp {
  constructor() {
    this.init();
  }

  init() {
    this.setupThemeToggle();
    this.setupBackToTop();
    this.setupAutoLinker();
    this.setupProjectFilter();
    this.setupQuiz();
    this.setupFormValidation();
    this.setupNavigation();
    this.setupFadeInAnimation();
    this.setupFullStackDemo();
  }

  // ===== THEME TOGGLE FUNCTIONALITY =====
  setupThemeToggle() {
    const themeToggle = document.querySelector('.theme-toggle');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    this.updateThemeIcon(currentTheme);

    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        this.updateThemeIcon(newTheme);
      });
    }
  }

  updateThemeIcon(theme) {
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
      themeToggle.innerHTML = theme === 'dark' 
        ? '<i class="fas fa-sun"></i>' 
        : '<i class="fas fa-moon"></i>';
      themeToggle.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
    }
  }

  // ===== BACK TO TOP BUTTON =====
  setupBackToTop() {
    const backToTopBtn = document.querySelector('.back-to-top');
    
    if (backToTopBtn) {
      window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
          backToTopBtn.classList.add('show');
        } else {
          backToTopBtn.classList.remove('show');
        }
      });

      backToTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      });
    }
  }

  // ===== AUTO-LINKING FUNCTIONALITY =====
  setupAutoLinker() {
    const keywords = {
      'HTML': '/html.html',
      'CSS': '/css.html',
      'Bootstrap': '/bootstrap.html',
      'JavaScript': '/javascript.html',
      'Full Stack': '/full-stack/index.html',
      'Database': '/full-stack/databases/index.html',
      'Databases': '/full-stack/databases/index.html',
      'MongoDB': '/full-stack/databases/mongodb.html',
      'PostgreSQL': '/full-stack/databases/postgresql.html',
      'MySQL': '/full-stack/databases/mysql.html',
      'Oracle': '/full-stack/databases/oracle.html',
      'Firebase': '/full-stack/databases/firebase.html',
      'SQL': '/full-stack/databases/sql.html',
      'NoSQL': '/full-stack/databases/nosql.html',
      'Frontend': '/full-stack/frontend.html',
      'Backend': '/full-stack/backend.html',
      'Node.js': '/full-stack/backend.html',
      'Express.js': '/full-stack/backend.html',
      'React': '/full-stack/frontend.html',
      'MERN': '/full-stack/databases/mongodb.html'
    };

    // Only run on content areas, not navigation or headers
    const contentAreas = document.querySelectorAll('main, .content, article, section');
    
    contentAreas.forEach(area => {
      this.linkKeywords(area, keywords);
    });
  }

  linkKeywords(element, keywords) {
    const walker = document.createTreeWalker(
      element,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          // Skip if parent is already a link, heading, or code element
          const parent = node.parentElement;
          if (parent.tagName === 'A' || 
              parent.tagName.match(/^H[1-6]$/) || 
              parent.tagName === 'CODE' ||
              parent.tagName === 'PRE' ||
              parent.classList.contains('navbar') ||
              parent.classList.contains('breadcrumb')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const textNodes = [];
    let node;
    while (node = walker.nextNode()) {
      textNodes.push(node);
    }

    textNodes.forEach(textNode => {
      let text = textNode.textContent;
      let hasChanges = false;

      Object.entries(keywords).forEach(([keyword, url]) => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        if (regex.test(text) && !text.includes('<a')) {
          text = text.replace(regex, `<a href="${url}" class="auto-link">${keyword}</a>`);
          hasChanges = true;
        }
      });

      if (hasChanges) {
        const wrapper = document.createElement('span');
        wrapper.innerHTML = text;
        textNode.parentNode.replaceChild(wrapper, textNode);
        
        // Move all child nodes to replace the wrapper
        while (wrapper.firstChild) {
          wrapper.parentNode.insertBefore(wrapper.firstChild, wrapper);
        }
        wrapper.remove();
      }
    });
  }

  // ===== PROJECT FILTERING =====
  setupProjectFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(button => {
      button.addEventListener('click', () => {
        const filter = button.getAttribute('data-filter');
        
        // Update active button
        filterButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Filter projects
        projectCards.forEach(card => {
          const categories = card.getAttribute('data-category').split(' ');
          
          if (filter === 'all' || categories.includes(filter)) {
            card.style.display = 'block';
            card.classList.add('fade-in', 'visible');
          } else {
            card.style.display = 'none';
            card.classList.remove('visible');
          }
        });

        // Announce to screen readers
        const visibleCount = document.querySelectorAll('.project-card[style="display: block"]').length;
        this.announceToScreenReader(`Showing ${visibleCount} projects for ${filter === 'all' ? 'all categories' : filter}`);
      });
    });
  }

  // ===== QUIZ FUNCTIONALITY =====
  setupQuiz() {
    const quizContainers = document.querySelectorAll('.quiz-container');
    
    quizContainers.forEach(container => {
      const options = container.querySelectorAll('.quiz-option');
      const feedback = container.querySelector('.quiz-feedback');
      let answered = false;

      options.forEach(option => {
        option.addEventListener('click', () => {
          if (answered) return;
          
          answered = true;
          const isCorrect = option.getAttribute('data-correct') === 'true';
          
          options.forEach(opt => {
            opt.disabled = true;
            if (opt.getAttribute('data-correct') === 'true') {
              opt.classList.add('correct');
            } else if (opt === option && !isCorrect) {
              opt.classList.add('incorrect');
            }
          });

          // Show feedback
          if (feedback) {
            feedback.textContent = isCorrect 
              ? '✅ Correct! Well done.' 
              : '❌ Incorrect. The correct answer is highlighted above.';
            feedback.setAttribute('aria-live', 'polite');
            feedback.style.display = 'block';
          }

          // Announce result to screen readers
          this.announceToScreenReader(
            isCorrect ? 'Correct answer selected' : 'Incorrect answer. The correct answer has been highlighted'
          );
        });
      });
    });
  }

  // ===== FORM VALIDATION =====
  setupFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');
    
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const isValid = this.validateForm(form);
        
        if (isValid) {
          this.handleFormSubmission(form);
        }
      });

      // Real-time validation
      const inputs = form.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        input.addEventListener('blur', () => {
          this.validateField(input);
        });
        
        input.addEventListener('input', () => {
          // Clear error state on input
          input.classList.remove('is-invalid');
          const feedback = input.nextElementSibling;
          if (feedback && feedback.classList.contains('invalid-feedback')) {
            feedback.style.display = 'none';
          }
        });
      });
    });
  }

  validateForm(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    let isValid = true;

    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  validateField(field) {
    const value = field.value.trim();
    const type = field.type;
    const required = field.hasAttribute('required');
    let isValid = true;
    let message = '';

    // Required field validation
    if (required && !value) {
      isValid = false;
      message = 'This field is required.';
    }
    // Email validation
    else if (type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        message = 'Please enter a valid email address.';
      }
    }
    // Name validation (no numbers or special characters)
    else if (field.name === 'name' && value) {
      const nameRegex = /^[a-zA-Z\s]+$/;
      if (!nameRegex.test(value)) {
        isValid = false;
        message = 'Name should only contain letters and spaces.';
      }
    }
    // Message length validation
    else if (field.name === 'message' && value && value.length < 10) {
      isValid = false;
      message = 'Message should be at least 10 characters long.';
    }

    this.showFieldValidation(field, isValid, message);
    return isValid;
  }

  showFieldValidation(field, isValid, message) {
    field.classList.toggle('is-invalid', !isValid);
    field.classList.toggle('is-valid', isValid && field.value.trim());

    let feedback = field.nextElementSibling;
    if (!feedback || !feedback.classList.contains('invalid-feedback')) {
      feedback = document.createElement('div');
      feedback.classList.add('invalid-feedback');
      field.parentNode.insertBefore(feedback, field.nextSibling);
    }

    feedback.textContent = message;
    feedback.style.display = isValid ? 'none' : 'block';
  }

  handleFormSubmission(form) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Sending...';

    // Simulate form submission (replace with actual submission logic)
    setTimeout(() => {
      // Show success message
      const successMessage = document.createElement('div');
      successMessage.className = 'alert alert-success mt-3';
      successMessage.innerHTML = '✅ Thank you! Your message has been sent successfully.';
      form.appendChild(successMessage);

      // Reset form
      form.reset();
      form.querySelectorAll('.is-valid, .is-invalid').forEach(field => {
        field.classList.remove('is-valid', 'is-invalid');
      });

      // Reset button
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;

      // Remove success message after 5 seconds
      setTimeout(() => {
        successMessage.remove();
      }, 5000);

      // Announce success to screen readers
      this.announceToScreenReader('Form submitted successfully');
    }, 2000);
  }

  // ===== NAVIGATION FUNCTIONALITY =====
  setupNavigation() {
    // Highlight active page in navigation
    const currentPage = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '/' && href === '/index.html')) {
        link.classList.add('active');
      }
    });

    // Mobile menu accessibility
    const navbarToggler = document.querySelector('.navbar-toggler');
    const navbarCollapse = document.querySelector('.navbar-collapse');
    
    if (navbarToggler && navbarCollapse) {
      navbarToggler.addEventListener('click', () => {
        const expanded = navbarToggler.getAttribute('aria-expanded') === 'true';
        navbarToggler.setAttribute('aria-expanded', !expanded);
      });
    }
  }

  // ===== FADE IN ANIMATION =====
  setupFadeInAnimation() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    // Observe elements with fade-in class
    document.querySelectorAll('.fade-in').forEach(el => {
      observer.observe(el);
    });
  }

  // ===== FULL STACK DEMO =====
  setupFullStackDemo() {
    const demoContainer = document.querySelector('.fullstack-demo');
    if (!demoContainer) return;

    const loadProjectsBtn = document.querySelector('.load-projects-btn');
    const projectsList = document.querySelector('.projects-list');

    if (loadProjectsBtn && projectsList) {
      loadProjectsBtn.addEventListener('click', async () => {
        loadProjectsBtn.disabled = true;
        loadProjectsBtn.innerHTML = '<span class="loading"></span> Loading...';

        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Load projects data
          const projects = await this.loadProjectsData();
          this.renderProjectsList(projects, projectsList);
          
          loadProjectsBtn.textContent = 'Projects Loaded!';
          loadProjectsBtn.classList.add('btn-success');
          
          // Announce to screen readers
          this.announceToScreenReader(`${projects.length} projects loaded successfully`);
        } catch (error) {
          loadProjectsBtn.textContent = 'Error Loading Projects';
          loadProjectsBtn.classList.add('btn-danger');
          console.error('Error loading projects:', error);
        }
      });
    }
  }

  async loadProjectsData() {
    // Try to load from projects.json, fallback to sample data
    try {
      const response = await fetch('/projects.json');
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      console.log('projects.json not found, using sample data');
    }

    // Sample projects data
    return [
      {
        title: "E-Commerce Website",
        description: "Full-stack online store with payment integration",
        stack: ["React", "Node.js", "MongoDB", "Stripe"],
        category: "fullstack"
      },
      {
        title: "Weather Dashboard",
        description: "Responsive weather app with geolocation",
        stack: ["HTML", "CSS", "JavaScript", "OpenWeather API"],
        category: "frontend"
      },
      {
        title: "Task Management API",
        description: "RESTful API for task management system",
        stack: ["Express.js", "MongoDB", "JWT", "Bcrypt"],
        category: "backend"
      }
    ];
  }

  renderProjectsList(projects, container) {
    container.innerHTML = projects.map(project => `
      <div class="col-md-4 mb-3">
        <div class="card h-100 fade-in">
          <div class="card-body">
            <h5 class="card-title">${project.title}</h5>
            <p class="card-text">${project.description}</p>
            <div class="mb-2">
              ${project.stack.map(tech => `<span class="badge badge-primary me-1">${tech}</span>`).join('')}
            </div>
            <small class="text-muted">Category: ${project.category}</small>
          </div>
        </div>
      </div>
    `).join('');

    // Trigger fade-in animation for new elements
    setTimeout(() => {
      container.querySelectorAll('.fade-in').forEach(el => {
        el.classList.add('visible');
      });
    }, 100);
  }

  // ===== UTILITY FUNCTIONS =====
  announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    
    document.body.appendChild(announcement);
    
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }

  // Debounce function for performance
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// ===== ADDITIONAL UTILITY FUNCTIONS =====

// Smooth scroll for anchor links
function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}

// Keyboard navigation improvements
function setupKeyboardNavigation() {
  document.addEventListener('keydown', (e) => {
    // Skip to main content with Alt+M
    if (e.altKey && e.key === 'm') {
      e.preventDefault();
      const main = document.querySelector('main');
      if (main) {
        main.focus();
        main.scrollIntoView({ behavior: 'smooth' });
      }
    }
    
    // Close modals with Escape key
    if (e.key === 'Escape') {
      const openModal = document.querySelector('.modal.show');
      if (openModal) {
        const closeBtn = openModal.querySelector('.btn-close');
        if (closeBtn) closeBtn.click();
      }
    }
  });
}

// Performance monitoring
function logPerformanceMetrics() {
  if ('performance' in window) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        const perfData = performance.getEntriesByType('navigation')[0];
        console.log('Page Load Performance:', {
          'DOM Content Loaded': perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
          'Load Complete': perfData.loadEventEnd - perfData.loadEventStart,
          'Total Load Time': perfData.loadEventEnd - perfData.fetchStart
        });
      }, 0);
    });
  }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  // Initialize main app
  new PortfolioApp();
  
  // Setup additional features
  setupSmoothScroll();
  setupKeyboardNavigation();
  
  // Log performance metrics in development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    logPerformanceMetrics();
  }
  
  console.log('🚀 Portfolio website initialized successfully!');
});

// Service Worker registration (for PWA capabilities)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

// Export for testing purposes
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PortfolioApp };
}

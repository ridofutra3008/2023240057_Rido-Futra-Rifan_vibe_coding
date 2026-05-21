/**
 * EcoGenesis - Core Frontend Logic
 */

document.addEventListener('DOMContentLoaded', () => {

  // --- 1. DOM Elements ---
  const header = document.querySelector('.header');
  const views = {
    home: document.getElementById('home-view'),
    services: document.getElementById('services-view'),
    admin: document.getElementById('admin-view')
  };
  
  // Navigation Links
  const navLogo = document.getElementById('nav-logo');
  const linkServices = document.getElementById('link-services');
  const linkAbout = document.getElementById('link-about');
  const linkProjects = document.getElementById('link-projects');
  const linkImpact = document.getElementById('link-impact');
  const linkAdmin = document.getElementById('link-admin');
  const btnContactNav = document.getElementById('btn-contact-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  
  // Home Buttons
  const heroBtnJoin = document.getElementById('hero-btn-join');
  const heroBtnExplore = document.getElementById('hero-btn-explore');
  const installationsViewAll = document.getElementById('installations-view-all');
  
  // Contact Form & Success Card (Public)
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const btnSuccessClose = document.getElementById('btn-success-close');
  const formFields = contactForm.querySelectorAll('input, select, textarea');

  // Stats Counters
  const statNumbers = document.querySelectorAll('.stat-number');

  // Admin Dashboard Elements
  const inquiriesTableBody = document.getElementById('inquiries-table-body');
  const summaryTotalCount = document.getElementById('summary-total-count');
  const btnAddInquiry = document.getElementById('btn-add-inquiry');
  
  // Modal Elements
  const inquiryModal = document.getElementById('inquiry-modal');
  const modalForm = document.getElementById('modal-form');
  const modalTitle = document.getElementById('modal-title');
  const modalInquiryId = document.getElementById('modal-inquiry-id');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const btnCancelModal = document.getElementById('btn-cancel-modal');
  const modalFormFields = modalForm.querySelectorAll('input, select, textarea');

  // Cache to store loaded inquiries for easy edit lookup
  let inquiriesCache = [];
  const API_BASE = window.location.port === '3000' ? '' : 'http://localhost:3000';

  // --- 2. SPA Router / View Switcher ---
  let activeView = 'home'; // default view

  function switchView(targetView) {
    if (activeView === targetView) return;

    // Remove active class from current view
    views[activeView].classList.remove('active');
    
    // Add active class to new view after a micro-delay for smooth transition
    setTimeout(() => {
      views[activeView].style.display = 'none';
      views[targetView].style.display = 'block';
      
      setTimeout(() => {
        views[targetView].classList.add('active');
        
        // Update navbar active state
        let label = '';
        if (targetView === 'services') label = 'Services';
        else if (targetView === 'admin') label = 'Admin';
        updateActiveNavLink(label);

        // Load data if switching to admin dashboard
        if (targetView === 'admin') {
          loadInquiries();
        }
      }, 50);
    }, 250); // Matches transitions in CSS

    activeView = targetView;
  }

  function updateActiveNavLink(label) {
    navLinks.forEach(link => {
      if (link.textContent.trim() === label) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // Handle Navbar Scroll Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    // Auto highlight active section based on scroll only in home view
    if (activeView === 'home') {
      highlightSectionOnScroll();
    }
  });

  function highlightSectionOnScroll() {
    const scrollPosition = window.scrollY + 120; // offset header height + padding
    
    const sections = [
      { id: 'hero', link: null },
      { id: 'about-sec', link: linkAbout },
      { id: 'projects-sec', link: linkProjects },
      { id: 'impact-sec', link: linkImpact }
    ];

    sections.forEach(sec => {
      const el = document.getElementById(sec.id);
      if (!el) return;
      
      const top = el.offsetTop;
      const height = el.offsetHeight;
      
      if (scrollPosition >= top && scrollPosition < top + height) {
        // Clear all except Services/Admin if scrolled in home
        navLinks.forEach(l => {
          if (l !== linkServices && l !== linkAdmin) l.classList.remove('active');
        });
        if (sec.link) sec.link.classList.add('active');
      }
    });
  }

  // Helper function to smooth scroll to an element on home page
  function scrollToHomeSection(sectionId) {
    switchView('home');
    setTimeout(() => {
      const section = document.getElementById(sectionId);
      if (section) {
        const headerOffset = header.offsetHeight;
        const elementPosition = section.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 300); // Wait for transition if switching views
  }

  // --- 3. Click Event Listeners ---

  // Logo (Go Home)
  navLogo.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Navigation Links
  linkServices.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  linkAbout.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('about-sec');
  });

  linkProjects.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('projects-sec');
  });

  linkImpact.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('impact-sec');
  });

  linkAdmin.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  btnContactNav.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('contact-sec');
  });

  // Hero Actions
  heroBtnJoin.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('contact-sec');
  });

  heroBtnExplore.addEventListener('click', (e) => {
    e.preventDefault();
    scrollToHomeSection('projects-sec');
  });

  installationsViewAll.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Footer navigation actions
  document.querySelectorAll('.footer-link-action').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      const dataTab = link.getAttribute('data-tab');
      
      if (href === '#services') {
        switchView('services');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Highlight specific cards or scroll to grid if tab specified
        if (dataTab) {
          setTimeout(() => {
            let selector = '.service-card-large';
            if (dataTab === 'wind') selector = '.service-card-wind';
            if (dataTab === 'hydro') selector = '.service-card-small:nth-of-type(1)';
            
            const card = document.querySelector(selector);
            if (card) {
              card.scrollIntoView({ behavior: 'smooth', block: 'center' });
              card.style.transform = 'scale(1.02)';
              setTimeout(() => card.style.transform = '', 1000);
            }
          }, 400);
        }
      } else if (href === '#about') {
        scrollToHomeSection('about-sec');
      } else if (href === '#projects') {
        scrollToHomeSection('projects-sec');
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  });

  // --- 4. Stat Counter Animation ---
  const animateStats = () => {
    statNumbers.forEach(stat => {
      const target = parseInt(stat.getAttribute('data-target'), 10);
      const suffix = stat.getAttribute('data-suffix') || '';
      let current = 0;
      
      // Determine step & speed based on target size
      const duration = 1500; // 1.5 seconds total
      const steps = 60;
      const stepValue = Math.ceil(target / steps);
      const intervalTime = duration / steps;
      
      const counter = setInterval(() => {
        current += stepValue;
        if (current >= target) {
          // Final value formatting
          if (target >= 1000) {
            stat.textContent = (target / 1000) + 'k' + suffix;
          } else {
            stat.textContent = target + suffix;
          }
          clearInterval(counter);
        } else {
          if (current >= 1000) {
            stat.textContent = (current / 1000).toFixed(0) + 'k' + suffix;
          } else {
            stat.textContent = current + suffix;
          }
        }
      }, intervalTime);
    });
  };

  // Run statistics counter when visible using Intersection Observer
  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateStats();
        observer.unobserve(entry.target); // run only once
      }
    });
  }, { threshold: 0.1 });

  const statsSection = document.getElementById('impact-sec');
  if (statsSection) {
    statsObserver.observe(statsSection);
  }

  // --- 5. Form Validation & Helper ---

  // Real-time validation visual fixes on input
  function setupRealtimeValidation(fields) {
    fields.forEach(field => {
      field.addEventListener('input', () => {
        if (field.value.trim() !== '') {
          field.parentElement.classList.remove('invalid');
        }
      });
      
      if (field.tagName === 'SELECT') {
        field.addEventListener('change', () => {
          if (field.value !== '') {
            field.parentElement.parentElement.classList.remove('invalid');
          }
        });
      }
    });
  }

  setupRealtimeValidation(formFields);
  setupRealtimeValidation(modalFormFields);

  // Helper to validate email format
  function validateEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).toLowerCase());
  }

  // Generic form fields validator
  function validateForm(form, fields) {
    let isValid = true;
    
    fields.forEach(field => {
      const group = field.parentElement;
      const val = field.value.trim();

      if (field.hasAttribute('required')) {
        if (val === '') {
          if (field.tagName === 'SELECT') {
            field.parentElement.parentElement.classList.add('invalid');
          } else {
            group.classList.add('invalid');
          }
          isValid = false;
        } else if (field.type === 'email' && !validateEmail(val)) {
          group.classList.add('invalid');
          isValid = false;
        } else {
          if (field.tagName === 'SELECT') {
            field.parentElement.parentElement.classList.remove('invalid');
          } else {
            group.classList.remove('invalid');
          }
        }
      }
    });
    
    return isValid;
  }

  // Reset form visual validation states
  function resetFormValidation(fields) {
    fields.forEach(field => {
      if (field.tagName === 'SELECT') {
        field.parentElement.parentElement.classList.remove('invalid');
      } else {
        field.parentElement.classList.remove('invalid');
      }
    });
  }

  // --- 6. Public Contact Form Submission (CREATE API) ---
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (validateForm(contactForm, formFields)) {
      // Gather Form Data
      const payload = {
        first_name: document.getElementById('firstName').value,
        last_name: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        interest: document.getElementById('interest').value,
        message: document.getElementById('message').value
      };

      // POST to sqlite database
      fetch(`${API_BASE}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        console.log('EcoGenesis - Inquiry Saved to SQLite:', data);
        // Show Success Message overlay
        formSuccess.classList.add('show');
      })
      .catch(err => {
        console.error('Error saving inquiry:', err);
        alert('Failed to send inquiry to the database. Please try again.');
      });
    }
  });

  // Close Success Message & Reset Form
  btnSuccessClose.addEventListener('click', () => {
    formSuccess.classList.remove('show');
    contactForm.reset();
    resetFormValidation(formFields);
  });

  // --- 7. CRUD - SQLite READ Operation ---
  function loadInquiries() {
    inquiriesTableBody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center table-empty-state">Loading inquiries database...</td>
      </tr>
    `;

    fetch(`${API_BASE}/api/inquiries`)
      .then(res => res.json())
      .then(resData => {
        if (resData.message === 'success') {
          inquiriesCache = resData.data;
          renderTable(inquiriesCache);
        } else {
          throw new Error('Failed to retrieve inquiries');
        }
      })
      .catch(err => {
        console.error('Error loading inquiries:', err);
        inquiriesTableBody.innerHTML = `
          <tr>
            <td colspan="6" class="text-center table-empty-state" style="color: #dc2626;">Error reading inquiries database. Make sure server is running.</td>
          </tr>
        `;
      });
  }

  function renderTable(inquiries) {
    // Update summary count
    summaryTotalCount.textContent = inquiries.length;

    if (inquiries.length === 0) {
      inquiriesTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center table-empty-state">No inquiries found in database. Fill out the contact form to populate.</td>
        </tr>
      `;
      return;
    }

    inquiriesTableBody.innerHTML = inquiries.map(inq => {
      const formattedDate = new Date(inq.created_at).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      return `
        <tr data-id="${inq.id}">
          <td style="font-weight: 600; color: var(--color-primary);">${escapeHtml(inq.first_name)} ${escapeHtml(inq.last_name)}</td>
          <td><a href="mailto:${escapeHtml(inq.email)}" style="text-decoration: underline; color: var(--color-slate-700);">${escapeHtml(inq.email)}</a></td>
          <td>
            <span style="font-size: 0.8rem; padding: 4px 8px; border-radius: 4px; font-weight: 700; background-color: var(--color-slate-100); color: var(--color-primary-light);">
              ${escapeHtml(inq.interest)}
            </span>
          </td>
          <td style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(inq.message)}">
            ${escapeHtml(inq.message)}
          </td>
          <td style="font-size: 0.85rem; color: var(--color-slate-500);">${formattedDate}</td>
          <td>
            <div class="action-buttons-cell">
              <button class="btn-action btn-edit-action" data-id="${inq.id}" title="Edit inquiry">
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
              <button class="btn-action btn-delete-action" data-id="${inq.id}" title="Delete inquiry">
                <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  <line x1="10" y1="11" x2="10" y2="17"></line>
                  <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    // Attach CRUD Table Actions Event Listeners
    document.querySelectorAll('.btn-edit-action').forEach(btn => {
      btn.addEventListener('click', () => openModal(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.btn-delete-action').forEach(btn => {
      btn.addEventListener('click', () => deleteInquiry(btn.getAttribute('data-id')));
    });
  }

  // Simple HTML Escaper to prevent XSS in SQLite contents display
  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // --- 8. CRUD - CREATE & UPDATE Modal Actions ---
  
  function openModal(id = null) {
    resetFormValidation(modalFormFields);
    modalForm.reset();

    if (id) {
      // EDIT MODE
      modalTitle.textContent = "Edit Inquiry";
      modalInquiryId.value = id;
      
      const inquiry = inquiriesCache.find(inq => inq.id == id);
      if (inquiry) {
        document.getElementById('modal-firstName').value = inquiry.first_name;
        document.getElementById('modal-lastName').value = inquiry.last_name;
        document.getElementById('modal-email').value = inquiry.email;
        document.getElementById('modal-interest').value = inquiry.interest;
        document.getElementById('modal-message').value = inquiry.message;
      }
    } else {
      // ADD MODE
      modalTitle.textContent = "Add New Inquiry";
      modalInquiryId.value = "";
    }

    inquiryModal.classList.add('show');
  }

  function closeModal() {
    inquiryModal.classList.remove('show');
    modalForm.reset();
  }

  // Modal Buttons Close
  btnAddInquiry.addEventListener('click', () => openModal());
  btnCloseModal.addEventListener('click', closeModal);
  btnCancelModal.addEventListener('click', closeModal);

  // Modal overlay click close
  inquiryModal.addEventListener('click', (e) => {
    if (e.target === inquiryModal) {
      closeModal();
    }
  });

  // Handle Modal Form Submit (CREATE / UPDATE)
  modalForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (validateForm(modalForm, modalFormFields)) {
      const id = modalInquiryId.value;
      const payload = {
        first_name: document.getElementById('modal-firstName').value,
        last_name: document.getElementById('modal-lastName').value,
        email: document.getElementById('modal-email').value,
        interest: document.getElementById('modal-interest').value,
        message: document.getElementById('modal-message').value
      };

      const url = id ? `${API_BASE}/api/inquiries/${id}` : `${API_BASE}/api/inquiries`;
      const method = id ? 'PUT' : 'POST';

      fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => {
        if (!res.ok) throw new Error('API request failed');
        return res.json();
      })
      .then(data => {
        console.log(`EcoGenesis - SQLite Inquiry ${id ? 'Updated' : 'Added'}:`, data);
        closeModal();
        loadInquiries(); // reload dashboard
      })
      .catch(err => {
        console.error('Error saving modal form:', err);
        alert('Failed to save inquiry. Please check the network connection.');
      });
    }
  });

  // --- 9. CRUD - DELETE Operation ---
  function deleteInquiry(id) {
    const inquiry = inquiriesCache.find(inq => inq.id == id);
    const clientName = inquiry ? `${inquiry.first_name} ${inquiry.last_name}` : 'this inquiry';
    
    if (confirm(`Are you sure you want to delete the inquiry from ${clientName}?`)) {
      fetch(`${API_BASE}/api/inquiries/${id}`, {
        method: 'DELETE'
      })
      .then(res => {
        if (!res.ok) throw new Error('Delete request failed');
        return res.json();
      })
      .then(data => {
        console.log('EcoGenesis - Inquiry deleted from SQLite ID:', id);
        loadInquiries(); // reload dashboard
      })
      .catch(err => {
        console.error('Error deleting inquiry:', err);
        alert('Failed to delete inquiry. Please try again.');
      });
    }
  }

});

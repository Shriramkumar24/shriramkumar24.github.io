/* =========================================================
   script.js
   Handles: footer year, navbar scroll state, mobile menu,
   active section highlighting, scroll reveal (with reduced
   motion support), back-to-top button, and form validation.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const getScrollBehavior = () => (reducedMotionQuery.matches ? "auto" : "smooth");

  /* -------------------------------------------------------
     1. Footer copyright year
     ------------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -------------------------------------------------------
     2. Mobile menu (hamburger toggle)
     ------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  const setMenu = (open) => {
    if (!navToggle || !navMenu) return;
    navToggle.classList.toggle("open", open);
    navMenu.classList.toggle("open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      setMenu(!navMenu.classList.contains("open"));
    });

    // Close menu when a navigation link is clicked
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenu(false));
    });

    // Close menu when Escape is pressed and return focus to toggle button
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        setMenu(false);
        navToggle.focus();
      }
    });

    // Close menu if clicking outside the menu and toggle button
    document.addEventListener("click", (event) => {
      if (
        navMenu.classList.contains("open") &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenu(false);
      }
    });
  }

  /* -------------------------------------------------------
     3. Navbar background, back-to-top, and active nav link
     ------------------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  const updateActiveNav = () => {
    if (!sections.length || !navLinks.length) return;

    const navHeight = navbar ? navbar.offsetHeight : 68;
    const scrollPos = window.scrollY;
    const atBottom =
      window.innerHeight + scrollPos >= document.documentElement.scrollHeight - 4;

    let currentId = sections[0].id;

    if (atBottom) {
      currentId = sections[sections.length - 1].id;
    } else {
      const offset = scrollPos + navHeight + 60;
      for (const section of sections) {
        if (section.offsetTop <= offset) {
          currentId = section.id;
        }
      }
    }

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${currentId}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const handleScroll = () => {
    if (navbar) {
      navbar.classList.toggle("scrolled", window.scrollY > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle("show", window.scrollY > 400);
    }
    updateActiveNav();
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  /* -------------------------------------------------------
     4. Back-to-top button
     ------------------------------------------------------- */
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: getScrollBehavior() });
    });
  }

  /* -------------------------------------------------------
     5. Scroll reveal animation (respects reduced motion)
     ------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");

  const showAllReveals = () => {
    revealElements.forEach((el) => el.classList.add("visible"));
  };

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    showAllReveals();
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -24px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------------------------------------------
     6. Contact form validation
     NOTE: Validation runs in the browser only. Connect a backend
     or form service (Formspree, Netlify Forms) to send emails.
     ------------------------------------------------------- */
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");

  if (form && statusEl) {
    const rules = {
      name: {
        test: (value) => value.trim().length >= 2,
        message: "Please enter your name (at least 2 characters)."
      },
      email: {
        test: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
        message: "Please enter a valid email address."
      },
      subject: {
        test: (value) => value.trim().length >= 3,
        message: "Please enter a subject (at least 3 characters)."
      },
      message: {
        test: (value) => value.trim().length >= 10,
        message: "Please write a message (at least 10 characters)."
      }
    };

    const validateField = (field) => {
      const rule = rules[field.name];
      const errorEl = document.getElementById(`${field.name}-error`);
      if (!rule || !errorEl) return true;

      const isValid = rule.test(field.value);
      field.setAttribute("aria-invalid", String(!isValid));
      errorEl.textContent = isValid ? "" : rule.message;
      return isValid;
    };

    // Clear or update inline errors as the user corrects the field
    Object.keys(rules).forEach((name) => {
      const field = form.elements[name];
      if (!field) return;

      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      statusEl.textContent = "";

      let firstInvalid = null;
      Object.keys(rules).forEach((name) => {
        const field = form.elements[name];
        if (!field) return;

        const valid = validateField(field);
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Valid submission placeholder (replace with fetch() to a form endpoint)
      statusEl.textContent =
        "Thanks! Your message passed validation. Connect a backend or form service to deliver it by email.";
      form.reset();

      Object.keys(rules).forEach((name) => {
        const field = form.elements[name];
        if (field) field.removeAttribute("aria-invalid");
      });
    });
  }

  /* -------------------------------------------------------
     7. Smooth scrolling and focus management for anchor links
     ------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      const targetId = href ? href.slice(1) : "";
      if (!targetId) return;

      const target = document.getElementById(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  });

  /* -------------------------------------------------------
     8. Placeholder project links (prevent broken navigation)
     Remove .placeholder-link once real URLs are added.
     ------------------------------------------------------- */
  document.querySelectorAll(".placeholder-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
    });
  });
});

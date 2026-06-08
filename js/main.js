const mobileToggle = document.querySelector(".mobile-toggle");
const nav = document.querySelector(".nav");
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
const header = document.querySelector(".header");
const sections = document.querySelectorAll("section[id]");
const revealElements = document.querySelectorAll("[data-reveal]");
const faqItems = document.querySelectorAll(".faq-item");
const partnerTrack = document.querySelector(".partners-track");
const counters = document.querySelectorAll(".hero-stats strong[data-count]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setMenuState(isOpen) {
  if (!mobileToggle || !nav) {
    return;
  }

  nav.classList.toggle("active", isOpen);
  mobileToggle.setAttribute("aria-expanded", String(isOpen));
  document.body.classList.toggle("menu-open", isOpen);
}

if (mobileToggle && nav) {
  mobileToggle.addEventListener("click", () => {
    const isOpen = !nav.classList.contains("active");
    setMenuState(isOpen);
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setMenuState(false);
  });
});

faqItems.forEach((item) => {
  const button = item.querySelector("button");
  const content = item.querySelector(".faq-content");

  if (!button || !content) {
    return;
  }

  button.setAttribute("aria-expanded", String(item.classList.contains("active")));
  content.style.maxHeight = item.classList.contains("active") ? `${content.scrollHeight}px` : "0px";

  button.addEventListener("click", () => {
    const isActive = item.classList.contains("active");

    faqItems.forEach((faq) => {
      faq.classList.remove("active");
      const faqButton = faq.querySelector("button");
      const faqContent = faq.querySelector(".faq-content");
      faqButton?.setAttribute("aria-expanded", "false");
      if (faqContent) {
        faqContent.style.maxHeight = "0px";
      }
    });

    if (!isActive) {
      item.classList.add("active");
      button.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => {
        content.style.maxHeight = `${content.scrollHeight}px`;
      });
    }
  });
});

window.addEventListener("resize", () => {
  faqItems.forEach((item) => {
    const content = item.querySelector(".faq-content");

    if (!content || !item.classList.contains("active")) {
      return;
    }

    content.style.maxHeight = `${content.scrollHeight}px`;
  });
});

function syncHeaderState() {
  if (!header) {
    return;
  }

  header.classList.toggle("scrolled", window.scrollY > 24);
}

function setActiveLink() {
  let currentSectionId = "";

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 160;
    const sectionHeight = section.offsetHeight;

    if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
      currentSectionId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentSectionId}`);
  });
}

function smoothScrollTo(targetId) {
  const target = document.querySelector(targetId);

  if (!target) {
    return;
  }

  const offset = header ? header.offsetHeight + 18 : 100;
  const top = target.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({
    top,
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const href = anchor.getAttribute("href");

    if (!href || href === "#") {
      return;
    }

    const target = document.querySelector(href);

    if (!target) {
      return;
    }

    event.preventDefault();
    smoothScrollTo(href);
  });
});

if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -50px 0px",
    }
  );

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("revealed"));
}

let countersStarted = false;

function animateCounter(element) {
  const targetValue = Number(element.dataset.count || 0);
  const originalText = element.textContent || "";
  const suffix = originalText.replace(/[0-9]/g, "");
  const duration = 1200;
  const startTime = performance.now();

  function updateCounter(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.round(targetValue * eased);

    element.textContent = `${currentValue}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(updateCounter);
    }
  }

  requestAnimationFrame(updateCounter);
}

if (counters.length) {
  const statsObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !countersStarted) {
          counters.forEach((counter) => animateCounter(counter));
          countersStarted = true;
          observer.disconnect();
        }
      });
    },
    {
      threshold: 0.45,
    }
  );

  statsObserver.observe(counters[0].closest(".hero-stats"));
}

if (partnerTrack) {
  partnerTrack.addEventListener("mouseenter", () => {
    partnerTrack.style.animationPlayState = "paused";
  });

  partnerTrack.addEventListener("mouseleave", () => {
    partnerTrack.style.animationPlayState = "running";
  });
}

window.addEventListener("scroll", () => {
  syncHeaderState();
  setActiveLink();
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 980) {
    setMenuState(false);
  }
});

syncHeaderState();
setActiveLink();
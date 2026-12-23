"use strict";

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [
  ...scope.querySelectorAll(selector),
];

// Поточний рік у футері
const yearElement = qs("#year");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Мобільне меню
const menuButton = qs(".menu-toggle");
const mainNav = qs(".main-nav");

function closeMenu() {
  if (!mainNav || !menuButton) {
    return;
  }

  mainNav.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
}

if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  qsa(".main-nav a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 920) {
      closeMenu();
    }
  });
}

// Плавна поява блоків під час прокручування
const revealElements = qsa(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px",
    }
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
}

// Анімовані лічильники
const counters = qsa("[data-counter]");

function animateCounter(element) {
  const target = Number(element.dataset.counter);

  if (!Number.isFinite(target)) {
    return;
  }

  const duration = 1300;
  const startedAt = performance.now();

  function tick(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.round(target * easedProgress);

    element.textContent = currentValue.toLocaleString("uk-UA");

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

if ("IntersectionObserver" in window) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.6,
    }
  );

  counters.forEach((counter) => {
    counterObserver.observe(counter);
  });
} else {
  counters.forEach((counter) => {
    animateCounter(counter);
  });
}

// Карусель відгуків
const carousel = qs("[data-carousel]");

if (carousel) {
  const track = qs(".carousel-track", carousel);
  const cards = qsa(".review-card", carousel);
  const prevButton = qs(".carousel-button--prev", carousel);
  const nextButton = qs(".carousel-button--next", carousel);
  const dotsContainer = qs(".carousel-dots", carousel);

  let currentIndex = 0;
  let timer = null;

  function getVisibleCardsCount() {
    if (window.innerWidth <= 720) {
      return 1;
    }

    if (window.innerWidth <= 920) {
      return 2;
    }

    return 3;
  }

  function getMaxIndex() {
    return Math.max(0, cards.length - getVisibleCardsCount());
  }

  function updateCarousel() {
    if (!track || cards.length === 0) {
      return;
    }

    currentIndex = Math.min(currentIndex, getMaxIndex());

    const cardWidth = cards[0].getBoundingClientRect().width;
    const trackStyles = window.getComputedStyle(track);
    const gap = parseFloat(trackStyles.gap) || 0;
    const offset = currentIndex * (cardWidth + gap);

    track.style.transform = `translateX(-${offset}px)`;

    if (dotsContainer) {
      const dots = qsa("button", dotsContainer);

      dots.forEach((dot, dotIndex) => {
        dot.classList.toggle("is-active", dotIndex === currentIndex);
      });
    }

    if (prevButton) {
      prevButton.disabled = currentIndex === 0;
    }

    if (nextButton) {
      nextButton.disabled = currentIndex === getMaxIndex();
    }
  }

  function showNextSlide() {
    currentIndex = currentIndex >= getMaxIndex() ? 0 : currentIndex + 1;

    updateCarousel();
  }

  function restartTimer() {
    window.clearInterval(timer);

    timer = window.setInterval(() => {
      showNextSlide();
    }, 6000);
  }

  if (dotsContainer) {
    cards.forEach((card, dotIndex) => {
      const dot = document.createElement("button");

      dot.type = "button";
      dot.setAttribute("aria-label", `Показати відгук ${dotIndex + 1}`);

      dot.addEventListener("click", () => {
        currentIndex = Math.min(dotIndex, getMaxIndex());

        updateCarousel();
        restartTimer();
      });

      dotsContainer.append(dot);
    });
  }

  if (prevButton) {
    prevButton.addEventListener("click", () => {
      currentIndex = Math.max(0, currentIndex - 1);

      updateCarousel();
      restartTimer();
    });
  }

  if (nextButton) {
    nextButton.addEventListener("click", () => {
      currentIndex = currentIndex >= getMaxIndex() ? 0 : currentIndex + 1;

      updateCarousel();
      restartTimer();
    });
  }

  carousel.addEventListener("mouseenter", () => {
    window.clearInterval(timer);
  });

  carousel.addEventListener("mouseleave", () => {
    restartTimer();
  });

  carousel.addEventListener("focusin", () => {
    window.clearInterval(timer);
  });

  carousel.addEventListener("focusout", () => {
    restartTimer();
  });

  window.addEventListener("resize", () => {
    updateCarousel();
  });

  updateCarousel();
  restartTimer();
}

// FAQ: одночасно відкритий лише один пункт
const faqItems = qsa(".faq-list details");

faqItems.forEach((details) => {
  details.addEventListener("toggle", () => {
    if (!details.open) {
      return;
    }

    faqItems.forEach((otherDetails) => {
      if (otherDetails !== details) {
        otherDetails.open = false;
      }
    });
  });
});

// Модальне вікно консультації
const modal = qs("#consultation-modal");
const modalCloseButton = modal ? qs(".modal-close", modal) : null;

const consultationForm = qs("#consultation-form");
const formStatus = consultationForm
  ? qs(".form-status", consultationForm)
  : null;

function openModal() {
  if (!modal) {
    return;
  }

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "");
  }

  document.body.classList.add("modal-open");

  requestAnimationFrame(() => {
    const firstInput = qs("input, textarea, select", modal);

    if (firstInput) {
      firstInput.focus();
    }
  });
}

function closeModal() {
  if (!modal) {
    return;
  }

  if (typeof modal.close === "function" && modal.open) {
    modal.close();
  } else {
    modal.removeAttribute("open");
  }

  document.body.classList.remove("modal-open");

  if (formStatus) {
    formStatus.textContent = "";
  }
}

qsa("[data-open-modal]").forEach((button) => {
  button.addEventListener("click", openModal);
});

if (modalCloseButton) {
  modalCloseButton.addEventListener("click", closeModal);
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  modal.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
  });

  modal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeModal();
  });
}

// Надсилання форми
if (consultationForm) {
  consultationForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const requiredFields = qsa("[required]", consultationForm);

    let formIsValid = true;

    requiredFields.forEach((field) => {
      const fieldIsValid =
        field.type === "checkbox" ? field.checked : field.checkValidity();

      field.setAttribute("aria-invalid", String(!fieldIsValid));

      formIsValid = formIsValid && fieldIsValid;
    });

    if (!formIsValid) {
      if (formStatus) {
        formStatus.textContent = "Перевірте, будь ласка, обов’язкові поля.";
      }

      const firstInvalidField = qs('[aria-invalid="true"]', consultationForm);

      if (firstInvalidField) {
        firstInvalidField.focus();
      }

      return;
    }

    const formData = new FormData(consultationForm);
    const formValues = Object.fromEntries(formData.entries());

    console.info("Заявка на консультацію:", formValues);

    if (formStatus) {
      formStatus.textContent =
        "Дякую! Заявку прийнято. Я зв’яжуся з вами найближчим часом.";
    }

    consultationForm.reset();

    requiredFields.forEach((field) => {
      field.removeAttribute("aria-invalid");
    });

    window.setTimeout(() => {
      closeModal();
    }, 2400);
  });
}

document.documentElement.classList.add("js");

const body = document.body;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const mobileCloseButton = document.querySelector(".mobile-nav__close");
const mobileNavLinks = document.querySelectorAll(".mobile-nav a");
const menuToggle = null;
const siteNav = null;
const navLinks = [];
let revealTargets = [];
const currentYear = document.getElementById("current-year");
const voiceCarousel = document.querySelector("[data-voice-carousel]");
const voiceStage = document.querySelector("[data-voice-stage]");
const voiceCards = Array.from(document.querySelectorAll("[data-voice-card]"));
const voicePrevButton = document.querySelector(".voice-button-prev");
const voiceNextButton = document.querySelector(".voice-button-next");
const voiceCounterCurrent = document.querySelector(".voice-counter-current");
const voiceCounterTotal = document.querySelector(".voice-counter-total");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

const openMobileNav = () => {
  if (!menuButton || !mobileNav) {
    return;
  }

  menuButton.setAttribute("aria-expanded", "true");
  mobileNav.classList.add("is-open");
  mobileNav.setAttribute("aria-hidden", "false");
  body.classList.add("menu-open");
};

const closeMobileNav = () => {
  if (!menuButton || !mobileNav) {
    return;
  }

  menuButton.setAttribute("aria-expanded", "false");
  mobileNav.classList.remove("is-open");
  mobileNav.setAttribute("aria-hidden", "true");
  body.classList.remove("menu-open");
};

if (menuButton) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";

    if (isOpen) {
      closeMobileNav();
    } else {
      openMobileNav();
    }
  });
}

if (mobileCloseButton) {
  mobileCloseButton.addEventListener("click", closeMobileNav);
}

if (mobileNav) {
  mobileNav.addEventListener("click", (event) => {
    if (event.target === mobileNav) {
      closeMobileNav();
    }
  });
}

mobileNavLinks.forEach((link) => {
  link.addEventListener("click", closeMobileNav);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMobileNav();
  }
});

const initializeMotionSystem = () => {
  const revealProfiles = [
    [".academy-nav__links--personal a", "rail"],
    [".section-heading", "scan"],
    [".price-copy", "scan"],
    [".pickup-card", "card"],
    [".price-board", "card"],
    [".flow-card", "card"],
    [".voice-carousel", "signal"],
    [".entry-form", "signal"]
  ];

  revealProfiles.forEach(([selector, profile]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.classList.add("reveal");
      element.dataset.reveal = profile;
      element.style.setProperty("--reveal-direction", index % 2 === 0 ? "1" : "-1");
    });
  });

  document
    .querySelectorAll(".academy-nav__links--personal, .pickup-grid, .price-board-group, .flow-grid")
    .forEach((group) => {
      Array.from(group.querySelectorAll(".reveal")).forEach((item, index) => {
        item.style.setProperty("--reveal-delay", `${index * 110}ms`);
        item.style.setProperty("--reveal-index", String(index));
        item.style.setProperty("--reveal-direction", index % 2 === 0 ? "1" : "-1");
      });
    });

  document
    .querySelectorAll(".pickup-card, .flow-card, .entry-form, .academy-nav__links--personal a")
    .forEach((panel) => {
      panel.classList.add("tech-surface");
    });

  revealTargets = document.querySelectorAll(".reveal");
};

const initializePointerSurfaces = () => {
  if (prefersReducedMotion) {
    return;
  }

  document.querySelectorAll(".tech-surface").forEach((surface) => {
    surface.addEventListener("pointermove", (event) => {
      const rect = surface.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;

      surface.style.setProperty("--pointer-x", `${x.toFixed(2)}%`);
      surface.style.setProperty("--pointer-y", `${y.toFixed(2)}%`);
      surface.classList.add("is-tracking");
    });

    surface.addEventListener("pointerleave", () => {
      surface.classList.remove("is-tracking");
    });
  });
};

const initializeTiltCards = () => {
  if (prefersReducedMotion) {
    return;
  }

  document
    .querySelectorAll(".pickup-card, .price-board, .flow-card, .academy-nav__links--personal a, .entry-form")
    .forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateY = x * 12;
        const rotateX = y * -10;

        card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
        card.style.setProperty("--tilt-lift", "-8px");
        card.style.setProperty("--tilt-scale", "1.012");
        card.classList.add("is-tilting");
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
        card.style.setProperty("--tilt-lift", "0px");
        card.style.setProperty("--tilt-scale", "1");
        card.classList.remove("is-tilting");
      });
    });
};

const initializeSectionSignals = () => {
  const sections = document.querySelectorAll(".academy-hero, main .section");

  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    sections.forEach((section) => section.classList.add("is-live"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-live", entry.isIntersecting);
      });
    },
    {
      threshold: 0.35,
      rootMargin: "-8% 0px -18% 0px"
    }
  );

  sections.forEach((section) => observer.observe(section));
};

const initializeScrollParallax = () => {
  if (prefersReducedMotion) {
    return;
  }

  const parallaxTargets = [
    ...Array.from(document.querySelectorAll(".academy-hero__inner--personal")).map((element) => ({ element, depth: 18 })),
    ...Array.from(document.querySelectorAll(".section-photo-surface-main")).map((element) => ({ element, depth: 42 })),
    ...Array.from(document.querySelectorAll(".section-photo-surface-sub")).map((element) => ({ element, depth: 28 })),
    ...Array.from(document.querySelectorAll(".section-photo-glow")).map((element) => ({ element, depth: 54 })),
    ...Array.from(document.querySelectorAll(".price-copy")).map((element) => ({ element, depth: 24 }))
  ];

  let ticking = false;

  const updateParallax = () => {
    const viewportHeight = window.innerHeight || 1;

    parallaxTargets.forEach(({ element, depth }) => {
      const rect = element.getBoundingClientRect();
      const relative = (rect.top + rect.height * 0.5 - viewportHeight * 0.5) / viewportHeight;
      const shift = relative * depth * -1;
      element.style.setProperty("--parallax-shift", `${shift.toFixed(2)}px`);
    });

    ticking = false;
  };

  const requestParallax = () => {
    if (ticking) {
      return;
    }

    ticking = true;
    window.requestAnimationFrame(updateParallax);
  };

  requestParallax();
  window.addEventListener("scroll", requestParallax, { passive: true });
  window.addEventListener("resize", requestParallax);
};

/* Legacy menu logic kept disabled after shared header migration.
if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "メニューを開く");
    });
  });
}
*/

initializeMotionSystem();
initializePointerSurfaces();
initializeTiltCards();
initializeSectionSignals();
initializeScrollParallax();

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -10% 0px"
    }
  );

  revealTargets.forEach((target) => observer.observe(target));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

if (voiceCarousel && voiceStage && voiceCards.length && voicePrevButton && voiceNextButton) {
  let activeIndex = 0;
  let dragStartX = null;
  const totalSlides = voiceCards.length;

  if (voiceCounterTotal) {
    voiceCounterTotal.textContent = String(totalSlides).padStart(2, "0");
  }

  const setStageHeight = () => {
    const tallest = voiceCards.reduce((maxHeight, card) => {
      const nextHeight = card.scrollHeight;
      return Math.max(maxHeight, nextHeight);
    }, 0);

    if (tallest > 0) {
      voiceStage.style.height = `${tallest}px`;
    }
  };

  const getWrappedOffset = (index) => {
    let offset = index - activeIndex;

    if (offset > totalSlides / 2) {
      offset -= totalSlides;
    }

    if (offset < -totalSlides / 2) {
      offset += totalSlides;
    }

    return offset;
  };

  const applyVoiceState = () => {
    voiceCards.forEach((card, index) => {
      const offset = getWrappedOffset(index);
      card.classList.remove("is-active", "is-prev", "is-next", "is-back", "is-hidden");
      card.removeAttribute("aria-hidden");
      card.dataset.offset = String(offset);

      if (offset === 0) {
        card.classList.add("is-active");
      } else if (offset === -1) {
        card.classList.add("is-prev");
      } else if (offset === 1) {
        card.classList.add("is-next");
      } else if (Math.abs(offset) === 2) {
        card.classList.add("is-back");
        card.setAttribute("aria-hidden", "true");
      } else {
        card.classList.add("is-hidden");
        card.setAttribute("aria-hidden", "true");
      }
    });

    if (voiceCounterCurrent) {
      voiceCounterCurrent.textContent = String(activeIndex + 1).padStart(2, "0");
    }
  };

  const moveVoice = (direction) => {
    activeIndex = (activeIndex + direction + totalSlides) % totalSlides;
    applyVoiceState();
  };

  voicePrevButton.addEventListener("click", () => moveVoice(-1));
  voiceNextButton.addEventListener("click", () => moveVoice(1));

  voiceCards.forEach((card, index) => {
    card.addEventListener("click", () => {
      const offset = getWrappedOffset(index);

      if (offset !== 0) {
        activeIndex = index;
        applyVoiceState();
      }
    });
  });

  voiceStage.addEventListener("pointerdown", (event) => {
    dragStartX = event.clientX;
  });

  voiceStage.addEventListener("pointerup", (event) => {
    if (dragStartX === null) {
      return;
    }

    const deltaX = event.clientX - dragStartX;
    dragStartX = null;

    if (Math.abs(deltaX) < 40) {
      return;
    }

    moveVoice(deltaX < 0 ? 1 : -1);
  });

  voiceStage.addEventListener("pointerleave", () => {
    dragStartX = null;
  });

  window.addEventListener("resize", setStageHeight);

  setStageHeight();
  applyVoiceState();
}

const syncHeaderState = () => {
  if (!header) {
    return;
  }

  header.classList.toggle("is-scrolled", window.scrollY > 8);
};

syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });

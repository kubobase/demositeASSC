const body = document.body;
const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");
const mobileCloseButton = document.querySelector(".mobile-nav__close");
const mobileNavLinks = document.querySelectorAll(".mobile-nav a");
const revealItems = document.querySelectorAll(".reveal");
const interactiveCards = document.querySelectorAll("[data-interactive]");
const counters = document.querySelectorAll(".counter");
const faqItems = document.querySelectorAll(".faq-item");
const heroSlides = document.querySelectorAll("[data-slide]");
const heroDots = document.querySelectorAll("[data-slide-to]");
const newsFilters = document.querySelectorAll(".news-filter");
const newsItems = document.querySelectorAll(".news-item");
const calendarGrid = document.querySelector("[data-calendar-grid]");
const calendarMonthLabel = document.querySelector("[data-calendar-month]");
const calendarNavButtons = document.querySelectorAll("[data-calendar-nav]");
const calendarDetailDate = document.querySelector("[data-calendar-detail-date]");
const calendarDetailSummary = document.querySelector("[data-calendar-detail-summary]");
const calendarDetailList = document.querySelector("[data-calendar-detail-list]");
const desktopNavLinks = document.querySelectorAll(".desktop-nav__link");
const heroRegions = document.querySelectorAll(".academy-hero, .rental-hero");
const magneticTargets = document.querySelectorAll(".button, .floating-cta__button, .mobile-cta__item");
const tiltTargets = document.querySelectorAll(
  ".news-item, .price-card, .academy-campus-card, .academy-health-card, .academy-overview-item, .rental-row, .access-card, .map-card, .company-card"
);
const sectionTargets = document.querySelectorAll("main section[id]");

let currentSlide = 0;
let slideTimer = null;
let scheduleViewDate = new Date();
let selectedScheduleDate = null;
let scheduleEntries = {};
let progressBarFill = null;

const openMobileNav = () => {
  if (!menuButton || !mobileNav) return;
  menuButton.setAttribute("aria-expanded", "true");
  mobileNav.classList.add("is-open");
  mobileNav.setAttribute("aria-hidden", "false");
  body.classList.add("menu-open");
};

const closeMobileNav = () => {
  if (!menuButton || !mobileNav) return;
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

const showSlide = (index) => {
  if (!heroSlides.length || !heroDots.length) return;

  currentSlide = index < 0 ? heroSlides.length - 1 : index % heroSlides.length;

  heroSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === currentSlide);
  });

  heroDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === currentSlide);
  });
};

const restartSlideTimer = () => {
  if (!heroSlides.length) return;
  window.clearInterval(slideTimer);
  slideTimer = window.setInterval(() => {
    showSlide(currentSlide + 1);
  }, 5000);
};

heroDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const target = Number(dot.dataset.slideTo);
    showSlide(target);
    restartSlideTimer();
  });
});

showSlide(0);
restartSlideTimer();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.08,
    rootMargin: "0px 0px -12% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (element) => {
  const target = Number(element.dataset.target || "0");
  const duration = 1200;
  const startTime = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = String(Math.round(target * eased));

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    }
  };

  window.requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.5 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const applyNewsFilter = (filter) => {
  if (!newsFilters.length || !newsItems.length) return;

  newsFilters.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  newsItems.forEach((item) => {
    const matches = filter === "all" || item.dataset.category === filter;
    item.hidden = !matches;
  });
};

newsFilters.forEach((button) => {
  button.addEventListener("click", () => {
    applyNewsFilter(button.dataset.filter || "all");
  });
});

applyNewsFilter("all");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const createPageProgress = () => {
  const progress = document.createElement("div");
  progress.className = "page-progress";
  progress.innerHTML = "<span></span>";
  body.appendChild(progress);
  progressBarFill = progress.querySelector("span");
};

const syncPageProgress = () => {
  if (!progressBarFill) return;

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = scrollable > 0 ? clamp(window.scrollY / scrollable, 0, 1) : 0;
  progressBarFill.style.transform = `scaleX(${ratio})`;
};

const syncActiveNav = () => {
  if (!desktopNavLinks.length || !sectionTargets.length) return;

  let activeSectionId = "";

  sectionTargets.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= 160 && rect.bottom >= 160) {
      activeSectionId = section.id;
    }
  });

  desktopNavLinks.forEach((link) => {
    if (!link.getAttribute("href")?.startsWith("#")) {
      link.classList.remove("is-active");
      return;
    }

    const targetId = link.getAttribute("href")?.slice(1) || "";
    link.classList.toggle("is-active", targetId !== "" && targetId === activeSectionId);
  });
};

const enableHeroSpotlight = () => {
  if (prefersReducedMotion || !heroRegions.length) return;

  heroRegions.forEach((region) => {
    region.addEventListener("pointermove", (event) => {
      const rect = region.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      region.style.setProperty("--spotlight-x", `${x.toFixed(2)}%`);
      region.style.setProperty("--spotlight-y", `${y.toFixed(2)}%`);
    });

    region.addEventListener("pointerleave", () => {
      region.style.removeProperty("--spotlight-x");
      region.style.removeProperty("--spotlight-y");
    });
  });
};

const enableMagneticButtons = () => {
  if (prefersReducedMotion || !magneticTargets.length) return;

  magneticTargets.forEach((target) => {
    target.addEventListener("pointermove", (event) => {
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
      target.style.setProperty("--magnetic-x", `${x.toFixed(2)}px`);
      target.style.setProperty("--magnetic-y", `${y.toFixed(2)}px`);
    });

    target.addEventListener("pointerleave", () => {
      target.style.removeProperty("--magnetic-x");
      target.style.removeProperty("--magnetic-y");
    });
  });
};

const enableTiltCards = () => {
  if (prefersReducedMotion || !tiltTargets.length) return;

  tiltTargets.forEach((target) => {
    target.addEventListener("pointermove", (event) => {
      const rect = target.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const rotateY = (x - 0.5) * 5;
      const rotateX = (0.5 - y) * 4;

      target.style.setProperty("--tilt-rotate-x", `${rotateX.toFixed(2)}deg`);
      target.style.setProperty("--tilt-rotate-y", `${rotateY.toFixed(2)}deg`);
      target.style.setProperty("--tilt-glow-x", `${(x * 100).toFixed(2)}%`);
      target.style.setProperty("--tilt-glow-y", `${(y * 100).toFixed(2)}%`);
      target.classList.add("is-tilting");
    });

    target.addEventListener("pointerleave", () => {
      target.style.removeProperty("--tilt-rotate-x");
      target.style.removeProperty("--tilt-rotate-y");
      target.style.removeProperty("--tilt-glow-x");
      target.style.removeProperty("--tilt-glow-y");
      target.classList.remove("is-tilting");
    });
  });
};

if (!prefersReducedMotion) {
  interactiveCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--pointer-x", x.toFixed(3));
      card.style.setProperty("--pointer-y", y.toFixed(3));
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--pointer-x");
      card.style.removeProperty("--pointer-y");
    });
  });
}

faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;

    faqItems.forEach((current) => {
      if (current !== item) current.open = false;
    });
  });
});

const scheduleStatusLabels = {
  available: "空きあり",
  limited: "予定あり",
  full: "混雑日",
  closed: "休館 / 対象外",
};

const formatISODate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatJapaneseDate = (date) =>
  `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

const parseISODate = (value) => {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
};

const addDays = (date, amount) => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};

const getScheduleDates = (event) => {
  if (Array.isArray(event.dates) && event.dates.length > 0) return event.dates;
  return [
    {
      startDate: event.startDate,
      endDate: event.endDate || event.startDate,
      startTime: event.startTime || "",
      endTime: event.endTime || "",
    },
  ];
};

const buildScheduleEntriesFromEvents = (eventsData) => {
  const data = {};

  eventsData.forEach((event) => {
    const eventDates = getScheduleDates(event);

    eventDates.forEach((dateInfo) => {
      if (!dateInfo.startDate) return;

      const start = parseISODate(dateInfo.startDate);
      const end = parseISODate(dateInfo.endDate || dateInfo.startDate);
      const locations =
        Array.isArray(event.locations) && event.locations.length > 0
          ? event.locations.join(" / ")
          : event.location || "場所未設定";
      const noteParts = [
        event.categoryText,
        locations,
        event.manager ? `担当: ${event.manager}` : "",
      ].filter(Boolean);
      const timeLabel = dateInfo.startTime
        ? `${dateInfo.startTime}${dateInfo.endTime ? ` - ${dateInfo.endTime}` : ""}`
        : "終日";

      for (let cursor = new Date(start); cursor <= end; cursor = addDays(cursor, 1)) {
        const iso = formatISODate(cursor);
        if (!data[iso]) data[iso] = [];

        data[iso].push({
          time: timeLabel,
          title: event.title || event.categoryText || "予定",
          note: noteParts.join(" / "),
        });
      }
    });
  });

  return data;
};

const getScheduleStatus = (items) => {
  if (!items || items.length === 0) return "available";
  if (items.length >= 4) return "full";
  return "limited";
};

const renderScheduleDetail = (isoDate) => {
  if (!calendarDetailDate || !calendarDetailSummary || !calendarDetailList) return;

  const entries = scheduleEntries[isoDate] || [];
  const date = parseISODate(isoDate);

  calendarDetailDate.textContent = formatJapaneseDate(date);
  calendarDetailSummary.textContent =
    entries.length > 0
      ? `${entries.length}件の予定があります。`
      : "この日は登録されている予定がありません。";

  calendarDetailList.innerHTML = "";

  if (entries.length === 0) return;

  entries.forEach((entry) => {
    const item = document.createElement("article");
    item.className = "schedule-detail__item";
    item.innerHTML = `
      <span>${entry.time}</span>
      <strong>${entry.title}</strong>
      <small>${entry.note}</small>
    `;
    calendarDetailList.appendChild(item);
  });
};

const renderScheduleCalendar = () => {
  if (!calendarGrid || !calendarMonthLabel) return;

  const viewYear = scheduleViewDate.getFullYear();
  const viewMonth = scheduleViewDate.getMonth();
  const firstDate = new Date(viewYear, viewMonth, 1);
  const lastDate = new Date(viewYear, viewMonth + 1, 0);
  const startWeekday = firstDate.getDay();
  const totalDays = lastDate.getDate();
  const todayIso = formatISODate(new Date());

  calendarMonthLabel.textContent = `${viewYear}年${viewMonth + 1}月`;
  calendarGrid.innerHTML = "";

  for (let blank = 0; blank < startWeekday; blank += 1) {
    const empty = document.createElement("div");
    empty.className = "schedule-day--empty";
    calendarGrid.appendChild(empty);
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const date = new Date(viewYear, viewMonth, day);
    const iso = formatISODate(date);
    const items = scheduleEntries[iso] || [];
    const status = getScheduleStatus(items);
    const button = document.createElement("button");

    button.type = "button";
    button.className = `schedule-day schedule-day--${status}`;
    if (iso === todayIso) button.classList.add("schedule-day--today");
    if (iso === selectedScheduleDate) button.classList.add("is-selected");

    button.innerHTML = `
      <span class="schedule-day__num">${day}</span>
      <span class="schedule-day__count">${items.length > 0 ? `${items.length}件` : scheduleStatusLabels[status]}</span>
    `;

    button.addEventListener("click", () => {
      selectedScheduleDate = iso;
      renderScheduleCalendar();
      renderScheduleDetail(iso);
    });

    calendarGrid.appendChild(button);
  }

  if (!selectedScheduleDate) {
    selectedScheduleDate = todayIso;
  }

  renderScheduleDetail(selectedScheduleDate);
};

calendarNavButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const amount = Number(button.dataset.calendarNav || "0");
    scheduleViewDate = new Date(scheduleViewDate.getFullYear(), scheduleViewDate.getMonth() + amount, 1);
    renderScheduleCalendar();
  });
});

const loadSchedule = async () => {
  if (!calendarGrid) return;

  try {
    const response = await fetch("./schedule-events.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const events = await response.json();
    scheduleEntries = buildScheduleEntriesFromEvents(events);
  } catch (error) {
    console.warn("schedule-events.json の読み込みに失敗しました:", error);
    scheduleEntries = {};
  }

  const today = new Date();
  scheduleViewDate = new Date(today.getFullYear(), today.getMonth(), 1);
  selectedScheduleDate = formatISODate(today);
  renderScheduleCalendar();
};

loadSchedule();

createPageProgress();
enableHeroSpotlight();
enableMagneticButtons();
enableTiltCards();

const syncHeaderState = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 8);
  syncPageProgress();
  syncActiveNav();
};

syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });
window.addEventListener("resize", syncActiveNav);

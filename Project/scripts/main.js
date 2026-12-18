const menuToggle = document.querySelector('.menu-toggle');
const hamburgerMenu = document.querySelector(".hamburger-menu");
const hamburgerMenuItems = document.querySelectorAll(".hamburger-menu-item");
const backDrop = document.querySelector(".backDrop");
const eventsSection = document.querySelector(".events-section");
const track = document.querySelector('.events-slider__track');
const slides = document.querySelectorAll('.events-slider__slide');
const prevBtn = document.querySelector('.events-slider__button--prev');
const nextBtn = document.querySelector('.events-slider__button--next');
const dotsContainer = document.querySelector('.events-slider__dots');
const announcementSection = document.querySelector(".announcements-section");
const announcementBoxes = document.querySelectorAll(".announcementBox");
const announcementSlider = document.querySelector(".announcements-slider");
const announcementSliderDots = document.querySelector(".announcements-slider__dots");
const announcementSliderBtns = document.querySelectorAll(".announcements-slider__button");



window.addEventListener("resize", () => {
    if (window.innerWidth < 500 && announcementBoxes.length === 1) {
        announcementSlider.style.width = "100%";
    }
    else {
        announcementSlider.style.width = "70%";
    }
});
window.addEventListener("load", (e) => {
    e.preventDefault();
    if (announcementBoxes.length === 0) {
        announcementSection.style.display = "none";
    }
    else if (announcementBoxes.length === 1) {
        announcementSliderDots.style.display = "none";
        announcementSliderBtns.forEach((btn) => {
            btn.style.display = "none";
        });
        if (window.innerWidth < 500) {
            announcementSlider.style.width = "100%";
        }
    }
    else {
        setHeightAnnounceBox();
    }

    if (slides.length === 0) {
        eventsSection.style.display = "none";
    }
})


/*================== hamburger menu ================== */

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    hamburgerMenu.classList.toggle('hamburger-menu--active');
    backDrop.classList.toggle("backDrop--show");
});

hamburgerMenuItems.forEach((item) => {
    item.addEventListener("click", (e) => {
        const href = item.getAttribute("href");

        if (href.startsWith("#")) {
            e.preventDefault();

            const target = document.querySelector(href);

            if (target) {
                target.scrollIntoView({
                    behavior: "smooth"
                });
            }
        }

        backDrop.classList.remove("backDrop--show");
        hamburgerMenu.classList.remove("hamburger-menu--active");
        menuToggle.classList.remove("open");
    });
});

/* =========================================
   ANNOUNCEMENTS SLIDER SCRIPT
========================================= */
document.addEventListener('DOMContentLoaded', () => {
    const slider = document.querySelector('.announcements-slider');
    if (!slider) return;

    const track = slider.querySelector('.announcements-slider__track');
    const slides = slider.querySelectorAll('.announcements-slider__slide');
    const prevBtn = slider.querySelector('.announcements-slider__button--prev');
    const nextBtn = slider.querySelector('.announcements-slider__button--next');
    const dotsContainer = slider.querySelector('.announcements-slider__dots');

    let currentIndex = 0;

    function createDots() {
        if (!dotsContainer) return;
        dotsContainer.innerHTML = '';

        slides.forEach((_, index) => {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.classList.add('announcements-slider__dot');
            dot.setAttribute('aria-label', `رفتن به اطلاعیه ${index + 1}`);

            dot.addEventListener('click', () => {
                currentIndex = index;
                updateSlider();
            });

            dotsContainer.appendChild(dot);
        });
    }

    function updateSlider() {
        const slideWidth = slider.querySelector('.announcements-slider__viewport').offsetWidth;

        // همان جابه‌جایی استاندارد قبلی اسلایدها
        track.style.transform = `translateX(${currentIndex * slideWidth}px)`;

        // وضعیت فعال‌سازی دکمه‌ها
        if (prevBtn) prevBtn.disabled = currentIndex === slides.length - 1;
        if (nextBtn) nextBtn.disabled = currentIndex === 0;

        // وضعیت Dotها
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.announcements-slider__dot');
            dots.forEach((dot, index) => {
                dot.classList.toggle('announcements-slider__dot--active', index === currentIndex);
            });
        }
    }

    // کلیک روی دکمه چپ: جهت حرکت نقطه فعال برعکس عمل می‌کند
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateSlider();
            }
        });
    }

    // کلیک روی دکمه راست: جهت حرکت نقطه فعال برعکس عمل می‌کند
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex < slides.length - 1) {
                currentIndex++;
                updateSlider();
            }
        });
    }

    createDots();
    updateSlider();

    window.addEventListener('resize', updateSlider);
});

/*================== set height for announcement boxes */

function setHeightAnnounceBox() {
    let maxHeight = 0;

    announcementBoxes.forEach((announcementBox) => {
        if (announcementBox.offsetHeight > maxHeight) {
            maxHeight = announcementBox.offsetHeight;
        }
    });

    announcementBoxes.forEach((announcementBox) => {
        announcementBox.style.height = `${maxHeight}px`;
    });
}


/* =========================================
   EVENTS PAGINATION  (افزوده‌شده)
   کاملاً ایزوله؛ هیچ متغیر سراسری ایجاد نمی‌کند
========================================= */
(function () {
    'use strict';

    var NAV_SELECTOR = '[data-events-pagination]';
    var ITEM_SELECTOR = '.events-section';
    var HIDDEN_CLASS = 'events-pagination__item--hidden';
    var DEFAULT_PER_PAGE = 3;
    var MOBILE_QUERY = '(max-width: 480px)';
    var SLOTS_DESKTOP = 7; // حداکثر تعداد ورودی‌ها (عدد + سه‌نقطه) در دسکتاپ/تبلت
    var SLOTS_MOBILE = 5;  // حداکثر تعداد ورودی‌ها در موبایل

    function formatNumber(n) {
        try {
            return n.toLocaleString('fa-IR', { useGrouping: false });
        } catch (e) {
            return String(n);
        }
    }

    // خروجی نمونه: [1,2,3,4,5,'ellipsis',12] ؛ slots باید فرد و >= 5 باشد
    function getPageItems(current, total, slots) {
        var items = [];
        var i;

        if (total <= slots) {
            for (i = 1; i <= total; i++) items.push(i);
            return items;
        }

        var headCount = slots - 2;
        var half = Math.floor((slots - 5) / 2);

        if (current <= slots - 3) {
            for (i = 1; i <= headCount; i++) items.push(i);
            items.push('ellipsis', total);
        } else if (current >= total - (slots - 4)) {
            items.push(1, 'ellipsis');
            for (i = total - headCount + 1; i <= total; i++) items.push(i);
        } else {
            items.push(1, 'ellipsis');
            for (i = current - half; i <= current + half; i++) items.push(i);
            items.push('ellipsis', total);
        }
        return items;
    }

    function initEventsPagination(nav) {
        if (nav.getAttribute('data-events-pagination-ready') === 'true') return;

        var container = nav.parentElement;
        var list = nav.querySelector('[data-events-pagination-list]');
        var prevButton = nav.querySelector('[data-events-pagination-prev]');
        var nextButton = nav.querySelector('[data-events-pagination-next]');
        if (!container || !list || !prevButton || !nextButton) return;

        nav.setAttribute('data-events-pagination-ready', 'true');

        var mobileQuery = window.matchMedia ? window.matchMedia(MOBILE_QUERY) : null;
        var perPage = DEFAULT_PER_PAGE;
        var items = [];
        var totalPages = 1;
        var currentPage = 1;

        function readPerPage() {
            var value = parseInt(nav.getAttribute('data-per-page'), 10);
            return value > 0 ? value : DEFAULT_PER_PAGE;
        }

        function collectItems() {
            items = Array.prototype.filter.call(container.children, function (el) {
                return el.matches(ITEM_SELECTOR);
            });
            totalPages = Math.max(1, Math.ceil(items.length / perPage));
        }

        function renderList() {
            var slots = mobileQuery && mobileQuery.matches ? SLOTS_MOBILE : SLOTS_DESKTOP;
            var entries = getPageItems(currentPage, totalPages, slots);
            var fragment = document.createDocumentFragment();

            entries.forEach(function (entry) {
                var li = document.createElement('li');

                if (entry === 'ellipsis') {
                    li.className = 'events-pagination__ellipsis';
                    li.setAttribute('aria-hidden', 'true');
                    li.textContent = '…';
                } else {
                    var btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'events-pagination__page';
                    btn.setAttribute('data-page', String(entry));
                    btn.setAttribute('aria-label', 'صفحه ' + formatNumber(entry));
                    btn.textContent = formatNumber(entry);
                    if (entry === currentPage) btn.setAttribute('aria-current', 'page');
                    li.appendChild(btn);
                }
                fragment.appendChild(li);
            });

            list.innerHTML = '';
            list.appendChild(fragment);
        }

        function applyPage() {
            items.forEach(function (el, index) {
                var page = Math.floor(index / perPage) + 1;
                el.classList.toggle(HIDDEN_CLASS, page !== currentPage);
            });
            renderList();
            prevButton.disabled = currentPage <= 1;
            nextButton.disabled = currentPage >= totalPages;
        }

        // اسلایدرها عرض خود را از DOM می‌خوانند؛ سکشن‌های مخفی ممکن است عرض 0 گرفته باشند
        // بنابراین از آن‌ها می‌خواهیم دوباره محاسبه کنند.
        function notifyLayoutChange() {
            window.dispatchEvent(new Event('resize'));
        }

        function scrollToFirstVisibleItem() {
            var first = items[(currentPage - 1) * perPage];
            if (first && first.getBoundingClientRect().top < 0) {
                first.scrollIntoView({ block: 'start' });
            }
        }

        function restoreFocus() {
            var active = document.activeElement;
            if (!active || active === document.body || active.disabled) {
                var current = list.querySelector('[aria-current="page"]');
                if (current) current.focus({ preventScroll: true });
            }
        }

        function goTo(page, userAction) {
            var target = Math.min(Math.max(page, 1), totalPages);
            if (target === currentPage) return;
            currentPage = target;
            applyPage();
            if (userAction) {
                notifyLayoutChange();
                scrollToFirstVisibleItem();
                restoreFocus();
            }
        }

        function refresh(notify) {
            perPage = readPerPage();
            collectItems();
            if (currentPage > totalPages) currentPage = totalPages;

            if (totalPages <= 1) {
                items.forEach(function (el) { el.classList.remove(HIDDEN_CLASS); });
                nav.hidden = true;
            } else {
                nav.hidden = false;
                applyPage();
            }
            if (notify) notifyLayoutChange();
        }

        list.addEventListener('click', function (event) {
            var btn = event.target.closest('[data-page]');
            if (btn && list.contains(btn)) {
                goTo(parseInt(btn.getAttribute('data-page'), 10), true);
            }
        });
        prevButton.addEventListener('click', function () { goTo(currentPage - 1, true); });
        nextButton.addEventListener('click', function () { goTo(currentPage + 1, true); });

        if (mobileQuery) {
            var onBreakpointChange = function () { if (totalPages > 1) renderList(); };
            if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', onBreakpointChange);
            else if (mobileQuery.addListener) mobileQuery.addListener(onBreakpointChange);
        }

        // هوک اختیاری برای محتوای داینامیک آینده:
        // nav.dispatchEvent(new CustomEvent('events-pagination:refresh'))
        nav.addEventListener('events-pagination:refresh', function () { refresh(true); });

        refresh(false);
    }

    function boot() {
        Array.prototype.forEach.call(document.querySelectorAll(NAV_SELECTOR), initEventsPagination);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();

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







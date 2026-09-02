const menuToggle = document.querySelector('.menu-toggle');
const hamburgerMenu = document.querySelector(".hamburger-menu");
const backDrop = document.querySelector(".backDrop");
const track = document.querySelector('.events-slider__track');
const slides = document.querySelectorAll('.events-slider__slide');
const prevBtn = document.querySelector('.events-slider__button--prev');
const nextBtn = document.querySelector('.events-slider__button--next');
const dotsContainer = document.querySelector('.events-slider__dots');

/*================== hamburger menu ================== */

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('open');
    hamburgerMenu.classList.toggle('hamburger-menu--active');
    backDrop.classList.toggle("backDrop--show");
});

/*================== Events Slider ====================== */

let currentIndex = 0;


function getVisibleSlides() {
    return window.innerWidth <= 768 ? 1 : 4;
}


function createDots() {

    dotsContainer.innerHTML = '';

    const visibleSlides = getVisibleSlides();
    const maxIndex = slides.length - visibleSlides;

    for (let i = 0; i <= maxIndex; i++) {

        const dot = document.createElement('button');

        dot.type = 'button';
        dot.classList.add('events-slider__dot');

        dot.setAttribute(
            'aria-label',
            `رفتن به اسلاید ${i + 1}`
        );

        dot.addEventListener('click', () => {
            currentIndex = i;
            updateSlider();
        });

        dotsContainer.appendChild(dot);
    }
}


function updateSlider() {

    const visibleSlides = getVisibleSlides();

    const slideWidth = slides[0].offsetWidth;

    const gap =
        parseFloat(
            getComputedStyle(track).gap
        ) || 0;

    const maxIndex =
        Math.max(0, slides.length - visibleSlides);


    // جلوگیری از خروج از محدوده
    if (currentIndex > maxIndex) {
        currentIndex = maxIndex;
    }


    track.style.transform =
        `translateX(${currentIndex * (slideWidth + gap)}px)`;


    // وضعیت دکمه‌ها
    prevBtn.disabled = currentIndex === 0;

    nextBtn.disabled = currentIndex === maxIndex;


    // وضعیت Dotها
    const dots =
        dotsContainer.querySelectorAll(
            '.events-slider__dot'
        );

    dots.forEach((dot, index) => {

        dot.classList.toggle(
            'events-slider__dot--active',
            index === currentIndex
        );

    });
}


nextBtn.addEventListener('click', () => {

    const maxIndex =
        slides.length - getVisibleSlides();

    if (currentIndex < maxIndex) {
        currentIndex++;
        updateSlider();
    }

});


prevBtn.addEventListener('click', () => {

    if (currentIndex > 0) {
        currentIndex--;
        updateSlider();
    }

});


window.addEventListener('resize', () => {

    currentIndex = 0;

    createDots();
    updateSlider();

});


createDots();
updateSlider();
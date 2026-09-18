/* =========================================
   Events Slider (نسخه اصلاح‌شده)
   - چندنمونه‌ای با forEach روی همه‌ی .events-slider های صفحه
   - تعداد اسلاید قابل نمایش کاملاً داینامیک است:
       دسکتاپ/تبلت بزرگ: حداکثر 4 تا (ولی اگر اسلاید کمتری وجود داشته باشد،
       همان‌ها کل عرض اسلایدر را پر می‌کنند و فضای خالی باقی نمی‌ماند)
       <=992px: حداکثر 3 تا
       <=768px: حداکثر 2 تا
       <=480px: 1 تا
   - دکمه‌های قبلی/بعدی + نقاط (dots)
   - بدون هیچ قابلیت جابجایی با لمس/درگ (فقط دکمه و dot)
   - هیچ تغییری در ساختار HTML یا CSS نمی‌دهد
========================================= */

(function () {
  'use strict';

  var SELECTORS = {
    slider: '.events-slider',
    viewport: '.events-slider__viewport',
    track: '.events-slider__track',
    slide: '.events-slider__slide',
    prevBtn: '.events-slider__button--prev',
    nextBtn: '.events-slider__button--next',
    dotsWrap: '.events-slider__dots',
    dot: '.events-slider__dot',
    dotActive: 'events-slider__dot--active',
    noTransition: 'events-slider__track--no-transition'
  };

  // همان breakpoint هایی که در CSS تعریف شده‌اند
  var mqTablet = window.matchMedia('(max-width: 992px)'); // حداکثر 3 ستون
  var mqSmall = window.matchMedia('(max-width: 768px)');  // حداکثر 2 ستون
  var mqMobile = window.matchMedia('(max-width: 480px)'); // 1 ستون

  function getNaturalColumnCount() {
    if (mqMobile.matches) return 1;
    if (mqSmall.matches) return 2;
    if (mqTablet.matches) return 3;
    return 4;
  }

  function debounce(fn, wait) {
    var timer = null;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        fn.apply(null, args);
      }, wait);
    };
  }

  /* -----------------------------------------
     ساخت و راه‌اندازی یک اسلایدر
  ----------------------------------------- */
  function createSlider(sliderEl) {
    var section = sliderEl.closest('.events-section') || sliderEl.parentElement;
    var track = sliderEl.querySelector(SELECTORS.track);
    var slides = Array.prototype.slice.call(sliderEl.querySelectorAll(SELECTORS.slide));
    var prevBtn = sliderEl.querySelector(SELECTORS.prevBtn);
    var nextBtn = sliderEl.querySelector(SELECTORS.nextBtn);
    var dotsWrap = section ? section.querySelector(SELECTORS.dotsWrap) : null;

    if (!track || slides.length === 0) return;

    var state = {
      currentIndex: 0,
      maxIndex: 0,
      visibleCount: 1
    };

    /* ---------- تنظیم عرض اسلایدها بر اساس تعداد واقعی موجود ---------- */
    function applySlideWidths() {
      var naturalCount = getNaturalColumnCount();
      // اگر تعداد اسلایدهای موجود کمتر از ظرفیت طبیعی سایز فعلی باشد،
      // همان تعداد موجود، کل عرض را پر می‌کند تا فضای خالی نماند
      var visible = Math.max(1, Math.min(naturalCount, slides.length));

      var trackStyle = window.getComputedStyle(track);
      var gap = parseFloat(trackStyle.columnGap || trackStyle.gap) || 0;

      var basis = visible === 1
        ? '100%'
        : 'calc((100% - ' + (gap * (visible - 1)) + 'px) / ' + visible + ')';

      slides.forEach(function (slide) {
        slide.style.flexBasis = basis;
      });

      state.visibleCount = visible;
    }

    /* ---------- محاسبه maxIndex بر اساس تعداد قابل نمایش فعلی ---------- */
    function measure() {
      applySlideWidths();
      state.maxIndex = Math.max(0, slides.length - state.visibleCount);
      if (state.currentIndex > state.maxIndex) {
        state.currentIndex = state.maxIndex;
      }
    }

    /* ---------- میزان جابجایی track برای یک ایندکس
       (بر پایه offsetLeft واقعی، سازگار با direction: rtl) ---------- */
    function getTranslateFor(index) {
      var baseOffset = slides[0].offsetLeft;
      var targetOffset = slides[index].offsetLeft;
      return baseOffset - targetOffset;
    }

    function updateButtons() {
      var noMovement = state.maxIndex === 0;
      if (prevBtn) prevBtn.disabled = noMovement || state.currentIndex <= 0;
      if (nextBtn) nextBtn.disabled = noMovement || state.currentIndex >= state.maxIndex;
    }

    /* ---------- نقاط (Dots) ---------- */
    function buildDots() {
      if (!dotsWrap) return;

      var pageCount = state.maxIndex + 1;

      if (pageCount <= 1) {
        dotsWrap.innerHTML = '';
        dotsWrap.style.display = 'none';
        return;
      }

      dotsWrap.style.display = '';

      var existing = dotsWrap.querySelectorAll(SELECTORS.dot);
      if (existing.length === pageCount) return; // بدون نیاز به بازسازی

      dotsWrap.innerHTML = '';

      Array.from({ length: pageCount }).forEach(function (_, idx) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'events-slider__dot';
        dot.setAttribute('aria-label', 'رفتن به تصویر ' + (idx + 1));
        dot.addEventListener('click', function () {
          goTo(idx);
        });
        dotsWrap.appendChild(dot);
      });
    }

    function updateDots() {
      if (!dotsWrap) return;
      var dots = dotsWrap.querySelectorAll(SELECTORS.dot);
      dots.forEach(function (dot, idx) {
        dot.classList.toggle(SELECTORS.dotActive, idx === state.currentIndex);
      });
    }

    /* ---------- رندر ---------- */
    function render(skipTransition) {
      if (skipTransition) track.classList.add(SELECTORS.noTransition);

      var translateX = getTranslateFor(state.currentIndex);
      track.style.transform = 'translateX(' + translateX + 'px)';

      if (skipTransition) {
        // فورس ریفلو برای اعمال فوری بدون انیمیشن
        // eslint-disable-next-line no-unused-expressions
        track.offsetHeight;
        track.classList.remove(SELECTORS.noTransition);
      }

      updateButtons();
      updateDots();
    }

    function measureAndRender(skipTransition) {
      measure();
      buildDots();
      render(skipTransition);
    }

    /* ---------- حرکت بین اسلایدها ---------- */
    function goTo(index) {
      state.currentIndex = Math.min(Math.max(index, 0), state.maxIndex);
      render(false);
    }

    function goNext() {
      goTo(state.currentIndex + 1);
    }

    function goPrev() {
      goTo(state.currentIndex - 1);
    }

    /* ---------- اتصال رویدادها (فقط دکمه و dot، بدون درگ/لمس) ---------- */
    function bindEvents() {
      if (prevBtn) prevBtn.addEventListener('click', goPrev);
      if (nextBtn) nextBtn.addEventListener('click', goNext);

      // محاسبه مجدد بعد از لود شدن تصاویری که هنوز لود نشده‌اند
      slides.forEach(function (slide) {
        var img = slide.querySelector('img');
        if (img && !img.complete) {
          img.addEventListener('load', function () {
            measureAndRender(true);
          }, { once: true });
        }
      });

      var onResize = debounce(function () {
        measureAndRender(true);
      }, 150);

      window.addEventListener('resize', onResize);

      // تغییر breakpoint (مثلاً چرخش صفحه موبایل) هم دوباره محاسبه شود
      [mqTablet, mqSmall, mqMobile].forEach(function (mq) {
        if (mq.addEventListener) {
          mq.addEventListener('change', onResize);
        } else if (mq.addListener) {
          // سازگاری با مرورگرهای قدیمی‌تر
          mq.addListener(onResize);
        }
      });
    }

    bindEvents();
    measureAndRender(true);

    // API عمومی این نمونه (در صورت نیاز به کنترل دستی از بیرون)
    return {
      goTo: goTo,
      goNext: goNext,
      goPrev: goPrev,
      refresh: function () {
        measureAndRender(true);
      }
    };
  }

  /* -----------------------------------------
     راه‌اندازی تمام اسلایدرهای موجود در صفحه با forEach
  ----------------------------------------- */
  function initAllSliders() {
    var sliderEls = document.querySelectorAll(SELECTORS.slider);

    sliderEls.forEach(function (sliderEl) {
      if (sliderEl.__eventsSliderInstance) return; // جلوگیری از دوبار مقداردهی
      sliderEl.__eventsSliderInstance = createSlider(sliderEl);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAllSliders);
  } else {
    initAllSliders();
  }

  // در دسترس قرار دادن برای استفاده‌ی دستی
  // (مثلاً بعد از تزریق داینامیک HTML توسط بک‌اند تمپلیت شما)
  window.initEventsSliders = initAllSliders;
})();

/* =========================================================
   Спортивная секция — интерактив python -m http.server 8000 --directory D:/trainer
   ========================================================= */

(function () {
  "use strict";

  /* ----- 1. Мобильное меню (бургер) ----- */
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");

  function closeMenu() {
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var opened = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", opened);
      burger.setAttribute("aria-expanded", opened ? "true" : "false");
    });

    // Закрываем меню при клике по любой ссылке навигации
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  /* ----- 2. Плавная прокрутка к разделам -----
     scroll-behavior: smooth задан в CSS. Здесь дополнительно
     гарантируем корректный отступ под фиксированную шапку и
     закрытие мобильного меню. Современные браузеры используют
     CSS, поэтому отдельный обработчик не обязателен. */

  /* ----- 3. Анимация появления блоков при прокрутке ----- */
  var reveals = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target); // анимируем один раз
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Запасной вариант для старых браузеров — просто показываем всё
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ----- 4. Обработка формы заявки (отправка на e-mail через Formspree) ----- */

  /* === ЗАМЕНИТЬ: вставьте сюда адрес вашей формы из Formspree ===
     1. Зарегистрируйтесь на https://formspree.io
     2. Создайте форму — получите endpoint вида https://formspree.io/f/abcd1234
     3. Вставьте его в строку ниже (вместо ВАШ_ID).
     Пока стоит ВАШ_ID — заявки реально не отправляются (режим демонстрации). */
  var FORM_ENDPOINT = "https://formspree.io/f/xrevkneg";

  var form = document.getElementById("signup-form");
  var success = document.getElementById("form-success");
  var errorMsg = document.getElementById("form-error");

  if (form) {
    var submitBtn = form.querySelector("button[type='submit']");
    var btnDefaultText = submitBtn ? submitBtn.textContent : "";

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var name = form.querySelector("#name");
      var phone = form.querySelector("#phone");
      var valid = true;

      // Простая валидация обязательных полей
      [name, phone].forEach(function (field) {
        if (!field.value.trim()) {
          field.classList.add("is-error");
          valid = false;
        } else {
          field.classList.remove("is-error");
        }
      });

      if (!valid) return;

      // Прячем прошлые сообщения
      if (success) success.hidden = true;
      if (errorMsg) errorMsg.hidden = true;

      // Демо-режим: endpoint ещё не настроен — просто показываем «Спасибо»
      if (FORM_ENDPOINT.indexOf("ВАШ_ID") !== -1) {
        showSuccess();
        return;
      }

      // Отправляем данные в фоне (форма остаётся на странице)
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Отправка…";
      }

      fetch(FORM_ENDPOINT, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (response.ok) {
            showSuccess();
          } else {
            showError();
          }
        })
        .catch(showError)
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = btnDefaultText;
          }
        });
    });

    function showSuccess() {
      form.reset();
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    function showError() {
      if (errorMsg) errorMsg.hidden = false;
    }

    // Убираем подсветку ошибки при вводе
    form.querySelectorAll(".form__input").forEach(function (input) {
      input.addEventListener("input", function () {
        input.classList.remove("is-error");
      });
    });
  }

  /* ----- 5. Клик по строке расписания → подстановка в форму заявки ----- */
  var scheduleRows = document.querySelectorAll(".schedule tbody tr");
  var commentField = document.getElementById("comment");
  var contactsSection = document.getElementById("contacts");

  function fillFromSchedule(row) {
    var cells = row.querySelectorAll("td");
    if (cells.length < 3) return;
    var day = cells[0].textContent.trim();
    var time = cells[1].textContent.trim();
    var group = cells[2].textContent.trim();

    // Подставляем данные занятия в комментарий
    if (commentField) {
      commentField.value =
        "Запись на занятие: " + day + ", " + time + ", группа «" + group + "»";
    }
    // Прокручиваем к форме и ставим фокус на поле «Имя»
    if (contactsSection) {
      contactsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    var nameField = document.getElementById("name");
    if (nameField) {
      setTimeout(function () { nameField.focus({ preventScroll: true }); }, 600);
    }
  }

  scheduleRows.forEach(function (row) {
    row.setAttribute("tabindex", "0");          // доступность с клавиатуры
    row.setAttribute("role", "button");
    row.addEventListener("click", function () { fillFromSchedule(row); });
    row.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fillFromSchedule(row);
      }
    });
  });

  /* ----- 6. Лайтбокс: клик по диплому/сертификату/награде открывает фото целиком ----- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxClose = document.getElementById("lightbox-close");
  // Берём реальные фото документов и галереи (теги <img>), заглушки не трогаем
  var diplomaImgs = document.querySelectorAll("img.diploma__img, img.gallery__img");

  function openLightbox(src, alt) {
    if (!lightbox) return;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "Документ";
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";   // блокируем прокрутку фона
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    // Если под лайтбоксом открыта галерея — оставляем прокрутку фона заблокированной
    var galleryOpen = gallery && gallery.classList.contains("is-open");
    document.body.style.overflow = galleryOpen ? "hidden" : "";
    lightboxImg.src = "";
  }

  diplomaImgs.forEach(function (img) {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.addEventListener("click", function () { openLightbox(img.src, img.alt); });
    img.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img.src, img.alt);
      }
    });
  });

  if (lightbox) {
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    // Клик по тёмному фону (не по самой картинке) — закрыть
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    // Закрытие по Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
    });
  }

  /* ----- 7. Год в подвале можно автоматизировать при желании -----
     var y = document.getElementById("year");
     if (y) y.textContent = new Date().getFullYear(); */

  /* ----- 8. Галерея: выезжает из левого края на весь экран ----- */
  var gallery = document.getElementById("gallery");
  var galleryClose = document.getElementById("gallery-close");
  var galleryTriggers = document.querySelectorAll("[data-gallery-open]");

  function openGallery() {
    if (!gallery) return;
    gallery.classList.add("is-open");
    gallery.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";   // блокируем прокрутку фона
    if (galleryClose) galleryClose.focus();
  }

  function closeGallery() {
    if (!gallery) return;
    gallery.classList.remove("is-open");
    gallery.setAttribute("aria-hidden", "true");
    // Не разблокируем фон, если поверх открыт лайтбокс с фото
    var lightboxOpen = lightbox && lightbox.classList.contains("is-open");
    document.body.style.overflow = lightboxOpen ? "hidden" : "";
  }

  galleryTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      openGallery();
    });
    // Доступность с клавиатуры (ссылки без href не реагируют на Enter сами)
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGallery();
      }
    });
  });

  if (gallery) {
    if (galleryClose) galleryClose.addEventListener("click", closeGallery);
    // Закрытие по Escape (если поверх не открыт лайтбокс — у него свой обработчик)
    document.addEventListener("keydown", function (e) {
      if (
        e.key === "Escape" &&
        gallery.classList.contains("is-open") &&
        !(lightbox && lightbox.classList.contains("is-open"))
      ) {
        closeGallery();
      }
    });

    /* Папки-вкладки: показываем только фото выбранной категории */
    var galleryTabs = gallery.querySelectorAll(".gallery__tab");
    var galleryItems = gallery.querySelectorAll(".gallery__item");
    var galleryScroll = gallery.querySelector(".gallery__scroll");

    galleryTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var filter = tab.getAttribute("data-filter");
        galleryTabs.forEach(function (t) { t.classList.remove("is-active"); });
        tab.classList.add("is-active");
        galleryItems.forEach(function (item) {
          var show = filter === "all" || item.getAttribute("data-cat") === filter;
          item.classList.toggle("is-hidden", !show);
        });
        if (galleryScroll) galleryScroll.scrollTop = 0;   // листаем ленту наверх
      });
    });
  }

  /* ----- 9. Кино-сцена «Выбор»: фото из размытого становится чётким, затем тает ----- */
  var scene = document.querySelector(".reveal-scene");
  if (scene) {
    var sceneMedia = scene.querySelector(".reveal-scene__media");
    var sceneImg = scene.querySelector(".reveal-scene__img");
    var sceneCaption = scene.querySelector(".reveal-scene__caption");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      // Без анимации — просто чёткая картинка и фраза
      if (sceneImg) sceneImg.style.filter = "none";
      if (sceneCaption) sceneCaption.style.opacity = "1";
    } else if (sceneMedia && sceneImg && sceneCaption) {
      var sceneTicking = false;

      function updateScene() {
        sceneTicking = false;
        var rect = scene.getBoundingClientRect();
        var total = rect.height - window.innerHeight;
        if (total <= 0) return;

        // Прогресс прокрутки внутри секции: 0 (вход) … 1 (выход)
        var p = -rect.top / total;
        if (p < 0) p = 0; else if (p > 1) p = 1;

        // Резкость: быстро в фокус (к p≈0.22), ДОЛГО чётко (до p≈0.82),
        // лёгкое размытие только в самом конце. Чёткое окно — большая часть прокрутки.
        var blur;
        if (p < 0.22) blur = 12 * (1 - p / 0.22);        // 12 → 0 (быстро в фокус)
        else if (p < 0.82) blur = 0;                      // чётко — почти всю секцию
        else blur = 12 * ((p - 0.82) / 0.18);             // 0 → 12 (лёгкий блюр в конце)
        sceneImg.style.filter = "blur(" + blur.toFixed(2) + "px)";

        sceneMedia.style.opacity = "1";

        // Фраза проявляется и держится почти весь блок
        var cop;
        if (p < 0.26) cop = 0;
        else if (p < 0.36) cop = (p - 0.26) / 0.10;        // проявление
        else if (p < 0.76) cop = 1;                         // держится
        else if (p < 0.86) cop = 1 - (p - 0.76) / 0.10;     // гаснет
        else cop = 0;
        sceneCaption.style.opacity = cop.toFixed(3);
      }

      function onSceneScroll() {
        if (!sceneTicking) {
          sceneTicking = true;
          window.requestAnimationFrame(updateScene);
        }
      }

      window.addEventListener("scroll", onSceneScroll, { passive: true });
      window.addEventListener("resize", onSceneScroll);
      updateScene(); // начальное состояние
    }
  }
})();

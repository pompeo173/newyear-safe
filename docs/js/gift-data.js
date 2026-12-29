"use strict";

window.DEFAULT_GIFT_DATA = {
  recipient: "Пипа",
  pin: "0607",
  startDate: "2026-07-06",
  headline: "Каждый день с тобой — мой главный подарок.",
  coupons: [
    "Ужин при свечах в любом ресторане на твой выбор",
    "Целый день без слова «нет» — исполняю любое желание",
    "Спонтанная поездка на выходные вдвоём в 2027 году"
  ],
  letter: "Моя родная Пипа!\n\nЭтот год стал особенным только потому, что в нём появилась ты. Спасибо за твою улыбку, тепло, поддержку и каждый наш вечер, который хочется пересматривать снова и снова.\n\nПусть 2027 год принесёт нам ещё больше путешествий, смеха до слёз и моментов, от которых замирает сердце. Я всегда рядом.",
  photos: [
    {
      id: "demo-1",
      title: "Наше начало",
      date: "06.07.2026",
      note: "Тот самый день, с которого всё началось. Загрузи сюда наше любимое фото прямо с iPhone через мастерскую подарка ✨",
      src: ""
    },
    {
      id: "demo-2",
      title: "Лучший вечер года",
      date: "Осень 2026",
      note: "Сюда можно добавить наш кадр с прогулки или свидания и написать твою личную записку на обороте ❤️",
      src: ""
    }
  ]
};

window.loadGiftData = () => {
  try {
    const raw = localStorage.getItem("newyear_safe_v1");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.pin) return parsed;
    }
  } catch (e) {}
  return structuredClone(window.DEFAULT_GIFT_DATA);
};

window.saveGiftData = (data) => {
  try {
    localStorage.setItem("newyear_safe_v1", JSON.stringify(data));
  } catch (e) {
    alert("Память браузера заполнена — попробуй загрузить чуть меньше фото или нажми «Скачать gift-data.js».");
  }
};
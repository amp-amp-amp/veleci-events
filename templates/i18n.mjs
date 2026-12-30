// Interface strings for event pages, by language.
// Event-specific wording (titles, programme, consent, dates) lives in events/<slug>/event.json.
export const UI = {
  en: {
    htmlLang: "en",
    ogLocale: "en_GB",
    turnstileLang: "en",
    sr: { date: "Date", time: "Time", format: "Format" },
    audience: "Who should attend",
    apply: "Register to attend",
    sections: { themes: "What we will cover", speakers: "Speakers", organisers: "Hosted by", programme: "Programme", apply: "Register to attend" },
    facts: { when: "When", where: "Where", language: "Language" },
    form: {
      name: "Full name", organisation: "Organisation", position: "Position", email: "Email", country: "Country",
      invited: "Who invited you?", select: "Select", who: "Name of person or firm", whoPlaceholder: "Name or organisation",
      question: "Your question for the speakers", optional: "(optional)", submit: "Register", sending: "Sending…"
    },
    errors: {
      name: "Please enter your full name", organisation: "Please enter your organisation", position: "Please enter your position",
      email: "Please enter your email", emailBad: "Please check the email address", country: "Please enter your country",
      invited: "Please select an option", fill: "Please complete the highlighted fields.",
      failed: "Your registration could not be sent. Please try again.", offline: "No connection to the server. Please check your internet connection and try again."
    },
    closed: { title: "Registration closed", text: "Registration for this webinar has closed." },
    done: { title: "Thank you for registering", spam: "If you do not see our email, please check your spam folder.", demo: "Preview mode: nothing was sent." }
  },
  ru: {
    htmlLang: "ru",
    ogLocale: "ru_RU",
    turnstileLang: "ru",
    sr: { date: "Дата", time: "Время", format: "Формат" },
    audience: "Для кого",
    apply: "Подать заявку",
    sections: { themes: "Темы вебинара", speakers: "Спикеры", organisers: "Организаторы", programme: "Программа", apply: "Заявка на участие" },
    facts: { when: "Когда", where: "Где", language: "Язык" },
    form: {
      name: "Имя и фамилия", organisation: "Организация", position: "Должность", email: "Email", country: "Страна",
      invited: "Кто вас пригласил", select: "Выберите", who: "Кто именно", whoPlaceholder: "Имя или организация",
      question: "Вопрос к спикерам", optional: "(необязательно)", submit: "Отправить заявку", sending: "Отправляем…"
    },
    errors: {
      name: "Укажите имя и фамилию", organisation: "Укажите организацию", position: "Укажите должность",
      email: "Укажите email", emailBad: "Проверьте адрес email", country: "Укажите страну",
      invited: "Выберите вариант", fill: "Заполните отмеченные поля.",
      failed: "Не удалось отправить заявку. Попробуйте ещё раз.", offline: "Нет связи с сервером. Проверьте интернет и попробуйте ещё раз."
    },
    closed: { title: "Регистрация закрыта", text: "Приём заявок на этот вебинар завершён." },
    done: { title: "Заявка получена", spam: "Если письмо не придёт, проверьте папку «Спам».", demo: "Режим предпросмотра: заявка никуда не отправлена." }
  }
};

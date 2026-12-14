import type {PublicPage} from '@/data/routes';
import type {ProductionStage} from '@/data/site';
import type {Locale} from './locales';

const en = {
  viewfinder: {
    heroLead: "From idea", heroMiddle: "To the final", heroEnd: "Edit",
    formats: "Reels · YouTube · Personal branding · Ads", explore: "Explore our work",
    brands: "Brands", status: "Status", open: "Open", rendering: "Rendering", durationUnknown: "Duration unavailable",
    workNote: "Select a clip to watch it in full. Every video was shot and edited by the DINAMI.VS team.",
    process: "From idea to final edit", idea: "Concept", shoot: "Shooting", edit: "Editing"
  },
  studio: {
    contactButton: "Contact",
    reelsTitle: "In Reel format",
    videoProduction: "Video production",
    processTitle: "How we work",
    processIntro: "Four stages of full-cycle production.",
    worksIntro: "Explore DINAMI.VS’s work. Each Reel opens on Instagram.",
    recommended: "Recommended",
    previousPackage: "Previous package",
    nextPackage: "Next package"
  },
  hud: {
    pageMissing: "Page not found",
    timeline: "Edit timeline",
    seek: "Scrub the page timeline",
    dark: "Dark",
    light: "Light",
    city: "Tashkent",
    clock: "Tashkent time",
    scenes: {start: "Start", work: "Work", pricing: "Pricing", process: "Process", faq: "FAQ", brief: "Brief", studio: "Studio"},
    heroLead: "Video",
    heroMiddle: "Made for",
    heroEnd: "Brands.",
    heroTags: "Concept · Shoot · Edit",
    packages: "Packages and pricing",
    shoot: "Discuss a shoot",
    studioTitle: "The studio toolkit",
    reels: "Published reels",
    editStatus: "In frame",
    workFirst: "Our",
    workSecond: "work.",
    workCallout: "Select a clip to watch",
    workDetail: "Reels from the DINAMI.VS portfolio.",
    clip: "Clip {number}",
    preview: "Preview {title}",
    closePreview: "Close preview",
    playback: "Playback via Instagram",
    featured: "Featured",
    tierStart: "Start",
    tierGrowth: "Growth",
    tierScale: "Scale",
    chooseOffer: "Choose package",
    requestOffer: "Discuss this offer",
    timing: "Timing agreed at briefing",
    stepOne: "Brief & script",
    stepTwo: "Shoot",
    stepThree: "Edit & finish",
    stepFour: "Delivery",
    delivery: "We deliver the finished videos for the channels agreed in your brief.",
    formName: "Name or brand",
    formNameHint: "Your name or brand",
    formProject: "Project details",
    formProjectHint: "What do you need to film, and where will it run?",
    formFormat: "Video format",
    formBudget: "Budget range (USD)",
    formOffer: "Package",
    formFlexible: "To be discussed",
    formIntro: "Put together your brief and send it to us on Instagram.",
    prepareBrief: "Prepare brief",
    briefReady: "Brief ready. Copy it and paste it into your Instagram message.",
    briefCopied: "Brief copied. Open Instagram and paste it into your message.",
    copyBrief: "Copy brief",
    briefText: "Your prepared brief"
  },
  nav: {
    home: "Home",
    works: "Works",
    services: "Services",
    pricing: "Pricing",
    process: "Process",
    about: "About",
    faq: "FAQ",
    contact: "Contact"
  },
  ui: {
    navigation: "Main navigation",
    footerNavigation: "Footer navigation",
    language: "Language",
    skip: "Skip to content",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    toggleTheme: "Toggle light or dark theme",
    production: "Video production studio",
    footer: "Video production studio",
    bootSkip: "Skip intro",
    bootInitializing: "Initializing system",
    noPublishedItems: "Nothing is published here yet.",
    homeTitle: "DINAMI.VS",
    summary: "Full-cycle video production for brands, from the first idea to the final edit.",
    viewWorks: "Explore our work",
    viewPricing: "View pricing",
    viewProcess: "See our process",
    viewAbout: "About the studio",
    viewServices: "Explore services",
    contact: "Discuss a project",
    instagram: "Open Instagram",
    reel: "Reel {number}",
    openReel: "Watch on Instagram",
    previousReel: "Previous Reel",
    nextReel: "Next Reel",
    externalTab: "Opens in a new tab",
    video: "{count, plural, one {# video} other {# videos}}",
    instagramAd: "Instagram advertising",
    experience: "Years of experience",
    brands: "Brands served",
    team: "Team members",
    videoOffers: "Video packages",
    adOffer: "Advertising",
    adSummary: "Advertising on the DINAMI.VS Instagram profile.",
    projectTitle: "Tell us what you’re making.",
    allWorks: "All works",
    equipment: "Our own production equipment",
    equipmentDetails: "We use our own production equipment for shoots.",
    productionQuestion: "What does full-cycle production include?",
    equipmentQuestion: "Do you have your own equipment?",
    pricingQuestion: "How much does a video package cost?",
    adsQuestion: "Can I advertise on your Instagram profile?",
    adsAnswer: "Yes. Advertising on the DINAMI.VS Instagram profile costs {price}.",
    contactQuestion: "How do I get in touch?",
    contactAnswer: "Send us a message on our Instagram profile.",
    brief: "What to include in your message",
    briefGoal: "Your brand and what the video should achieve",
    briefCount: "How many videos you’re considering",
    briefReferences: "Any visual references you’d like to share",
    cameraOperators: "Camera operators",
    editors: "Editors",
    manager: "Manager",
    teamTitle: "The production team",
    featured: "Selected work",
    fromIdea: "From idea to final cut"
  },
  pages: {
    works: {
      title: "Selected work.",
      intro: "Explore five DINAMI.VS videos. Each Reel opens directly on Instagram."
    },
    services: {
      title: "Video production.",
      intro: "Ideas, shooting and editing, with our own equipment."
    },
    pricing: {
      title: "Production pricing.",
      intro: "Choose a video package or advertise on our Instagram profile. All prices are in USD."
    },
    process: {
      title: "From idea to final cut.",
      intro: "Three stages of full-cycle production."
    },
    about: {
      title: "About DINAMI.VS.",
      intro: "A five-person team covering ideas, shooting and editing."
    },
    faq: {
      title: "Frequently asked questions.",
      intro: "Answers about video production, packages and how to get in touch."
    },
    contact: {
      title: "Let’s talk video.",
      intro: "Message DINAMI.VS on Instagram to discuss your project."
    }
  },
  stages: {
    ideas: {
      title: "Ideas",
      description: "We turn your goal into a video concept and plan what needs to be filmed."
    },
    shooting: {
      title: "Shooting",
      description: "Our camera operators bring the concept to life on set with our own production equipment."
    },
    editing: {
      title: "Editing",
      description: "Our editors assemble the footage and refine the cut into a finished video."
    }
  }
};

type Messages = typeof en & {
  nav: Record<PublicPage, string>;
  pages: Record<Exclude<PublicPage, 'home'>, {title: string; intro: string}>;
  stages: Record<ProductionStage, {title: string; description: string}>;
};

const uz = {
  viewfinder: {
    heroLead: "G‘oyadan", heroMiddle: "Yakuniy", heroEnd: "Montajgacha",
    formats: "Roliklar · YouTube · Shaxsiy brend · Reklama", explore: "Ishlarimizni ko‘ring",
    brands: "Brendlar", status: "Holati", open: "Ochiq", rendering: "Rendering", durationUnknown: "Davomiyligi ko‘rsatilmagan",
    workNote: "To‘liq ko‘rish uchun klipni bosing. Barcha videolar DINAMI.VS jamoasi tomonidan suratga olingan va montaj qilingan.",
    process: "G‘oyadan yakuniy montajgacha", idea: "G‘oya", shoot: "Suratga olish", edit: "Montaj"
  },
  studio: {
    contactButton: "Bog‘lanish",
    reelsTitle: "Reels formatida",
    videoProduction: "Video ishlab chiqarish",
    processTitle: "Qanday ishlaymiz",
    processIntro: "To‘liq video ishlab chiqarishning to‘rt bosqichi.",
    worksIntro: "DINAMI.VS ishlarini ko‘ring. Har bir Reel Instagramda ochiladi.",
    recommended: "Tavsiya etiladi",
    previousPackage: "Oldingi paket",
    nextPackage: "Keyingi paket"
  },
  hud: {
    pageMissing: "Sahifa topilmadi",
    timeline: "Montaj shkalasi",
    seek: "Sahifa shkalasi bo‘ylab o‘tish",
    dark: "Qorong‘i",
    light: "Yorug‘",
    city: "Toshkent",
    clock: "Toshkent vaqti",
    scenes: {start: "Boshlash", work: "Ish", pricing: "Narxlar", process: "Jarayon", faq: "TSS", brief: "Brif", studio: "Studiya"},
    heroLead: "Video",
    heroMiddle: "Brendingiz",
    heroEnd: "uchun.",
    heroTags: "G‘oya · Suratga olish · Montaj",
    packages: "Paketlar va narxlar",
    shoot: "Suratga olishni muhokama qilish",
    studioTitle: "Studiya imkoniyatlari",
    reels: "E’lon qilingan roliklar",
    editStatus: "Kadrda",
    workFirst: "Bizning",
    workSecond: "ishimiz.",
    workCallout: "Tomosha qilish uchun klipni tanlang",
    workDetail: "DINAMI.VS portfoliosidagi roliklar.",
    clip: "Klip {number}",
    preview: "{title} — tomosha qilish",
    closePreview: "Klip oynasini yopish",
    playback: "Instagram orqali ijro",
    featured: "Tavsiya",
    tierStart: "Start",
    tierGrowth: "Growth",
    tierScale: "Scale",
    chooseOffer: "Paketni tanlash",
    requestOffer: "Taklifni muhokama qilish",
    timing: "Muddat brifda kelishiladi",
    stepOne: "Brif va ssenariy",
    stepTwo: "Suratga olish",
    stepThree: "Montaj va pardoz",
    stepFour: "Topshirish",
    delivery: "Tayyor videolarni brifda kelishilgan kanallarga mos holda topshiramiz.",
    formName: "Ism yoki brend",
    formNameHint: "Ismingiz yoki brendingiz",
    formProject: "Loyiha haqida",
    formProjectHint: "Nimani suratga olish kerak va video qayerda chiqadi?",
    formFormat: "Video formati",
    formBudget: "Byudjet oralig‘i (USD)",
    formOffer: "Paket",
    formFlexible: "Kelishiladi",
    formIntro: "Brifni tayyorlang va uni Instagram orqali bizga yuboring.",
    prepareBrief: "Brifni tayyorlash",
    briefReady: "Brif tayyor. Uni nusxalab, Instagram xabariga joylang.",
    briefCopied: "Brif nusxalandi. Instagram’ni oching va uni xabarga joylang.",
    copyBrief: "Brifni nusxalash",
    briefText: "Tayyor brif"
  },
  nav: {
    home: "Bosh sahifa",
    works: "Ishlar",
    services: "Xizmatlar",
    pricing: "Narxlar",
    process: "Jarayon",
    about: "Biz haqimizda",
    faq: "Savollar",
    contact: "Aloqa"
  },
  ui: {
    navigation: "Asosiy navigatsiya",
    footerNavigation: "Quyi navigatsiya",
    language: "Til",
    skip: "Asosiy kontentga o‘tish",
    openMenu: "Menyuni ochish",
    closeMenu: "Menyuni yopish",
    toggleTheme: "Yorug‘ va qorong‘i rejimni almashtirish",
    production: "Video ishlab chiqarish studiyasi",
    footer: "Video ishlab chiqarish studiyasi",
    bootSkip: "Kirishni o‘tkazish",
    bootInitializing: "Tizim ishga tushmoqda",
    noPublishedItems: "Bu yerda hozircha hech narsa e’lon qilinmagan.",
    homeTitle: "DINAMI.VS",
    summary: "Brendlar uchun to‘liq video ishlab chiqarish: ilk g‘oyadan yakuniy montajgacha.",
    viewWorks: "Ishlarni ko‘rish",
    viewPricing: "Narxlarni ko‘ring",
    viewProcess: "Jarayonni ko‘ring",
    viewAbout: "Studiya haqida",
    viewServices: "Xizmatlarni ko‘ring",
    contact: "Loyihani muhokama qilish",
    instagram: "Instagram’ni ochish",
    reel: "Reel {number}",
    openReel: "Instagram’da ko‘rish",
    previousReel: "Oldingi Reel",
    nextReel: "Keyingi Reel",
    externalTab: "Yangi varaqda ochiladi",
    video: "{count} ta video",
    instagramAd: "Instagram’da reklama",
    experience: "Yillik tajriba",
    brands: "Biz bilan ishlagan brendlar",
    team: "Jamoa a’zolari",
    videoOffers: "Video paketlar",
    adOffer: "Reklama",
    adSummary: "DINAMI.VS Instagram sahifasida reklama.",
    projectTitle: "Loyihangiz haqida yozing.",
    allWorks: "Barcha ishlar",
    equipment: "O‘z ishlab chiqarish uskunalarimiz",
    equipmentDetails: "Suratga olishda o‘z uskunalarimizdan foydalanamiz.",
    productionQuestion: "To‘liq video ishlab chiqarish nimalarni o‘z ichiga oladi?",
    equipmentQuestion: "O‘z uskunalaringiz bormi?",
    pricingQuestion: "Video paketlari qancha turadi?",
    adsQuestion: "Instagram sahifangizda reklama bera olamanmi?",
    adsAnswer: "Ha. DINAMI.VS Instagram sahifasida reklama narxi {price}.",
    contactQuestion: "Qanday bog‘lanish mumkin?",
    contactAnswer: "Instagram sahifamiz orqali xabar yuboring.",
    brief: "Xabarda nimalarni ko‘rsatish mumkin",
    briefGoal: "Brendingiz va videodan ko‘zlangan maqsad",
    briefCount: "Qancha video kerakligi",
    briefReferences: "Sizga yoqqan vizual namunalar",
    cameraOperators: "Operatorlar",
    editors: "Montajchilar",
    manager: "Menejer",
    teamTitle: "Ishlab chiqarish jamoasi",
    featured: "Tanlangan ishlar",
    fromIdea: "G‘oyadan yakuniy montajgacha"
  },
  pages: {
    works: {
      title: "Tanlangan ishlar.",
      intro: "DINAMI.VS’ning beshta videosini tomosha qiling. Har bir Reel Instagram’da ochiladi."
    },
    services: {
      title: "Video ishlab chiqarish.",
      intro: "G‘oya, suratga olish va montaj. Ishda o‘z uskunalarimizdan foydalanamiz."
    },
    pricing: {
      title: "Video narxlari.",
      intro: "Video paketini tanlang yoki Instagram sahifamizda reklama bering. Narxlar AQSH dollarida."
    },
    process: {
      title: "G‘oyadan montajgacha.",
      intro: "To‘liq video ishlab chiqarishning uch bosqichi."
    },
    about: {
      title: "DINAMI.VS haqida.",
      intro: "G‘oya, suratga olish va montaj bilan shug‘ullanuvchi besh kishilik jamoa."
    },
    faq: {
      title: "Ko‘p beriladigan savollar.",
      intro: "Video ishlab chiqarish, paketlar va aloqa haqida javoblar."
    },
    contact: {
      title: "Video haqida gaplashamiz.",
      intro: "Loyihangizni muhokama qilish uchun DINAMI.VS’ga Instagram orqali yozing."
    }
  },
  stages: {
    ideas: {
      title: "G‘oya",
      description: "Maqsadingiz asosida video g‘oyasini ishlab chiqamiz va nimalarni suratga olishni rejalashtiramiz."
    },
    shooting: {
      title: "Suratga olish",
      description: "Operatorlarimiz g‘oyani o‘z ishlab chiqarish uskunalarimiz yordamida suratga oladi."
    },
    editing: {
      title: "Montaj",
      description: "Montajchilarimiz tasvirlarni yig‘ib, ularni yakuniy videoga aylantiradi."
    }
  }
} satisfies Messages;

const ru = {
  viewfinder: {
    heroLead: "От идеи", heroMiddle: "До финального", heroEnd: "Монтажа",
    formats: "Ролики · YouTube · Личный бренд · Реклама", explore: "Смотреть работы",
    brands: "Бренды", status: "Статус", open: "Открыто", rendering: "Рендеринг", durationUnknown: "Длительность не указана",
    workNote: "Выберите ролик, чтобы посмотреть его целиком. Все видео сняты и смонтированы командой DINAMI.VS.",
    process: "От идеи до финального монтажа", idea: "Идея", shoot: "Съёмка", edit: "Монтаж"
  },
  studio: {
    contactButton: "Связаться",
    reelsTitle: "В формате Reels",
    videoProduction: "Видеопроизводство",
    processTitle: "Как мы работаем",
    processIntro: "Четыре этапа полного цикла видеопроизводства.",
    worksIntro: "Посмотрите работы DINAMI.VS. Каждый ролик открывается в Instagram.",
    recommended: "Рекомендуем",
    previousPackage: "Предыдущий пакет",
    nextPackage: "Следующий пакет"
  },
  hud: {
    pageMissing: "Страница не найдена",
    timeline: "Шкала монтажа",
    seek: "Перемещение по шкале страницы",
    dark: "Тёмная",
    light: "Светлая",
    city: "Ташкент",
    clock: "Время в Ташкенте",
    scenes: {start: "Старт", work: "Работы", pricing: "Цены", process: "Процесс", faq: "FAQ", brief: "Бриф", studio: "Студия"},
    heroLead: "Видео",
    heroMiddle: "Для вашего",
    heroEnd: "бренда.",
    heroTags: "Идея · Съёмка · Монтаж",
    packages: "Пакеты и цены",
    shoot: "Обсудить съёмку",
    studioTitle: "Возможности студии",
    reels: "Ролики в портфолио",
    editStatus: "В кадре",
    workFirst: "Наши",
    workSecond: "работы.",
    workCallout: "Выберите ролик для просмотра",
    workDetail: "Ролики из портфолио DINAMI.VS.",
    clip: "Ролик {number}",
    preview: "Смотреть «{title}»",
    closePreview: "Закрыть просмотр",
    playback: "Воспроизведение через Instagram",
    featured: "Рекомендуем",
    tierStart: "Start",
    tierGrowth: "Growth",
    tierScale: "Scale",
    chooseOffer: "Выбрать пакет",
    requestOffer: "Обсудить предложение",
    timing: "Сроки согласуем на брифинге",
    stepOne: "Бриф и сценарий",
    stepTwo: "Съёмка",
    stepThree: "Монтаж и обработка",
    stepFour: "Сдача",
    delivery: "Передаём готовые видео для площадок, согласованных в брифе.",
    formName: "Имя или бренд",
    formNameHint: "Ваше имя или название бренда",
    formProject: "О проекте",
    formProjectHint: "Что нужно снять и где будет опубликовано видео?",
    formFormat: "Формат видео",
    formBudget: "Бюджет (USD)",
    formOffer: "Пакет",
    formFlexible: "Обсудим",
    formIntro: "Составьте бриф и отправьте его нам в Instagram.",
    prepareBrief: "Подготовить бриф",
    briefReady: "Бриф готов. Скопируйте его и вставьте в сообщение в Instagram.",
    briefCopied: "Бриф скопирован. Откройте Instagram и вставьте текст в сообщение.",
    copyBrief: "Скопировать бриф",
    briefText: "Ваш бриф"
  },
  nav: {
    home: "Главная",
    works: "Работы",
    services: "Услуги",
    pricing: "Цены",
    process: "Процесс",
    about: "О нас",
    faq: "Вопросы",
    contact: "Контакты"
  },
  ui: {
    navigation: "Основная навигация",
    footerNavigation: "Навигация в подвале",
    language: "Язык",
    skip: "Перейти к содержанию",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    toggleTheme: "Переключить светлую или тёмную тему",
    production: "Студия видеопроизводства",
    footer: "Студия видеопроизводства",
    bootSkip: "Пропустить",
    bootInitializing: "Запуск системы",
    noPublishedItems: "Здесь пока ничего не опубликовано.",
    homeTitle: "DINAMI.VS",
    summary: "Полный цикл видеопроизводства для брендов: от первой идеи до финального монтажа.",
    viewWorks: "Смотреть работы",
    viewPricing: "Смотреть цены",
    viewProcess: "Как мы работаем",
    viewAbout: "О студии",
    viewServices: "Смотреть услуги",
    contact: "Обсудить проект",
    instagram: "Открыть Instagram",
    reel: "Reel {number}",
    openReel: "Смотреть в Instagram",
    previousReel: "Предыдущий ролик",
    nextReel: "Следующий ролик",
    externalTab: "Откроется в новой вкладке",
    video: "{count} видео",
    instagramAd: "Реклама в Instagram",
    experience: "Лет опыта",
    brands: "Брендов, с которыми мы работали",
    team: "Человек в команде",
    videoOffers: "Видеопакеты",
    adOffer: "Реклама",
    adSummary: "Реклама в профиле DINAMI.VS в Instagram.",
    projectTitle: "Расскажите о вашем проекте.",
    allWorks: "Все работы",
    equipment: "Собственное оборудование",
    equipmentDetails: "На съёмках мы используем собственное оборудование.",
    productionQuestion: "Что входит в полный цикл видеопроизводства?",
    equipmentQuestion: "У вас есть собственное оборудование?",
    pricingQuestion: "Сколько стоит пакет видео?",
    adsQuestion: "Можно разместить рекламу в вашем Instagram?",
    adsAnswer: "Да. Реклама в профиле DINAMI.VS в Instagram стоит {price}.",
    contactQuestion: "Как с вами связаться?",
    contactAnswer: "Отправьте сообщение в нашем профиле Instagram.",
    brief: "Что можно указать в сообщении",
    briefGoal: "Ваш бренд и цель видео",
    briefCount: "Желаемое количество видео",
    briefReferences: "Визуальные примеры, которыми хотите поделиться",
    cameraOperators: "Оператора",
    editors: "Монтажёра",
    manager: "Менеджер",
    teamTitle: "Команда продакшена",
    featured: "Избранные работы",
    fromIdea: "От идеи до финального монтажа"
  },
  pages: {
    works: {
      title: "Избранные работы.",
      intro: "Посмотрите пять видео DINAMI.VS. Каждый Reel открывается в Instagram."
    },
    services: {
      title: "Видеопроизводство.",
      intro: "Идея, съёмка и монтаж. Работаем на собственном оборудовании."
    },
    pricing: {
      title: "Цены на продакшен.",
      intro: "Выберите пакет видео или разместите рекламу в нашем Instagram. Цены указаны в долларах США."
    },
    process: {
      title: "От идеи до монтажа.",
      intro: "Три этапа полного цикла видеопроизводства."
    },
    about: {
      title: "О студии DINAMI.VS.",
      intro: "Команда из пяти человек, которая работает над идеями, съёмкой и монтажом."
    },
    faq: {
      title: "Частые вопросы.",
      intro: "О видеопроизводстве, пакетах и способе связаться со студией."
    },
    contact: {
      title: "Обсудим ваше видео.",
      intro: "Напишите DINAMI.VS в Instagram, чтобы обсудить ваш проект."
    }
  },
  stages: {
    ideas: {
      title: "Идея",
      description: "Опираясь на вашу задачу, разрабатываем концепцию видео и планируем съёмку."
    },
    shooting: {
      title: "Съёмка",
      description: "Наши операторы воплощают концепцию на площадке с помощью собственного оборудования."
    },
    editing: {
      title: "Монтаж",
      description: "Наши монтажёры собирают материал и доводят его до готового видео."
    }
  }
} satisfies Messages;

export const messages = {en, ru, uz} satisfies Record<Locale, Messages>;

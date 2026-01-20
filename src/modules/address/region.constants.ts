export type Lang = "uz" | "ru" | "en"

type RegionConst = {
  id: number // uuid ko‘rinishida saqlaymiz – frontend DTO'lari IsUUID() bilan mos bo‘ladi
  name: { uz: string; ru: string; en: string }
  districts?: { id: number; name: { uz: string; ru: string; en: string } }[]
}


const REGIONS: RegionConst[] = [
  {
    id: 1,
    name: {
      uz: "Qoraqalpog‘iston Respublikasi",
      en: "Republic of Karakalpakstan",
      ru: "Республика Каракалпакстан",
    },
    districts: [
      {
        id: 15,
        name: {
          uz: "Amudaryo tumani",
          en: "Amudarya district",
          ru: "Амударьинский район",
        },
      },
      {
        id: 16,
        name: {
          uz: "Beruniy tumani",
          en: "Beruniy district",
          ru: "Берунийский район",
        },
      },
      {
        id: 17,
        name: {
          uz: "Kegayli tumani",
          en: "Kegeyli district",
          ru: "Кегейлийский район",
        },
      },
      {
        id: 18,
        name: {
          uz: "Qonliko‘l tumani",
          en: "Konlikul district",
          ru: "Канлыкульский район",
        },
      },
      {
        id: 19,
        name: {
          uz: "Qorao‘zak tumani",
          en: "Karaozak district",
          ru: "Караузякский район",
        },
      },
      {
        id: 20,
        name: {
          uz: "Qo‘ng‘irot tumani",
          en: "Kungrad district",
          ru: "Кунградский район",
        },
      },
      {
        id: 21,
        name: {
          uz: "Mo‘ynoq tumani",
          en: "Muynak district",
          ru: "Муйнакский район",
        },
      },
      {
        id: 22,
        name: {
          uz: "Nukus tumani",
          en: "Nukus district",
          ru: "Нукусский район",
        },
      },
      {
        id: 23,
        name: { uz: "Nukus shahri", en: "Nukus city", ru: "Город Нукус" },
      },
      {
        id: 24,
        name: {
          uz: "Taxtako‘pir tumani",
          en: "Takhtakupir district",
          ru: "Тахтакупырский район",
        },
      },
      {
        id: 25,
        name: {
          uz: "To‘rtko‘l tumani",
          en: "Turtkul district",
          ru: "Турткульский район",
        },
      },
      {
        id: 26,
        name: {
          uz: "Xo‘jayli tumani",
          en: "Khojayli district",
          ru: "Ходжейлийский район",
        },
      },
      {
        id: 27,
        name: {
          uz: "Chimboy tumani",
          en: "Chimbay district",
          ru: "Чимбайский район",
        },
      },
      {
        id: 28,
        name: {
          uz: "Shumanay tumani",
          en: "Shumanay district",
          ru: "Шуманайский район",
        },
      },
      {
        id: 29,
        name: {
          uz: "Ellikqal‘a tumani",
          en: "Ellikkala district",
          ru: "Элликкалинский район",
        },
      },
      {
        id: 209,
        name: {
          uz: "Taxiatosh shahri",
          en: "Takhyatosh city",
          ru: "Город Тахиаташ",
        },
      },
      {
        id: 216,
        name: {
          uz: "Bo‘zatov tumani",
          en: "Bozatov district",
          ru: "Бозатовский район",
        },
      },
    ],
  },
  {
    id: 2,
    name: {
      uz: "Andijon viloyati",
      en: "Andijan region",
      ru: "Андижанская область",
    },
    districts: [
      {
        id: 30,
        name: { uz: "Andijon shahri", en: "Andijan city", ru: "Город Андижан" },
      },
      {
        id: 31,
        name: {
          uz: "Andijon tumani",
          en: "Andijan district",
          ru: "Андижанский район",
        },
      },
      {
        id: 32,
        name: {
          uz: "Asaka tumani",
          en: "Asaka district",
          ru: "Асакинский район",
        },
      },
      {
        id: 33,
        name: {
          uz: "Baliqchi tumani",
          en: "Balikchi district",
          ru: "Балыкчинский район",
        },
      },
      {
        id: 34,
        name: {
          uz: "Buloqboshi tumani",
          en: "Bulakbashi district",
          ru: "Булакбашинский район",
        },
      },
      {
        id: 35,
        name: { uz: "Bo‘z tumani", en: "Boz district", ru: "Бозский район" },
      },
      {
        id: 36,
        name: {
          uz: "Jalaquduq tumani",
          en: "Jalakuduk district",
          ru: "Джалакудукский район",
        },
      },
      {
        id: 37,
        name: {
          uz: "Izbosgan tumani",
          en: "Izboskan district",
          ru: "Избосканский район",
        },
      },
      {
        id: 38,
        name: { uz: "Qorasuv shahri", en: "Karasuu city", ru: "Город Карасу" },
      },
      {
        id: 39,
        name: {
          uz: "Qo‘rg‘ontepa tumani",
          en: "Kurgantepa district",
          ru: "Кургантепинский район",
        },
      },
      {
        id: 40,
        name: {
          uz: "Marhamat tumani",
          en: "Markhamat district",
          ru: "Мархаматский район",
        },
      },
      {
        id: 41,
        name: {
          uz: "Oltinko‘l tumani",
          en: "Altinkul district",
          ru: "Алтынкульский район",
        },
      },
      {
        id: 42,
        name: {
          uz: "Paxtaobod tumani",
          en: "Pakhtaabad district",
          ru: "Пахтаабадский район",
        },
      },
      {
        id: 43,
        name: {
          uz: "Ulug‘nor tumani",
          en: "Ulugnor district",
          ru: "Улугнорский район",
        },
      },
      {
        id: 44,
        name: {
          uz: "Xonabod tumani",
          en: "Khanabad district",
          ru: "Ханабадский район",
        },
      },
      {
        id: 45,
        name: {
          uz: "Xo‘jaobod shahri",
          en: "Khojaabad city",
          ru: "Город Ходжаабад",
        },
      },
      {
        id: 46,
        name: {
          uz: "Shahrixon tumani",
          en: "Shahrihan district",
          ru: "Шахриханский район",
        },
      },
      {
        id: 210,
        name: { uz: "Asaka shahri", en: "Asaka city", ru: "Город Асака" },
      },
    ],
  },
  {
    id: 3,
    name: {
      uz: "Buxoro viloyati",
      en: "Bukhara region",
      ru: "Бухарская область",
    },
    districts: [
      {
        id: 47,
        name: { uz: "Buxoro shahri", en: "Bukhara city", ru: "Город Бухара" },
      },
      {
        id: 48,
        name: {
          uz: "Buxoro tumani",
          en: "Bukhara district",
          ru: "Бухарский район",
        },
      },
      {
        id: 49,
        name: {
          uz: "Vobkent tumani",
          en: "Vabkent district",
          ru: "Вабкентский район",
        },
      },
      {
        id: 50,
        name: {
          uz: "G‘ijduvon tumani",
          en: "Gijduvan district",
          ru: "Гиждуванский район",
        },
      },
      {
        id: 51,
        name: {
          uz: "Jondor tumani",
          en: "Jondor district",
          ru: "Джондорский район",
        },
      },
      {
        id: 52,
        name: {
          uz: "Kogon tumani",
          en: "Kogon district",
          ru: "Каганский район",
        },
      },
      {
        id: 53,
        name: { uz: "Kogon shahri", en: "Kogon city", ru: "Город Каган" },
      },
      {
        id: 54,
        name: {
          uz: "Qorako‘l tumani",
          en: "Karakul district",
          ru: "Каракульский район",
        },
      },
      {
        id: 55,
        name: {
          uz: "Qorovulbozor tumani",
          en: "Karovulbazar district",
          ru: "Караулбазарский район",
        },
      },
      {
        id: 56,
        name: { uz: "Olot tumani", en: "Olot district", ru: "Алатский район" },
      },
      {
        id: 57,
        name: {
          uz: "Peshku tumani",
          en: "Peshku district",
          ru: "Пешкунский район",
        },
      },
      {
        id: 58,
        name: {
          uz: "Romitan tumani",
          en: "Romitan district",
          ru: "Ромитанский район",
        },
      },
      {
        id: 59,
        name: {
          uz: "Shofirkon tumani",
          en: "Shofirkon district",
          ru: "Шафирканский район",
        },
      },
    ],
  },
  {
    id: 4,
    name: {
      uz: "Jizzax viloyati",
      en: "Jizzakh region",
      ru: "Джизакская область",
    },
    districts: [
      {
        id: 60,
        name: {
          uz: "Arnasoy tumani",
          en: "Arnasay district",
          ru: "Арнасайский район",
        },
      },
      {
        id: 61,
        name: {
          uz: "Baxmal tumani",
          en: "Bakhmal district",
          ru: "Бахмальский район",
        },
      },
      {
        id: 62,
        name: {
          uz: "G‘allaorol tumani",
          en: "Gallaaral district",
          ru: "Галляаральский район",
        },
      },
      {
        id: 63,
        name: {
          uz: "Do‘stlik tumani",
          en: "Dustlik district",
          ru: "Дустликский район",
        },
      },
      {
        id: 64,
        name: {
          uz: "Sh.Rashidov tumani",
          en: "Sharof Rashidov district",
          ru: "Шараф Рашидовский район",
        },
      },
      {
        id: 65,
        name: { uz: "Jizzax shahri", en: "Jizzakh city", ru: "Город Джизак" },
      },
      {
        id: 66,
        name: {
          uz: "Zarbdor tumani",
          en: "Zarbdor district",
          ru: "Зарбдорский район",
        },
      },
      {
        id: 67,
        name: {
          uz: "Zafarobod tumani",
          en: "Zafarabad district",
          ru: "Зафарабадский район",
        },
      },
      {
        id: 68,
        name: {
          uz: "Zomin tumani",
          en: "Zomin district",
          ru: "Зааминский район",
        },
      },
      {
        id: 69,
        name: {
          uz: "Mirzacho‘l tumani",
          en: "Mirzachul district",
          ru: "Мирзачульский район",
        },
      },
      {
        id: 70,
        name: {
          uz: "Paxtakor tumani",
          en: "Paxtakor district",
          ru: "Пахтакорский район",
        },
      },
      {
        id: 71,
        name: {
          uz: "Forish tumani",
          en: "Forish district",
          ru: "Фаришский район",
        },
      },
      {
        id: 72,
        name: {
          uz: "Yangiobod tumani",
          en: "Yangiabad district",
          ru: "Янгиабадский район",
        },
      },
    ],
  },
  {
    id: 5,
    name: {
      uz: "Qashqadaryo viloyati",
      en: "Kashkadarya region",
      ru: "Кашкадарьинская область",
    },
    districts: [
      {
        id: 73,
        name: {
          uz: "G‘uzor tumani",
          en: "Guzar district",
          ru: "Гузарский район",
        },
      },
      {
        id: 74,
        name: {
          uz: "Dehqonobod tumani",
          en: "Dehkanabad district",
          ru: "Дехканабадский район",
        },
      },
      {
        id: 75,
        name: {
          uz: "Qamashi tumani",
          en: "Kamashi district",
          ru: "Камашинский район",
        },
      },
      {
        id: 76,
        name: {
          uz: "Qarshi tumani",
          en: "Karshi district",
          ru: "Каршинский район",
        },
      },
      {
        id: 77,
        name: { uz: "Qarshi shahri", en: "Karshi city", ru: "Город Карши" },
      },
      {
        id: 78,
        name: {
          uz: "Kasbi tumani",
          en: "Kasbi district",
          ru: "Касбийский район",
        },
      },
      {
        id: 79,
        name: {
          uz: "Kitob tumani",
          en: "Kitab district",
          ru: "Китабский район",
        },
      },
      {
        id: 80,
        name: {
          uz: "Koson tumani",
          en: "Koson district",
          ru: "Касанский район",
        },
      },
      {
        id: 81,
        name: {
          uz: "Mirishkor tumani",
          en: "Mirishkor district",
          ru: "Миришкорский район",
        },
      },
      {
        id: 82,
        name: {
          uz: "Muborak tumani",
          en: "Muborak district",
          ru: "Мубарекский район",
        },
      },
      {
        id: 83,
        name: {
          uz: "Nishon tumani",
          en: "Nishon district",
          ru: "Нишанский район",
        },
      },
      {
        id: 84,
        name: {
          uz: "Chiroqchi tumani",
          en: "Chirakchi district",
          ru: "Чиракчинский район",
        },
      },
      {
        id: 85,
        name: {
          uz: "Shahrisabz tumani",
          en: "Shahrisabz district",
          ru: "Шахрисабзский район",
        },
      },
      {
        id: 86,
        name: {
          uz: "Yakkabog‘ tumani",
          en: "Yakkabog district",
          ru: "Яккабагский район",
        },
      },
      {
        id: 218,
        name: {
          uz: "Ko‘kdala tumani",
          en: "Kukdala district",
          ru: "Кукдалинский район",
        },
      },
    ],
  },
  {
    id: 6,
    name: {
      uz: "Navoiy viloyati",
      en: "Navoi region",
      ru: "Навоийская область",
    },
    districts: [
      {
        id: 87,
        name: {
          uz: "Zarafshon shahri",
          en: "Zarafshan city",
          ru: "Город Зарафшан",
        },
      },
      {
        id: 88,
        name: {
          uz: "Karmana tumani",
          en: "Karmana district",
          ru: "Карманинский район",
        },
      },
      {
        id: 89,
        name: {
          uz: "Qiziltepa tumani",
          en: "Kiziltepa district",
          ru: "Кызылтепинский район",
        },
      },
      {
        id: 90,
        name: {
          uz: "Konimex tumani",
          en: "Konimex district",
          ru: "Конимехский район",
        },
      },
      {
        id: 91,
        name: {
          uz: "Navbahor tumani",
          en: "Navbahor district",
          ru: "Навбахорский район",
        },
      },
      {
        id: 92,
        name: { uz: "Navoiy shahri", en: "Navoi city", ru: "Город Навои" },
      },
      {
        id: 93,
        name: {
          uz: "Nurota tumani",
          en: "Nurota district",
          ru: "Нуротинский район",
        },
      },
      {
        id: 94,
        name: {
          uz: "Tomdi tumani",
          en: "Tomdi district",
          ru: "Томдинский район",
        },
      },
      {
        id: 95,
        name: {
          uz: "Uchquduq tumani",
          en: "Uchquduq district",
          ru: "Учкудукский район",
        },
      },
      {
        id: 96,
        name: {
          uz: "Xatirchi tumani",
          en: "Khatirchi district",
          ru: "Хатырчинский район",
        },
      },
    ],
  },
  {
    id: 7,
    name: {
      uz: "Namangan viloyati",
      en: "Namangan region",
      ru: "Наманганская область",
    },
    districts: [
      {
        id: 97,
        name: {
          uz: "Kosonsoy tumani",
          en: "Kosonsoy district",
          ru: "Косонсойский район",
        },
      },
      {
        id: 98,
        name: {
          uz: "Mingbuloq tumani",
          en: "Mingbuloq district",
          ru: "Мингбулокский район",
        },
      },
      {
        id: 99,
        name: {
          uz: "Namangan tumani",
          en: "Namangan district",
          ru: "Наманганский район",
        },
      },
      {
        id: 100,
        name: {
          uz: "Namangan shahri",
          en: "Namangan city",
          ru: "Город Наманган",
        },
      },
      {
        id: 101,
        name: {
          uz: "Norin tumani",
          en: "Norin district",
          ru: "Норинский район",
        },
      },
      {
        id: 102,
        name: { uz: "Pop tumani", en: "Pop district", ru: "Попский район" },
      },
      {
        id: 103,
        name: {
          uz: "To‘raqo‘rg‘on tumani",
          en: "Torakurgan district",
          ru: "Туракурганский район",
        },
      },
      {
        id: 104,
        name: {
          uz: "Uychi tumani",
          en: "Uychi district",
          ru: "Уйчинский район",
        },
      },
      {
        id: 105,
        name: {
          uz: "Uchqo‘rg‘on tumani",
          en: "Uchkurgan district",
          ru: "Учкурганский район",
        },
      },
      {
        id: 106,
        name: {
          uz: "Chortoq tumani",
          en: "Chortoq district",
          ru: "Чартокский район",
        },
      },
      {
        id: 107,
        name: {
          uz: "Chust tumani",
          en: "Chust district",
          ru: "Чустский район",
        },
      },
      {
        id: 108,
        name: {
          uz: "Yangiqo‘rg‘on tumani",
          en: "Yangikurgan district",
          ru: "Янгикурганский район",
        },
      },
    ],
  },
  {
    id: 8,
    name: {
      uz: "Samarqand viloyati",
      en: "Samarkand region",
      ru: "Самаркандская область",
    },
    districts: [
      {
        id: 109,
        name: {
          uz: "Bulung‘ur tumani",
          en: "Bulungur district",
          ru: "Булунгурский район",
        },
      },
      {
        id: 110,
        name: {
          uz: "Jomboy tumani",
          en: "Jomboy district",
          ru: "Джамбайский район",
        },
      },
      {
        id: 111,
        name: {
          uz: "Ishtixon tumani",
          en: "Ishtikhon district",
          ru: "Иштихонский район",
        },
      },
      {
        id: 112,
        name: {
          uz: "Kattaqo‘rg‘on tumani",
          en: "Kattakurgan district",
          ru: "Каттакурганский район",
        },
      },
      {
        id: 113,
        name: {
          uz: "Kattaqo‘rg‘on shahri",
          en: "Kattakurgan city",
          ru: "Город Каттакурган",
        },
      },
      {
        id: 114,
        name: {
          uz: "Qo‘shrabot tumani",
          en: "Koshrabot district",
          ru: "Кошработский район",
        },
      },
      {
        id: 115,
        name: {
          uz: "Narpay tumani",
          en: "Narpay district",
          ru: "Нарпайский район",
        },
      },
      {
        id: 116,
        name: {
          uz: "Nurabod tumani",
          en: "Nurabad district",
          ru: "Нурабадский район",
        },
      },
      {
        id: 117,
        name: {
          uz: "Oqdaryo tumani",
          en: "Akdarya district",
          ru: "Акдарьинский район",
        },
      },
      {
        id: 118,
        name: {
          uz: "Payariq tumani",
          en: "Payariq district",
          ru: "Паярский район",
        },
      },
      {
        id: 119,
        name: {
          uz: "Pastarg‘om tumani",
          en: "Pastdargom district",
          ru: "Пастдаргомский район",
        },
      },
      {
        id: 120,
        name: {
          uz: "Paxtachi tumani",
          en: "Pakhtachi district",
          ru: "Пахтачинский район",
        },
      },
      {
        id: 121,
        name: {
          uz: "Samarqand tumani",
          en: "Samarkand district",
          ru: "Самаркандский район",
        },
      },
      {
        id: 122,
        name: {
          uz: "Samarqand shahri",
          en: "Samarkand city",
          ru: "Город Самарканд",
        },
      },
      {
        id: 123,
        name: {
          uz: "Toyloq tumani",
          en: "Toyloq district",
          ru: "Тайлакский район",
        },
      },
      {
        id: 124,
        name: {
          uz: "Urgut tumani",
          en: "Urgut district",
          ru: "Ургутский район",
        },
      },
    ],
  },
  {
    id: 9,
    name: {
      uz: "Surxandaryo viloyati",
      en: "Surkhandarya region",
      ru: "Сурхандарьинская область",
    },
    districts: [
      {
        id: 125,
        name: {
          uz: "Angor tumani",
          en: "Angor district",
          ru: "Ангорский район",
        },
      },
      {
        id: 126,
        name: {
          uz: "Boysun tumani",
          en: "Boysun district",
          ru: "Бойсунский район",
        },
      },
      {
        id: 127,
        name: {
          uz: "Denov tumani",
          en: "Denov district",
          ru: "Деновский район",
        },
      },
      {
        id: 128,
        name: {
          uz: "Jarqo‘rg‘on tumani",
          en: "Jarkurgan district",
          ru: "Джаркурганский район",
        },
      },
      {
        id: 129,
        name: {
          uz: "Qiziriq tumani",
          en: "Kiziriq district",
          ru: "Кызырский район",
        },
      },
      {
        id: 130,
        name: {
          uz: "Qo‘mqo‘rg‘on tumani",
          en: "Komkurgan district",
          ru: "Комкурганский район",
        },
      },
      {
        id: 131,
        name: {
          uz: "Muzrabot tumani",
          en: "Muzrabot district",
          ru: "Музработский район",
        },
      },
      {
        id: 132,
        name: {
          uz: "Oltinsoy tumani",
          en: "Oltinsoy district",
          ru: "Олтинсойский район",
        },
      },
      {
        id: 133,
        name: {
          uz: "Sariosiy tumani",
          en: "Sariosiyo district",
          ru: "Сариасийский район",
        },
      },
      {
        id: 134,
        name: {
          uz: "Termiz tumani",
          en: "Termiz district",
          ru: "Термезский район",
        },
      },
      {
        id: 135,
        name: { uz: "Termiz shahri", en: "Termiz city", ru: "Город Термез" },
      },
      {
        id: 136,
        name: { uz: "Uzun tumani", en: "Uzun district", ru: "Узунский район" },
      },
      {
        id: 137,
        name: {
          uz: "Sherobod tumani",
          en: "Sherobod district",
          ru: "Шерободский район",
        },
      },
      {
        id: 138,
        name: {
          uz: "Sho‘rchi tumani",
          en: "Shurchi district",
          ru: "Шурчинский район",
        },
      },
      {
        id: 211,
        name: {
          uz: "Bandixon tumani",
          en: "Bandixon district",
          ru: "Бандихонский район",
        },
      },
    ],
  },
  {
    id: 10,
    name: {
      uz: "Sirdaryo viloyati",
      en: "Sirdarya region",
      ru: "Сырдарьинская область",
    },
    districts: [
      {
        id: 139,
        name: {
          uz: "Boyovut tumani",
          en: "Boyovut district",
          ru: "Боевутский район",
        },
      },
      {
        id: 140,
        name: {
          uz: "Guliston tumani",
          en: "Gulistan district",
          ru: "Гулистанский район",
        },
      },
      {
        id: 141,
        name: {
          uz: "Guliston shahri",
          en: "Gulistan city",
          ru: "Город Гулистан",
        },
      },
      {
        id: 142,
        name: {
          uz: "Mirzaobod tumani",
          en: "Mirzaabad district",
          ru: "Мирзаабадский район",
        },
      },
      {
        id: 143,
        name: {
          uz: "Oqoltin tumani",
          en: "Oqoltin district",
          ru: "Акалтынский район",
        },
      },
      {
        id: 144,
        name: {
          uz: "Sayxunobod tumani",
          en: "Saykhunabad district",
          ru: "Сайхунободский район",
        },
      },
      {
        id: 145,
        name: {
          uz: "Sardoba tumani",
          en: "Sardoba district",
          ru: "Сардобинский район",
        },
      },
      {
        id: 146,
        name: {
          uz: "Sirdaryo tumani",
          en: "Sirdarya district",
          ru: "Сырдарьинский район",
        },
      },
      {
        id: 147,
        name: {
          uz: "Xavos tumani",
          en: "Khavuz district",
          ru: "Хавосский район",
        },
      },
      {
        id: 148,
        name: { uz: "Shirin shahri", en: "Shirin city", ru: "Город Ширин" },
      },
      {
        id: 149,
        name: { uz: "Yangier shahri", en: "Yangier city", ru: "Город Янгиер" },
      },
    ],
  },
  {
    id: 11,
    name: {
      uz: "Toshkent viloyati",
      en: "Tashkent region",
      ru: "Ташкентская область",
    },
    districts: [
      {
        id: 150,
        name: { uz: "Angiren shahri", en: "Angren city", ru: "Город Ангрен" },
      },
      {
        id: 151,
        name: {
          uz: "Bekabod tumani",
          en: "Bekabad district",
          ru: "Бекабадский район",
        },
      },
      {
        id: 152,
        name: { uz: "Bekabod shahri", en: "Bekabad city", ru: "Город Бекабад" },
      },
      {
        id: 153,
        name: {
          uz: "Bo‘ka tumani",
          en: "Boka district",
          ru: "Бокинский район",
        },
      },
      {
        id: 154,
        name: {
          uz: "Bo‘stonliq tumani",
          en: "Bostanliq district",
          ru: "Бостанлыкский район",
        },
      },
      {
        id: 155,
        name: {
          uz: "Zangiota tumani",
          en: "Zangiota district",
          ru: "Зангиотинский район",
        },
      },
      {
        id: 156,
        name: {
          uz: "Qibray tumani",
          en: "Qibray district",
          ru: "Кибрайский район",
        },
      },
      {
        id: 157,
        name: {
          uz: "Quyichirchiq tumani",
          en: "Quyichirchiq district",
          ru: "Куйичирчикский район",
        },
      },
      {
        id: 158,
        name: {
          uz: "Oqqo‘rg‘on tumani",
          en: "Oqqurgan district",
          ru: "Оккурганский район",
        },
      },
      {
        id: 159,
        name: { uz: "Olmaliq shahri", en: "Olmaliq city", ru: "Город Алмалык" },
      },
      {
        id: 160,
        name: {
          uz: "Ohangaron tumani",
          en: "Ohangaron district",
          ru: "Охангаронский район",
        },
      },
      {
        id: 161,
        name: {
          uz: "Parkent tumani",
          en: "Parkent district",
          ru: "Паркентский район",
        },
      },
      {
        id: 162,
        name: {
          uz: "Piskent tumani",
          en: "Piskent district",
          ru: "Пискентский район",
        },
      },
      {
        id: 163,
        name: {
          uz: "O‘rtachirchiq tumani",
          en: "O‘rtachirchiq district",
          ru: "Уртачирчикский район",
        },
      },
      {
        id: 164,
        name: {
          uz: "Chinoz tumani",
          en: "Chinoz district",
          ru: "Чинозский район",
        },
      },
      {
        id: 165,
        name: {
          uz: "Chirchiq shahri",
          en: "Chirchiq city",
          ru: "Город Чирчик",
        },
      },
      {
        id: 166,
        name: {
          uz: "Yuqorichirchiq tumani",
          en: "Yuqorichirchiq district",
          ru: "Юкарычирчикский район",
        },
      },
      {
        id: 167,
        name: {
          uz: "Yangiyo‘l tumani",
          en: "Yangiyol district",
          ru: "Янгиёльский район",
        },
      },
      {
        id: 212,
        name: {
          uz: "Ohangaron shahri",
          en: "Ohangaron city",
          ru: "Город Охангарон",
        },
      },
      {
        id: 213,
        name: {
          uz: "Yangiyo‘l shahri",
          en: "Yangiyol city",
          ru: "Город Янгиёль",
        },
      },
      {
        id: 215,
        name: {
          uz: "Toshkent tumani",
          en: "Tashkent district",
          ru: "Ташкентский район",
        },
      },
    ],
  },
  {
    id: 12,
    name: {
      uz: "Farg‘ona viloyati",
      en: "Fergana region",
      ru: "Ферганская область",
    },
    districts: [
      {
        id: 168,
        name: {
          uz: "Beshariq tumani",
          en: "Besharik district",
          ru: "Бешарыкский район",
        },
      },
      {
        id: 169,
        name: {
          uz: "Bog‘dod tumani",
          en: "Bogdod district",
          ru: "Богдодский район",
        },
      },
      {
        id: 170,
        name: {
          uz: "Buvayda tumani",
          en: "Buvayda district",
          ru: "Бувайдинский район",
        },
      },
      {
        id: 171,
        name: {
          uz: "Dang‘ara tumani",
          en: "Dangara district",
          ru: "Дангаринский район",
        },
      },
      {
        id: 172,
        name: {
          uz: "Yozyovon tumani",
          en: "Yozyovon district",
          ru: "Ёзёвонский район",
        },
      },
      {
        id: 173,
        name: { uz: "Quva tumani", en: "Quva district", ru: "Куваский район" },
      },
      {
        id: 174,
        name: { uz: "Quvasoy shahri", en: "Quvasoy city", ru: "Город Кувасой" },
      },
      {
        id: 175,
        name: { uz: "Qo‘qon shahri", en: "Kokand city", ru: "Город Коканд" },
      },
      {
        id: 176,
        name: {
          uz: "Qo‘shtepa tumani",
          en: "Koshtapa district",
          ru: "Коштепинский район",
        },
      },
      {
        id: 177,
        name: {
          uz: "Marg‘ilon shahri",
          en: "Margilan city",
          ru: "Город Маргилан",
        },
      },
      {
        id: 178,
        name: {
          uz: "Oltiariq tumani",
          en: "Oltiariq district",
          ru: "Олтиарикский район",
        },
      },
      {
        id: 179,
        name: {
          uz: "Rishton tumani",
          en: "Rishton district",
          ru: "Риштанский район",
        },
      },
      {
        id: 180,
        name: { uz: "So‘x tumani", en: "Sokh district", ru: "Сохский район" },
      },
      {
        id: 181,
        name: {
          uz: "Toshloq tumani",
          en: "Tashloq district",
          ru: "Ташлокский район",
        },
      },
      {
        id: 182,
        name: {
          uz: "Uchko‘prik tumani",
          en: "Uchkoprik district",
          ru: "Учкоприкский район",
        },
      },
      {
        id: 183,
        name: {
          uz: "O‘zbekiston tumani",
          en: "Uzbekistan district",
          ru: "Узбекистанский район",
        },
      },
      {
        id: 184,
        name: {
          uz: "Farg‘ona tumani",
          en: "Fergana district",
          ru: "Ферганский район",
        },
      },
      {
        id: 185,
        name: {
          uz: "Farg‘ona shahri",
          en: "Fergana city",
          ru: "Город Фергана",
        },
      },
      {
        id: 186,
        name: {
          uz: "Furqat tumani",
          en: "Furqat district",
          ru: "Фуркатский район",
        },
      },
    ],
  },
  {
    id: 13,
    name: {
      uz: "Xorazm viloyati",
      en: "Khorezm region",
      ru: "Хорезмская область",
    },
    districts: [
      {
        id: 187,
        name: {
          uz: "Bog‘ot tumani",
          en: "Bogot district",
          ru: "Боготский район",
        },
      },
      {
        id: 188,
        name: {
          uz: "Gurlan tumani",
          en: "Gurlan district",
          ru: "Гурланский район",
        },
      },
      {
        id: 189,
        name: {
          uz: "Qo‘shko‘pir tumani",
          en: "Koshipir district",
          ru: "Кошкопирский район",
        },
      },
      {
        id: 190,
        name: {
          uz: "Urganch tumani",
          en: "Urgench district",
          ru: "Ургенчский район",
        },
      },
      {
        id: 191,
        name: { uz: "Urganch shahri", en: "Urgench city", ru: "Город Ургенч" },
      },
      {
        id: 192,
        name: {
          uz: "Xiva tumani",
          en: "Khiva district",
          ru: "Хивинский район",
        },
      },
      {
        id: 193,
        name: {
          uz: "Xazarasp tumani",
          en: "Khazarasp district",
          ru: "Хазараспский район",
        },
      },
      {
        id: 194,
        name: {
          uz: "Xonqa tumani",
          en: "Khonka district",
          ru: "Хонкаский район",
        },
      },
      {
        id: 195,
        name: {
          uz: "Shavot tumani",
          en: "Shavat district",
          ru: "Шаватский район",
        },
      },
      {
        id: 196,
        name: {
          uz: "Yangiariq tumani",
          en: "Yangiarik district",
          ru: "Янгиарикский район",
        },
      },
      {
        id: 197,
        name: {
          uz: "Yangibozor tumani",
          en: "Yangibozor district",
          ru: "Янгибазарский район",
        },
      },
    ],
  },
  {
    id: 14,
    name: {
      uz: "Toshkent shahri",
      en: "Tashkent city",
      ru: "Город Ташкент",
    },
    districts: [
      {
        id: 198,
        name: {
          uz: "Bektimer tumani",
          en: "Bektimer district",
          ru: "Бектимерский район",
        },
      },
      {
        id: 199,
        name: {
          uz: "M.Ulug‘bek tumani",
          en: "Mirzo Ulugbek district",
          ru: "Мирзо Улугбекский район",
        },
      },
      {
        id: 200,
        name: {
          uz: "Mirobod tumani",
          en: "Mirobod district",
          ru: "Мирободский район",
        },
      },
      {
        id: 201,
        name: {
          uz: "Olmazor tumani",
          en: "Olmazor district",
          ru: "Олмазорский район",
        },
      },
      {
        id: 202,
        name: {
          uz: "Sergeli tumani",
          en: "Sergeli district",
          ru: "Сергельский район",
        },
      },
      {
        id: 203,
        name: {
          uz: "Uchtepa tumani",
          en: "Uchtepa district",
          ru: "Учтепинский район",
        },
      },
      {
        id: 204,
        name: {
          uz: "Yashnobod tumani",
          en: "Yashnobod district",
          ru: "Яшнабадский район",
        },
      },
      {
        id: 205,
        name: {
          uz: "Chilonzor tumani",
          en: "Chilonzor district",
          ru: "Чиланзарский район",
        },
      },
      {
        id: 206,
        name: {
          uz: "Shayxontohur tumani",
          en: "Shaykhontokhur district",
          ru: "Шайхантахурский район",
        },
      },
      {
        id: 207,
        name: {
          uz: "Yunusobod tumani",
          en: "Yunusabad district",
          ru: "Юнусабадский район",
        },
      },
      {
        id: 208,
        name: {
          uz: "Yakkasaroy tumani",
          en: "Yakkasaray district",
          ru: "Яккасарайский район",
        },
      },
      {
        id: 219,
        name: {
          uz: "Yangi Hayot tumani",
          en: "Yangi Hayot district",
          ru: "Янгихаётский район",
        },
      },
      {
        id: 220,
        name: {
          uz: "Nurafshon tumani",
          en: "Nurafshon district",
          ru: "Нурафшонский район",
        },
      },
      
    ],
  },
]

export function regionsFor(lang: Lang = "uz") {
  return REGIONS.map((r) => ({ id: r.id, name: r.name[lang], districts: r.districts?.map((d) => ({ id: d.id, name: d.name[lang] })) }))
}

export function findRegionById(id: number) {
  return REGIONS.find((r) => r.id === id) ?? null
}

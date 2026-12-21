import { forRecording } from './recording'

export const linesClock = [
  {
    id: 'clock-min-0',
    speaker: 'guide',
    ru: '0 мин.',
    de: '0 Min.',
    en: '0 min',
    ...(forRecording && {
      spoken: { ru: 'Ноль минут.', de: 'Null Minuten.', en: 'Zero minutes.' },
    }),
  },
  {
    id: 'clock-min-1',
    speaker: 'guide',
    ru: '1 мин.',
    de: '1 Min.',
    en: '1 min',
    ...(forRecording && {
      spoken: { ru: 'Одна минута.', de: 'Eine Minute.', en: 'One minute.' },
    }),
  },
  {
    id: 'clock-min-2',
    speaker: 'guide',
    ru: '2 мин.',
    de: '2 Min.',
    en: '2 min',
    ...(forRecording && {
      spoken: { ru: 'Две минуты.', de: 'Zwei Minuten.', en: 'Two minutes.' },
    }),
  },
  {
    id: 'clock-min-3',
    speaker: 'guide',
    ru: '3 мин.',
    de: '3 Min.',
    en: '3 min',
    ...(forRecording && {
      spoken: { ru: 'Три минуты.', de: 'Drei Minuten.', en: 'Three minutes.' },
    }),
  },
  {
    id: 'clock-min-4',
    speaker: 'guide',
    ru: '4 мин.',
    de: '4 Min.',
    en: '4 min',
    ...(forRecording && {
      spoken: { ru: 'Четыре минуты.', de: 'Vier Minuten.', en: 'Four minutes.' },
    }),
  },
  {
    id: 'clock-min-5',
    speaker: 'guide',
    ru: '5 мин.',
    de: '5 Min.',
    en: '5 min',
    ...(forRecording && {
      spoken: { ru: 'Пять минут.', de: 'Fünf Minuten.', en: 'Five minutes.' },
    }),
  },
  {
    id: 'clock-min-6',
    speaker: 'guide',
    ru: '6 мин.',
    de: '6 Min.',
    en: '6 min',
    ...(forRecording && {
      spoken: { ru: 'Шесть минут.', de: 'Sechs Minuten.', en: 'Six minutes.' },
    }),
  },
  {
    id: 'clock-min-7',
    speaker: 'guide',
    ru: '7 мин.',
    de: '7 Min.',
    en: '7 min',
    ...(forRecording && {
      spoken: { ru: 'Семь минут.', de: 'Sieben Minuten.', en: 'Seven minutes.' },
    }),
  },
  {
    id: 'clock-min-8',
    speaker: 'guide',
    ru: '8 мин.',
    de: '8 Min.',
    en: '8 min',
    ...(forRecording && {
      spoken: { ru: 'Восемь минут.', de: 'Acht Minuten.', en: 'Eight minutes.' },
    }),
  },
  {
    id: 'clock-min-9',
    speaker: 'guide',
    ru: '9 мин.',
    de: '9 Min.',
    en: '9 min',
    ...(forRecording && {
      spoken: { ru: 'Девять минут.', de: 'Neun Minuten.', en: 'Nine minutes.' },
    }),
  },
  {
    id: 'clock-sec-0',
    speaker: 'guide',
    ru: '0 сек.',
    de: '0 Sek.',
    en: '0 sec',
    ...(forRecording && {
      spoken: { ru: 'Ноль секунд.', de: 'Null Sekunden.', en: 'Zero seconds.' },
    }),
  },
  {
    id: 'clock-sec-1',
    speaker: 'guide',
    ru: '1 сек.',
    de: '1 Sek.',
    en: '1 sec',
    ...(forRecording && {
      spoken: { ru: 'Одна секунда.', de: 'Eine Sekunde.', en: 'One second.' },
    }),
  },
  {
    id: 'clock-sec-2',
    speaker: 'guide',
    ru: '2 сек.',
    de: '2 Sek.',
    en: '2 sec',
    ...(forRecording && {
      spoken: { ru: 'Две секунды.', de: 'Zwei Sekunden.', en: 'Two seconds.' },
    }),
  },
  {
    id: 'clock-sec-3',
    speaker: 'guide',
    ru: '3 сек.',
    de: '3 Sek.',
    en: '3 sec',
    ...(forRecording && {
      spoken: { ru: 'Три секунды.', de: 'Drei Sekunden.', en: 'Three seconds.' },
    }),
  },
  {
    id: 'clock-sec-4',
    speaker: 'guide',
    ru: '4 сек.',
    de: '4 Sek.',
    en: '4 sec',
    ...(forRecording && {
      spoken: { ru: 'Четыре секунды.', de: 'Vier Sekunden.', en: 'Four seconds.' },
    }),
  },
  {
    id: 'clock-sec-5',
    speaker: 'guide',
    ru: '5 сек.',
    de: '5 Sek.',
    en: '5 sec',
    ...(forRecording && {
      spoken: { ru: 'Пять секунд.', de: 'Fünf Sekunden.', en: 'Five seconds.' },
    }),
  },
  {
    id: 'clock-sec-6',
    speaker: 'guide',
    ru: '6 сек.',
    de: '6 Sek.',
    en: '6 sec',
    ...(forRecording && {
      spoken: { ru: 'Шесть секунд.', de: 'Sechs Sekunden.', en: 'Six seconds.' },
    }),
  },
  {
    id: 'clock-sec-7',
    speaker: 'guide',
    ru: '7 сек.',
    de: '7 Sek.',
    en: '7 sec',
    ...(forRecording && {
      spoken: { ru: 'Семь секунд.', de: 'Sieben Sekunden.', en: 'Seven seconds.' },
    }),
  },
  {
    id: 'clock-sec-8',
    speaker: 'guide',
    ru: '8 сек.',
    de: '8 Sek.',
    en: '8 sec',
    ...(forRecording && {
      spoken: { ru: 'Восемь секунд.', de: 'Acht Sekunden.', en: 'Eight seconds.' },
    }),
  },
  {
    id: 'clock-sec-9',
    speaker: 'guide',
    ru: '9 сек.',
    de: '9 Sek.',
    en: '9 sec',
    ...(forRecording && {
      spoken: { ru: 'Девять секунд.', de: 'Neun Sekunden.', en: 'Nine seconds.' },
    }),
  },
  {
    id: 'clock-sec-10',
    speaker: 'guide',
    ru: '10 сек.',
    de: '10 Sek.',
    en: '10 sec',
    ...(forRecording && {
      spoken: { ru: 'Десять секунд.', de: 'Zehn Sekunden.', en: 'Ten seconds.' },
    }),
  },
  {
    id: 'clock-sec-11',
    speaker: 'guide',
    ru: '11 сек.',
    de: '11 Sek.',
    en: '11 sec',
    ...(forRecording && {
      spoken: { ru: 'Одиннадцать секунд.', de: 'Elf Sekunden.', en: 'Eleven seconds.' },
    }),
  },
  {
    id: 'clock-sec-12',
    speaker: 'guide',
    ru: '12 сек.',
    de: '12 Sek.',
    en: '12 sec',
    ...(forRecording && {
      spoken: { ru: 'Двенадцать секунд.', de: 'Zwölf Sekunden.', en: 'Twelve seconds.' },
    }),
  },
  {
    id: 'clock-sec-13',
    speaker: 'guide',
    ru: '13 сек.',
    de: '13 Sek.',
    en: '13 sec',
    ...(forRecording && {
      spoken: { ru: 'Тринадцать секунд.', de: 'Dreizehn Sekunden.', en: 'Thirteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-14',
    speaker: 'guide',
    ru: '14 сек.',
    de: '14 Sek.',
    en: '14 sec',
    ...(forRecording && {
      spoken: { ru: 'Четырнадцать секунд.', de: 'Vierzehn Sekunden.', en: 'Fourteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-15',
    speaker: 'guide',
    ru: '15 сек.',
    de: '15 Sek.',
    en: '15 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятнадцать секунд.', de: 'Fünfzehn Sekunden.', en: 'Fifteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-16',
    speaker: 'guide',
    ru: '16 сек.',
    de: '16 Sek.',
    en: '16 sec',
    ...(forRecording && {
      spoken: { ru: 'Шестнадцать секунд.', de: 'Sechzehn Sekunden.', en: 'Sixteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-17',
    speaker: 'guide',
    ru: '17 сек.',
    de: '17 Sek.',
    en: '17 sec',
    ...(forRecording && {
      spoken: { ru: 'Семнадцать секунд.', de: 'Siebzehn Sekunden.', en: 'Seventeen seconds.' },
    }),
  },
  {
    id: 'clock-sec-18',
    speaker: 'guide',
    ru: '18 сек.',
    de: '18 Sek.',
    en: '18 sec',
    ...(forRecording && {
      spoken: { ru: 'Восемнадцать секунд.', de: 'Achtzehn Sekunden.', en: 'Eighteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-19',
    speaker: 'guide',
    ru: '19 сек.',
    de: '19 Sek.',
    en: '19 sec',
    ...(forRecording && {
      spoken: { ru: 'Девятнадцать секунд.', de: 'Neunzehn Sekunden.', en: 'Nineteen seconds.' },
    }),
  },
  {
    id: 'clock-sec-20',
    speaker: 'guide',
    ru: '20 сек.',
    de: '20 Sek.',
    en: '20 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать секунд.', de: 'Zwanzig Sekunden.', en: 'Twenty seconds.' },
    }),
  },
  {
    id: 'clock-sec-21',
    speaker: 'guide',
    ru: '21 сек.',
    de: '21 Sek.',
    en: '21 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать одна секунда.', de: 'Einundzwanzig Sekunden.', en: 'Twenty-one seconds.' },
    }),
  },
  {
    id: 'clock-sec-22',
    speaker: 'guide',
    ru: '22 сек.',
    de: '22 Sek.',
    en: '22 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать две секунды.', de: 'Zweiundzwanzig Sekunden.', en: 'Twenty-two seconds.' },
    }),
  },
  {
    id: 'clock-sec-23',
    speaker: 'guide',
    ru: '23 сек.',
    de: '23 Sek.',
    en: '23 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать три секунды.', de: 'Dreiundzwanzig Sekunden.', en: 'Twenty-three seconds.' },
    }),
  },
  {
    id: 'clock-sec-24',
    speaker: 'guide',
    ru: '24 сек.',
    de: '24 Sek.',
    en: '24 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать четыре секунды.', de: 'Vierundzwanzig Sekunden.', en: 'Twenty-four seconds.' },
    }),
  },
  {
    id: 'clock-sec-25',
    speaker: 'guide',
    ru: '25 сек.',
    de: '25 Sek.',
    en: '25 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать пять секунд.', de: 'Fünfundzwanzig Sekunden.', en: 'Twenty-five seconds.' },
    }),
  },
  {
    id: 'clock-sec-26',
    speaker: 'guide',
    ru: '26 сек.',
    de: '26 Sek.',
    en: '26 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать шесть секунд.', de: 'Sechsundzwanzig Sekunden.', en: 'Twenty-six seconds.' },
    }),
  },
  {
    id: 'clock-sec-27',
    speaker: 'guide',
    ru: '27 сек.',
    de: '27 Sek.',
    en: '27 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать семь секунд.', de: 'Siebenundzwanzig Sekunden.', en: 'Twenty-seven seconds.' },
    }),
  },
  {
    id: 'clock-sec-28',
    speaker: 'guide',
    ru: '28 сек.',
    de: '28 Sek.',
    en: '28 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать восемь секунд.', de: 'Achtundzwanzig Sekunden.', en: 'Twenty-eight seconds.' },
    }),
  },
  {
    id: 'clock-sec-29',
    speaker: 'guide',
    ru: '29 сек.',
    de: '29 Sek.',
    en: '29 sec',
    ...(forRecording && {
      spoken: { ru: 'Двадцать девять секунд.', de: 'Neunundzwanzig Sekunden.', en: 'Twenty-nine seconds.' },
    }),
  },
  {
    id: 'clock-sec-30',
    speaker: 'guide',
    ru: '30 сек.',
    de: '30 Sek.',
    en: '30 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать секунд.', de: 'Dreißig Sekunden.', en: 'Thirty seconds.' },
    }),
  },
  {
    id: 'clock-sec-31',
    speaker: 'guide',
    ru: '31 сек.',
    de: '31 Sek.',
    en: '31 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать одна секунда.', de: 'Einunddreißig Sekunden.', en: 'Thirty-one seconds.' },
    }),
  },
  {
    id: 'clock-sec-32',
    speaker: 'guide',
    ru: '32 сек.',
    de: '32 Sek.',
    en: '32 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать две секунды.', de: 'Zweiunddreißig Sekunden.', en: 'Thirty-two seconds.' },
    }),
  },
  {
    id: 'clock-sec-33',
    speaker: 'guide',
    ru: '33 сек.',
    de: '33 Sek.',
    en: '33 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать три секунды.', de: 'Dreiunddreißig Sekunden.', en: 'Thirty-three seconds.' },
    }),
  },
  {
    id: 'clock-sec-34',
    speaker: 'guide',
    ru: '34 сек.',
    de: '34 Sek.',
    en: '34 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать четыре секунды.', de: 'Vierunddreißig Sekunden.', en: 'Thirty-four seconds.' },
    }),
  },
  {
    id: 'clock-sec-35',
    speaker: 'guide',
    ru: '35 сек.',
    de: '35 Sek.',
    en: '35 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать пять секунд.', de: 'Fünfunddreißig Sekunden.', en: 'Thirty-five seconds.' },
    }),
  },
  {
    id: 'clock-sec-36',
    speaker: 'guide',
    ru: '36 сек.',
    de: '36 Sek.',
    en: '36 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать шесть секунд.', de: 'Sechsunddreißig Sekunden.', en: 'Thirty-six seconds.' },
    }),
  },
  {
    id: 'clock-sec-37',
    speaker: 'guide',
    ru: '37 сек.',
    de: '37 Sek.',
    en: '37 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать семь секунд.', de: 'Siebenunddreißig Sekunden.', en: 'Thirty-seven seconds.' },
    }),
  },
  {
    id: 'clock-sec-38',
    speaker: 'guide',
    ru: '38 сек.',
    de: '38 Sek.',
    en: '38 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать восемь секунд.', de: 'Achtunddreißig Sekunden.', en: 'Thirty-eight seconds.' },
    }),
  },
  {
    id: 'clock-sec-39',
    speaker: 'guide',
    ru: '39 сек.',
    de: '39 Sek.',
    en: '39 sec',
    ...(forRecording && {
      spoken: { ru: 'Тридцать девять секунд.', de: 'Neununddreißig Sekunden.', en: 'Thirty-nine seconds.' },
    }),
  },
  {
    id: 'clock-sec-40',
    speaker: 'guide',
    ru: '40 сек.',
    de: '40 Sek.',
    en: '40 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок секунд.', de: 'Vierzig Sekunden.', en: 'Forty seconds.' },
    }),
  },
  {
    id: 'clock-sec-41',
    speaker: 'guide',
    ru: '41 сек.',
    de: '41 Sek.',
    en: '41 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок одна секунда.', de: 'Einundvierzig Sekunden.', en: 'Forty-one seconds.' },
    }),
  },
  {
    id: 'clock-sec-42',
    speaker: 'guide',
    ru: '42 сек.',
    de: '42 Sek.',
    en: '42 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок две секунды.', de: 'Zweiundvierzig Sekunden.', en: 'Forty-two seconds.' },
    }),
  },
  {
    id: 'clock-sec-43',
    speaker: 'guide',
    ru: '43 сек.',
    de: '43 Sek.',
    en: '43 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок три секунды.', de: 'Dreiundvierzig Sekunden.', en: 'Forty-three seconds.' },
    }),
  },
  {
    id: 'clock-sec-44',
    speaker: 'guide',
    ru: '44 сек.',
    de: '44 Sek.',
    en: '44 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок четыре секунды.', de: 'Vierundvierzig Sekunden.', en: 'Forty-four seconds.' },
    }),
  },
  {
    id: 'clock-sec-45',
    speaker: 'guide',
    ru: '45 сек.',
    de: '45 Sek.',
    en: '45 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок пять секунд.', de: 'Fünfundvierzig Sekunden.', en: 'Forty-five seconds.' },
    }),
  },
  {
    id: 'clock-sec-46',
    speaker: 'guide',
    ru: '46 сек.',
    de: '46 Sek.',
    en: '46 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок шесть секунд.', de: 'Sechsundvierzig Sekunden.', en: 'Forty-six seconds.' },
    }),
  },
  {
    id: 'clock-sec-47',
    speaker: 'guide',
    ru: '47 сек.',
    de: '47 Sek.',
    en: '47 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок семь секунд.', de: 'Siebenundvierzig Sekunden.', en: 'Forty-seven seconds.' },
    }),
  },
  {
    id: 'clock-sec-48',
    speaker: 'guide',
    ru: '48 сек.',
    de: '48 Sek.',
    en: '48 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок восемь секунд.', de: 'Achtundvierzig Sekunden.', en: 'Forty-eight seconds.' },
    }),
  },
  {
    id: 'clock-sec-49',
    speaker: 'guide',
    ru: '49 сек.',
    de: '49 Sek.',
    en: '49 sec',
    ...(forRecording && {
      spoken: { ru: 'Сорок девять секунд.', de: 'Neunundvierzig Sekunden.', en: 'Forty-nine seconds.' },
    }),
  },
  {
    id: 'clock-sec-50',
    speaker: 'guide',
    ru: '50 сек.',
    de: '50 Sek.',
    en: '50 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят секунд.', de: 'Fünfzig Sekunden.', en: 'Fifty seconds.' },
    }),
  },
  {
    id: 'clock-sec-51',
    speaker: 'guide',
    ru: '51 сек.',
    de: '51 Sek.',
    en: '51 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят одна секунда.', de: 'Einundfünfzig Sekunden.', en: 'Fifty-one seconds.' },
    }),
  },
  {
    id: 'clock-sec-52',
    speaker: 'guide',
    ru: '52 сек.',
    de: '52 Sek.',
    en: '52 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят две секунды.', de: 'Zweiundfünfzig Sekunden.', en: 'Fifty-two seconds.' },
    }),
  },
  {
    id: 'clock-sec-53',
    speaker: 'guide',
    ru: '53 сек.',
    de: '53 Sek.',
    en: '53 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят три секунды.', de: 'Dreiundfünfzig Sekunden.', en: 'Fifty-three seconds.' },
    }),
  },
  {
    id: 'clock-sec-54',
    speaker: 'guide',
    ru: '54 сек.',
    de: '54 Sek.',
    en: '54 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят четыре секунды.', de: 'Vierundfünfzig Sekunden.', en: 'Fifty-four seconds.' },
    }),
  },
  {
    id: 'clock-sec-55',
    speaker: 'guide',
    ru: '55 сек.',
    de: '55 Sek.',
    en: '55 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят пять секунд.', de: 'Fünfundfünfzig Sekunden.', en: 'Fifty-five seconds.' },
    }),
  },
  {
    id: 'clock-sec-56',
    speaker: 'guide',
    ru: '56 сек.',
    de: '56 Sek.',
    en: '56 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят шесть секунд.', de: 'Sechsundfünfzig Sekunden.', en: 'Fifty-six seconds.' },
    }),
  },
  {
    id: 'clock-sec-57',
    speaker: 'guide',
    ru: '57 сек.',
    de: '57 Sek.',
    en: '57 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят семь секунд.', de: 'Siebenundfünfzig Sekunden.', en: 'Fifty-seven seconds.' },
    }),
  },
  {
    id: 'clock-sec-58',
    speaker: 'guide',
    ru: '58 сек.',
    de: '58 Sek.',
    en: '58 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят восемь секунд.', de: 'Achtundfünfzig Sekunden.', en: 'Fifty-eight seconds.' },
    }),
  },
  {
    id: 'clock-sec-59',
    speaker: 'guide',
    ru: '59 сек.',
    de: '59 Sek.',
    en: '59 sec',
    ...(forRecording && {
      spoken: { ru: 'Пятьдесят девять секунд.', de: 'Neunundfünfzig Sekunden.', en: 'Fifty-nine seconds.' },
    }),
  },
] as const

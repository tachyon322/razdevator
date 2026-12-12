export interface Pack {
  id: string;
  name: string;
  /** Цена пака в рублях. */
  price: number;
  /** Сколько фото входит в пак. */
  images: number;
  /** Сколько видео входит в пак. */
  videos: number;
  note: string;
  tagline: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}

/** Цена одной генерации в рублях. */
export const PRICES = {
  image: 100,
  video: 250,
} as const;

/** Паки со скидкой относительно поштучной цены. */
export const PACKS: Pack[] = [
  {
    id: "mini",
    name: "Пакет 1000",
    price: 1000,
    images: 10,
    videos: 1,
    note: "разовая покупка",
    tagline: "Быстро попробовать сервис без больших вложений.",
    features: [
      "10 фото",
      "1 видео",
      "Выгода 250 ₽",
      "Экспорт без водяных знаков",
    ],
    cta: "Купить за 1000 ₽",
  },
  {
    id: "start",
    name: "Пакет 2000",
    price: 2000,
    images: 20,
    videos: 2,
    note: "разовая покупка",
    tagline: "Небольшой запас кадров для первых экспериментов.",
    features: [
      "20 фото",
      "2 видео",
      "Выгода 500 ₽",
      "Экспорт без водяных знаков",
    ],
    cta: "Купить за 2000 ₽",
  },
  {
    id: "studio",
    name: "Пакет 5000",
    price: 5000,
    images: 55,
    videos: 5,
    note: "разовая покупка",
    tagline: "Для тех, кто генерирует регулярно и с запасом.",
    features: [
      "55 фото",
      "5 видео",
      "Выгода 1750 ₽",
      "Приоритетная очередь",
    ],
    highlighted: true,
    cta: "Купить за 5000 ₽",
  },
];

/**
 * Сколько рублей зачисляется на баланс за пакет: его содержимое по поштучной
 * цене. Разница с ценой пакета — и есть «выгода» на карточке.
 */
export function packCreditRub(pack: Pack): number {
  return pack.images * PRICES.image + pack.videos * PRICES.video;
}

export function findPack(id: unknown): Pack | null {
  return PACKS.find((pack) => pack.id === id) ?? null;
}

/** Пресеты быстрого пополнения баланса (в рублях). */
export const TOPUPS = [500, 1000, 2000, 5000] as const;

/** Минимальная сумма ручного пополнения баланса (в рублях). */
export const MIN_TOPUP = 300;

/** Максимальная сумма одного пополнения (в рублях). */
export const MAX_TOPUP = 100_000;

export interface TopUpRange {
  min: number;
  max: number;
}

/** Обычные пределы своей суммы пополнения. */
export const TOPUP_RANGE: TopUpRange = { min: MIN_TOPUP, max: MAX_TOPUP };

/**
 * Своя сумма в режиме «только пакеты» (настройка админки): рядом с пакетами
 * можно пополнить и на свою сумму, но в узком диапазоне.
 */
export const PACK_MODE_TOPUP_RANGE: TopUpRange = { min: 2000, max: 10_000 };

/** Проверка суммы пополнения: целые рубли в пределах диапазона (по умолчанию — обычного). */
export function isValidTopUp(
  amount: number,
  range: TopUpRange = TOPUP_RANGE,
): boolean {
  return Number.isInteger(amount) && amount >= range.min && amount <= range.max;
}

export function formatPrice(price: number): string {
  return `${price.toLocaleString("ru-RU")} ₽`;
}

/** Стоимость запроса в рублях: фото — за каждый кадр, видео — фиксированно. */
export function generationCostRub(
  kind: "image" | "video",
  count = 1,
): number {
  if (kind === "video") return PRICES.video;
  return PRICES.image * Math.max(1, Math.round(count));
}

/**
 * Хватает ли баланса на запрос. Решение принимается в /api/generate и
 * передаётся в фоновую обработку.
 */
export function canAfford(balance: number, costRub: number): boolean {
  return balance >= costRub;
}

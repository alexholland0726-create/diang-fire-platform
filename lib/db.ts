import fs from "node:fs";
import path from "node:path";
import { productSeeds } from "@/lib/product-seeds";
import { PRODUCT_EN_OVERLAY } from "@/lib/product-en-overlay";

const dataDir = process.env.DIANG_DATA_DIR || path.join(process.cwd(), "data");
const storePath = path.join(dataDir, "diang-data.json");

export type ProductCategoryRecord = {
  id: number;
  slug: string;
  nameZh: string;
  nameEn: string;
};

export type ProductCategoryInput = {
  slug?: string;
  nameZh: string;
  nameEn: string;
};

export type ProductRecord = {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryNameZh: string;
  categoryNameEn: string;
  brand: string;
  sku: string;
  nameZh: string;
  nameEn: string;
  summaryZh: string;
  summaryEn: string;
  subcategoryZh: string;
  subcategoryEn: string;
  /** 二级子类受控词表 key（lib/taxonomy.ts）；服务器后台产品为空，靠 id 映射表补。 */
  subcategoryKey: string;
  specs: string;
  /** 英文参数表（2026-12-29 第一批补全起）；旧产品为空，详情页英文回落 specs。 */
  specsEn: string;
  referencePrice: string;
  sourceUrl: string;
  sourceDocument: string;
  /** 英文版参数来源（目录名英译）；缺失时英文页不显示来源行，不露中文。 */
  sourceDocumentEn?: string;
  imageSourceUrl: string;
  imageUrl: string;
  images: string[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: string;
  updatedAt: string;
};

export type ProductInput = {
  categoryId: number;
  brand: string;
  sku: string;
  nameZh: string;
  nameEn: string;
  summaryZh: string;
  summaryEn: string;
  subcategoryZh: string;
  subcategoryEn: string;
  subcategoryKey?: string;
  specs: string;
  specsEn?: string;
  referencePrice: string;
  sourceUrl: string;
  sourceDocument: string;
  sourceDocumentEn?: string;
  imageSourceUrl: string;
  imageUrl: string;
  images?: string[];
  status: ProductRecord["status"];
};

export type InquiryRecord = {
  id: number;
  company: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
  /** 采购数量（选填，自由文本如「10 套」）；旧数据无此字段，normalize 补空串。 */
  quantity: string;
  /** 期望交付时间（选填，自由文本）；旧数据无此字段，normalize 补空串。 */
  expectedDelivery: string;
  message: string;
  status: "NEW" | "CONTACTED" | "QUOTED" | "CLOSED";
  createdAt: string;
  updatedAt: string;
};

export type InquiryInput = {
  company: string;
  contactName: string;
  phone: string;
  email: string;
  category: string;
  quantity?: string;
  expectedDelivery?: string;
  message: string;
};

export type ProductStoredRecord = Omit<ProductRecord, "categorySlug" | "categoryNameZh" | "categoryNameEn">;

type Store = {
  nextProductId: number;
  nextInquiryId: number;
  categories: ProductCategoryRecord[];
  products: ProductStoredRecord[];
  inquiries: InquiryRecord[];
};

const categorySeeds: ProductCategoryRecord[] = [
  { id: 1, slug: "respiratory-protection", nameZh: "呼吸防护", nameEn: "Respiratory Protection" },
  { id: 2, slug: "eye-face-protection", nameZh: "眼面防护", nameEn: "Eye and Face Protection" },
  { id: 3, slug: "hearing-protection", nameZh: "听力防护", nameEn: "Hearing Protection" },
  { id: 4, slug: "hand-protection", nameZh: "手部防护", nameEn: "Hand Protection" },
  { id: 5, slug: "fall-protection", nameZh: "坠落防护", nameEn: "Fall Protection" },
  { id: 6, slug: "gas-detection", nameZh: "气体检测", nameEn: "Gas Detection" },
  { id: 7, slug: "fire-emergency-equipment", nameZh: "消防救援装备", nameEn: "Fire & Rescue Equipment" },
  { id: 8, slug: "industrial-safety", nameZh: "工业安全综合", nameEn: "Industrial Safety" }
];

function defaultStore(): Store {
  return {
    nextProductId: Math.max(0, ...productSeeds.map((product) => product.id)) + 1,
    nextInquiryId: 1,
    categories: categorySeeds,
    products: productSeeds,
    inquiries: []
  };
}

function ensureDataDir() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  } catch {
    // Read-only filesystem (e.g. Vercel serverless): the data directory
    // cannot be created, but the in-memory seed store still works.
  }
}

function normalizeStore(store: Partial<Store>): Store {
  const seededCategories = categorySeeds.map((seed) => {
    const existing = store.categories?.find((item) => item.slug === seed.slug);
    return existing ? { ...existing, ...seed } : seed;
  });
  const customCategories = (store.categories || []).filter(
    (category) => !categorySeeds.some((seed) => seed.slug === category.slug || seed.id === category.id)
  );
  const categories = [...seededCategories, ...customCategories];

  const storedProducts = store.products || [];
  const seededProducts = productSeeds.map((seed) => {
    const existing = storedProducts.find((product) => product.id === seed.id);
    if (!existing) return seed;
    const merged = { ...seed, ...existing };
    // Seed product images are maintained in code (official-site HD images
    // under public/product-images). The server data file may still carry
    // stale uploaded image paths for the same id, which used to shadow the
    // seed image (e.g. G1/M8 detail pages). When the seed defines an
    // image, it wins; other fields keep the stored-record precedence.
    // Custom (non-seed) products are unaffected.
    if (seed.imageUrl) {
      merged.imageUrl = seed.imageUrl;
      merged.images = seed.images;
      merged.imageSourceUrl = seed.imageSourceUrl;
    }
    return merged;
  });
  const customProducts = storedProducts.filter(
    (product) => !productSeeds.some((seed) => seed.id === product.id)
  );

  const products = [...seededProducts, ...customProducts].map((product) => {
    // 旧产品英文覆盖层（lib/product-en-overlay.ts）：种子旧 78 款补 specsEn，
    // 服务器后台 30 款补 nameEn/summaryEn/specsEn。仅当原字段为空或含中文时
    // 才用覆盖层，后台已填的合格英文不被覆盖。
    const overlay = PRODUCT_EN_OVERLAY[product.id];
    const pickEn = (current: string | undefined, fallback: string | undefined) =>
      current && !/[\u4e00-\u9fff]/.test(current) ? current : fallback || current || "";
    return {
      ...product,
      nameEn: pickEn(product.nameEn, overlay?.nameEn),
      summaryEn: pickEn(product.summaryEn, overlay?.summaryEn),
      subcategoryZh: product.subcategoryZh || "",
      subcategoryEn: product.subcategoryEn || "",
      subcategoryKey: product.subcategoryKey || "",
      specsEn: pickEn(product.specsEn, overlay?.specsEn),
      brand: product.brand || "",
      referencePrice: product.referencePrice || "",
      sourceUrl: product.sourceUrl || "",
      sourceDocument: product.sourceDocument || "",
      sourceDocumentEn: pickEn(product.sourceDocumentEn, overlay?.sourceDocumentEn),
      imageSourceUrl: product.imageSourceUrl || "",
      imageUrl: product.imageUrl || "",
      images: product.images || (product.imageUrl ? [product.imageUrl] : [])
    };
  });

  const inquiries = (store.inquiries || []).map((inquiry) => ({
    ...inquiry,
    category: inquiry.category || "",
    quantity: inquiry.quantity || "",
    expectedDelivery: inquiry.expectedDelivery || "",
    status: inquiry.status || "NEW"
  }));

  return {
    nextProductId:
      store.nextProductId || Math.max(0, ...products.map((product) => product.id)) + 1,
    nextInquiryId:
      store.nextInquiryId || Math.max(0, ...inquiries.map((inquiry) => inquiry.id)) + 1,
    categories,
    products,
    inquiries
  };
}

function readStore(): Store {
  ensureDataDir();

  if (!fs.existsSync(storePath)) {
    // No persisted store yet. On a writable filesystem the store used to
    // be created here, but on a read-only filesystem (e.g. Vercel
    // serverless, where data/*.json is gitignored and therefore absent)
    // that write throws EROFS and crashes the page. The seed data in code
    // is the source of truth, so render from it without writing.
    return defaultStore();
  }

  const raw = fs.readFileSync(storePath, "utf8");
  try {
    return normalizeStore(JSON.parse(raw) as Partial<Store>);
  } catch {
    return defaultStore();
  }
}

function writeStore(store: Store) {
  try {
    ensureDataDir();
    fs.writeFileSync(storePath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
  } catch {
    // Read-only filesystem (e.g. Vercel serverless): persistence is
    // skipped, but the in-memory store still serves the current request
    // so mutations (e.g. inquiry submit) do not crash the page.
  }
}

function withCategory(product: ProductStoredRecord, categories: ProductCategoryRecord[]): ProductRecord {
  const category = categories.find((item) => item.id === product.categoryId) || categories[0];

  return {
    ...product,
    categorySlug: category?.slug || "",
    categoryNameZh: category?.nameZh || "",
    categoryNameEn: category?.nameEn || ""
  };
}

export function listCategories() {
  return readStore().categories;
}

function toSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function uniqueCategorySlug(categories: ProductCategoryRecord[], input: ProductCategoryInput, currentId?: number) {
  const baseSlug = toSlug(input.slug || input.nameEn || input.nameZh) || `category-${Date.now()}`;
  let slug = baseSlug;
  let index = 2;

  while (categories.some((category) => category.slug === slug && category.id !== currentId)) {
    slug = `${baseSlug}-${index}`;
    index += 1;
  }

  return slug;
}

export function createCategory(input: ProductCategoryInput) {
  const store = readStore();
  const id = Math.max(0, ...store.categories.map((category) => category.id)) + 1;
  const category: ProductCategoryRecord = {
    id,
    slug: uniqueCategorySlug(store.categories, input),
    nameZh: input.nameZh,
    nameEn: input.nameEn
  };

  store.categories.push(category);
  writeStore(store);

  return category;
}

export function updateCategory(id: number, input: ProductCategoryInput) {
  const store = readStore();
  const index = store.categories.findIndex((category) => category.id === id);

  if (index < 0) {
    return undefined;
  }

  const category = {
    ...store.categories[index],
    slug: uniqueCategorySlug(store.categories, input, id),
    nameZh: input.nameZh,
    nameEn: input.nameEn
  };

  store.categories[index] = category;
  writeStore(store);

  return category;
}

export function listProducts() {
  const store = readStore();
  return store.products
    .map((product) => withCategory(product, store.categories))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id);
}

export function getProduct(id: number) {
  const store = readStore();
  const product = store.products.find((item) => item.id === id);
  return product ? withCategory(product, store.categories) : undefined;
}

export function createProduct(input: ProductInput) {
  const store = readStore();
  const now = new Date().toISOString();
  const product: ProductStoredRecord = {
    id: store.nextProductId,
    categoryId: input.categoryId,
    brand: input.brand,
    sku: input.sku,
    nameZh: input.nameZh,
    nameEn: input.nameEn,
    summaryZh: input.summaryZh,
    summaryEn: input.summaryEn,
    subcategoryZh: input.subcategoryZh,
    subcategoryEn: input.subcategoryEn,
    subcategoryKey: input.subcategoryKey || "",
    specs: input.specs,
    specsEn: input.specsEn || "",
    referencePrice: input.referencePrice,
    sourceUrl: input.sourceUrl,
    sourceDocument: input.sourceDocument,
    sourceDocumentEn: input.sourceDocumentEn || "",
    imageSourceUrl: input.imageSourceUrl,
    imageUrl: input.imageUrl,
    images: input.images || (input.imageUrl ? [input.imageUrl] : []),
    status: input.status,
    createdAt: now,
    updatedAt: now
  };

  store.nextProductId += 1;
  store.products.unshift(product);
  writeStore(store);

  return product.id;
}

export function updateProduct(id: number, input: ProductInput) {
  const store = readStore();
  const index = store.products.findIndex((item) => item.id === id);

  if (index < 0) {
    return false;
  }

  store.products[index] = {
    ...store.products[index],
    ...input,
    specsEn: input.specsEn ?? store.products[index].specsEn ?? "",
    sourceDocumentEn:
      input.sourceDocumentEn ?? store.products[index].sourceDocumentEn ?? "",
    updatedAt: new Date().toISOString()
  };
  writeStore(store);
  return true;
}

export function deleteProduct(id: number) {
  const store = readStore();
  const nextProducts = store.products.filter((item) => item.id !== id);

  if (nextProducts.length === store.products.length) {
    return false;
  }

  store.products = nextProducts;
  writeStore(store);
  return true;
}

export function listInquiries() {
  return readStore().inquiries.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
}

export function createInquiry(input: InquiryInput) {
  const store = readStore();
  const now = new Date().toISOString();
  const inquiry: InquiryRecord = {
    id: store.nextInquiryId,
    company: input.company,
    contactName: input.contactName,
    phone: input.phone,
    email: input.email,
    category: input.category,
    quantity: input.quantity || "",
    expectedDelivery: input.expectedDelivery || "",
    message: input.message,
    status: "NEW",
    createdAt: now,
    updatedAt: now
  };

  store.nextInquiryId += 1;
  store.inquiries.unshift(inquiry);
  writeStore(store);

  return inquiry.id;
}

export function updateInquiryStatus(id: number, status: InquiryRecord["status"]) {
  const store = readStore();
  const inquiry = store.inquiries.find((item) => item.id === id);

  if (!inquiry) {
    return false;
  }

  inquiry.status = status;
  inquiry.updatedAt = new Date().toISOString();
  writeStore(store);
  return true;
}


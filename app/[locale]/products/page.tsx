import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Boxes, Globe2, Search, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { SiteFooter } from "@/components/site-footer";
import { listCategories, listProducts } from "@/lib/db";
import { productCategories, type Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

const fallbackImage = "/site-images/fire-scene-team-hose.jpg";

const categoryVisuals: Record<string, string> = {
  "rescue-equipment": "/site-images/rescue-tools-spreader.jpg",
  "respiratory-protection": "/site-images/respiratory-scba-cylinder.jpg",
  "eye-face-protection": "/site-images/industrial-respirator-team.jpg",
  "hearing-protection": "/site-images/industrial-respirator-team.jpg",
  "hand-protection": "/site-images/industrial-respirator-team.jpg",
  "fall-protection": "/site-images/high-rise-rescue-ladder.jpg",
  "gas-detection": "/site-images/industrial-respirator-team.jpg",
  "fire-emergency-equipment": "/site-images/respiratory-scba-cylinder.jpg",
  firewear: "/site-images/firewear-firefighter-portrait.jpg",
  extinguishing: "/site-images/extinguishing-water-foam.jpg",
  "industrial-safety": "/site-images/industrial-respirator-team.jpg"
};

export default function ProductsPage({
  params,
  searchParams
}: {
  params: { locale: Locale };
  searchParams?: { category?: string; item?: string; brand?: string };
}) {
  const locale = params.locale === "en" ? "en" : "zh";
  const isZh = locale === "zh";
  const activeCategory = searchParams?.category || "all";
  const activeItem = searchParams?.item?.trim() || "";
  const activeBrand = searchParams?.brand?.trim() || "all";
  const dbCategories = listCategories();
  const allPublishedProducts = listProducts().filter((product) => product.status === "PUBLISHED");
  const brands = Array.from(new Set(allPublishedProducts.map((product) => product.brand).filter(Boolean))).sort();
  const visibleProducts =
    activeBrand === "all"
      ? allPublishedProducts
      : allPublishedProducts.filter((product) => product.brand === activeBrand);
  const configuredCategories = new Map(productCategories.map((category) => [category.key, category]));
  const categoryHref = (categoryKey: string) => {
    const query = new URLSearchParams();
    if (categoryKey !== "all") query.set("category", categoryKey);
    if (activeBrand !== "all") query.set("brand", activeBrand);
    const queryString = query.toString();
    return `/${locale}/products${queryString ? `?${queryString}` : ""}`;
  };
  const brandHref = (brand: string) => {
    const query = new URLSearchParams();
    if (activeCategory !== "all") query.set("category", activeCategory);
    if (brand !== "all") query.set("brand", brand);
    const queryString = query.toString();
    return `/${locale}/products${queryString ? `?${queryString}` : ""}`;
  };
  const itemHref = (categoryKey: string, item: string) => {
    const query = new URLSearchParams({ category: categoryKey, item });
    if (activeBrand !== "all") query.set("brand", activeBrand);
    return `/${locale}/products?${query.toString()}`;
  };
  const categoryCards = dbCategories.map((dbCategory) => {
    const configuredCategory = configuredCategories.get(dbCategory.slug);
    const categoryProducts = visibleProducts.filter((product) => product.categoryId === dbCategory.id);
    const allCategoryProducts = allPublishedProducts.filter((product) => product.categoryId === dbCategory.id);
    const subcategoriesZh = Array.from(new Set(allCategoryProducts.map((product) => product.subcategoryZh).filter(Boolean)));
    const subcategoriesEn = Array.from(new Set(allCategoryProducts.map((product) => product.subcategoryEn).filter(Boolean)));
    const itemsZh = configuredCategory?.itemsZh?.length ? configuredCategory.itemsZh : subcategoriesZh;
    const itemsEn = configuredCategory?.itemsEn?.length ? configuredCategory.itemsEn : subcategoriesEn;
    const itemProducts = activeItem
      ? categoryProducts.filter((product) => {
          const haystack = [
            product.subcategoryZh,
            product.subcategoryEn,
            product.nameZh,
            product.nameEn,
            product.summaryZh,
            product.summaryEn,
            product.specs
          ]
            .join(" ")
            .toLowerCase();

          return haystack.includes(activeItem.toLowerCase());
        })
      : categoryProducts;

    return {
      key: dbCategory.slug,
      zh: configuredCategory?.zh || dbCategory.nameZh,
      en: configuredCategory?.en || dbCategory.nameEn,
      descZh: configuredCategory?.descZh || `${dbCategory.nameZh}产品按品牌、系列和应用场景整理，方便快速选型和提交询价。`,
      descEn: configuredCategory?.descEn || `${dbCategory.nameEn} products organized by brand, series, and application.`,
      itemsZh,
      itemsEn,
      products: itemProducts,
      totalProducts: categoryProducts.length
    };
  });
  const shownCategories =
    activeCategory === "all"
      ? categoryCards
      : categoryCards.filter((category) => category.key === activeCategory);
  const shownProductCount = shownCategories.reduce((total, category) => total + category.products.length, 0);

  // P0-06: a removed or unknown category (for example the delisted empty
  // emergency-lighting category) goes back to the product centre instead
  // of rendering an empty page.
  if (activeCategory !== "all" && shownCategories.length === 0) {
    redirect(`/${locale}/products`);
  }

  return (
    <main className="min-h-screen bg-mist">
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5">
          <Link href={`/${locale}`} className="min-w-0">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={`/${locale === "zh" ? "en" : "zh"}/products`}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-ink/10 px-3 text-sm font-medium text-ink hover:border-gold hover:text-gold"
            >
              <Globe2 className="h-4 w-4" />
              {isZh ? "English" : "中文"}
            </Link>
            <Link
              href={`/${locale}/inquiry`}
              className="inline-flex h-10 items-center rounded-md bg-ink px-4 text-sm font-semibold text-white hover:bg-gold hover:text-ink"
            >
              {isZh ? "提交询价" : "Request Quote"}
            </Link>
          </div>
        </div>
      </header>

      <section className="group relative overflow-hidden px-5 py-10 text-white md:py-16">
        <div
          className="absolute inset-0 bg-cover bg-center transition duration-700 ease-out group-hover:scale-105"
          style={{ backgroundImage: `url(${visibleProducts[0]?.imageUrl || fallbackImage})` }}
        />
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(11,23,41,0.92)_0%,rgba(11,23,41,0.78)_48%,rgba(11,23,41,0.36)_100%)] backdrop-blur-[1px]" />
        <div className="industrial-grid absolute inset-0 opacity-35" />
        <div className="relative mx-auto max-w-7xl">
          <Link href={`/${locale}`} className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-gold">
            {isZh ? "返回首页" : "Back Home"}
          </Link>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-end">
            <div>
              <div className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-gold">
                <Boxes className="h-4 w-4" />
                {isZh ? "产品中心" : "Products"}
              </div>
              <h1 className="mt-5 max-w-3xl text-balance text-[28px] font-semibold leading-snug sm:text-4xl sm:leading-tight md:text-5xl">
                {isZh ? "消防救援装备与工业安全产品" : "Fire Rescue and Industrial Safety Products"}
              </h1>
              <p className="mt-5 max-w-2xl leading-8 text-white/70">
                {isZh
                  ? "按产品分类查看已录入的产品，进入具体分类后可直接提交询价需求。"
                  : "Browse products by category and send product-specific quote requests."}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 rounded-md border border-white/16 bg-white/10 p-4 shadow-[0_18px_44px_rgba(0,0,0,0.20)] backdrop-blur-md">
              <div>
                <div className="text-3xl font-semibold text-gold">{visibleProducts.length}</div>
                <div className="mt-1 text-sm text-white/62">{isZh ? "可展示产品" : "Visible Products"}</div>
              </div>
              <div>
                <div className="text-3xl font-semibold text-gold">{shownProductCount}</div>
                <div className="mt-1 text-sm text-white/62">{isZh ? "当前筛选" : "Current Filter"}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-8 md:py-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-ink/10 bg-white p-4 shadow-soft">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                <Search className="h-4 w-4 text-gold" />
                {isZh ? "产品分类" : "Categories"}
              </div>
              <div className="grid grid-cols-2 gap-2 lg:block lg:space-y-2">
                <Link
                  href={categoryHref("all")}
                  className={`flex min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${
                    activeCategory === "all" ? "bg-ink text-white" : "text-ink hover:bg-mist"
                  }`}
                >
                  {isZh ? "全部产品" : "All Products"}
                  <span className="text-xs opacity-70">{visibleProducts.length}</span>
                </Link>
                {categoryCards.map((category) => (
                  <Link
                    key={category.key}
                    href={categoryHref(category.key)}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${
                      activeCategory === category.key ? "bg-ink text-white" : "text-ink hover:bg-mist"
                    }`}
                  >
                    <span className="min-w-0 truncate">{isZh ? category.zh : category.en}</span>
                    <span className="shrink-0 text-xs opacity-70">{category.products.length}</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-md border border-ink/10 bg-white p-4 shadow-soft">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                <Boxes className="h-4 w-4 text-gold" />
                {isZh ? "品牌筛选" : "Brands"}
              </div>
              <div className="grid grid-cols-2 gap-2 lg:block lg:space-y-2">
                <Link
                  href={brandHref("all")}
                  className={`flex min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${
                    activeBrand === "all" ? "bg-ink text-white" : "text-ink hover:bg-mist"
                  }`}
                >
                  {isZh ? "全部品牌" : "All Brands"}
                  <span className="text-xs opacity-70">{allPublishedProducts.length}</span>
                </Link>
                {brands.map((brand) => (
                  <Link
                    key={brand}
                    href={brandHref(brand)}
                    className={`flex min-w-0 items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-semibold ${
                      activeBrand === brand ? "bg-ink text-white" : "text-ink hover:bg-mist"
                    }`}
                  >
                    <span className="min-w-0 truncate">{brand}</span>
                    <span className="shrink-0 text-xs opacity-70">{allPublishedProducts.filter((product) => product.brand === brand).length}</span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>

          <div className="grid gap-6">
            {shownCategories.map((category) => (
              <section key={category.key} id={category.key} className="overflow-hidden rounded-md border border-ink/10 bg-white shadow-soft">
                <div className="group relative min-h-36 overflow-hidden p-5 text-white md:p-6">
                  <div
                    className="absolute inset-0 bg-cover bg-center transition duration-700 ease-out group-hover:scale-105"
                    style={{ backgroundImage: `url(${categoryVisuals[category.key] || category.products[0]?.imageUrl || fallbackImage})` }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,23,41,0.86)_0%,rgba(11,23,41,0.62)_58%,rgba(11,23,41,0.28)_100%)] backdrop-blur-[1px]" />
                  <div className="industrial-grid absolute inset-0 opacity-35" />
                  <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold drop-shadow">
                        {category.key}
                      </div>
                      <h2 className="mt-2 text-2xl font-semibold drop-shadow">
                        {activeItem || (isZh ? category.zh : category.en)}
                      </h2>
                      <p className="mt-3 max-w-3xl leading-7 text-white/78">
                        {isZh ? category.descZh : category.descEn}
                      </p>
                    </div>
                    <Link
                      href={categoryHref(category.key)}
                      className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-gold px-4 text-sm font-bold text-ink"
                    >
                      {isZh ? "查看全部产品" : "View all"}
                    </Link>
                  </div>
                </div>
                <div className="p-5 md:p-6">
                <div className="mb-5 flex flex-wrap gap-2">
                  {(isZh ? category.itemsZh : category.itemsEn).map((item) => (
                    <Link
                      key={item}
                      href={itemHref(category.key, item)}
                      className={`rounded-full border px-3 py-2 text-sm transition ${
                        activeItem === item
                          ? "border-gold bg-gold/15 text-ink"
                          : "border-ink/10 bg-mist text-steel hover:border-gold hover:bg-white hover:text-ink"
                      }`}
                    >
                      {item}
                    </Link>
                  ))}
                </div>
                {category.products.length ? (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {category.products.map((product) => (
                      <article key={product.id} className="overflow-hidden rounded-md border border-ink/10 bg-white">
                        <Link
                          href={`/${locale}/products/${product.id}`}
                          aria-label={isZh ? `查看${product.nameZh}详情` : `View details for ${product.nameEn || product.nameZh}`}
                          className="group/image relative block h-48 bg-mist bg-cover bg-center"
                          style={{ backgroundImage: `url(${product.imageUrl || fallbackImage})` }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-t from-ink/86 via-ink/30 to-transparent" />
                          <div className="absolute inset-0 bg-white/0 transition group-hover/image:bg-white/10" />
                          <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">
                            {product.sku || (isZh ? category.zh : category.en)}
                          </span>
                        </Link>
                        <div className="p-5">
                          <h3 className="text-lg font-semibold leading-snug text-ink">
                            {isZh ? product.nameZh : product.nameEn || product.nameZh}
                          </h3>
                          <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-steel">
                            {isZh ? product.summaryZh || product.specs : product.summaryEn || product.summaryZh || product.specs}
                          </p>
                          <div className="mt-5 flex flex-wrap gap-3">
                            <Link
                              href={`/${locale}/products/${product.id}`}
                              className="inline-flex min-h-11 items-center gap-2 py-2 text-sm font-semibold text-ink hover:text-gold"
                            >
                              {isZh ? "查看详情" : "Details"}
                              <ArrowRight className="h-4 w-4 text-gold" />
                            </Link>
                            <Link
                              href={`/${locale}/inquiry?category=${encodeURIComponent(isZh ? category.zh : category.en)}&product=${encodeURIComponent(isZh ? product.nameZh : product.nameEn || product.nameZh)}`}
                              className="inline-flex min-h-11 items-center gap-2 py-2 text-sm font-semibold text-steel hover:text-gold"
                            >
                              {isZh ? "询价" : "Inquire"}
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-md border border-dashed border-ink/20 bg-mist p-6 text-sm leading-7 text-steel">
                    <div className="flex items-center gap-2 font-semibold text-ink">
                      <ShieldCheck className="h-4 w-4 text-gold" />
                      {isZh ? "该分类目前没有可展示的产品" : "No products to show in this category yet"}
                    </div>
                    <p className="mt-2">
                      {isZh
                        ? "您可以直接提交该分类的采购需求，我们会为您匹配合适的供货方案。"
                        : "You can still submit a quote request for this category and we will match a supply plan for you."}
                    </p>
                  </div>
                )}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter locale={locale} />
    </main>
  );
}

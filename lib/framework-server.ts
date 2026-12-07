// da-fire 新版整站框架（muse/site-framework-v1）服务端 helpers。
// 只供服务端组件 import（读数据文件，走 node:fs）。客户端组件不得引本文件，
// 否则构建会把 node:fs 打进浏览器包而失败。

import { listCategories, listProducts } from "@/lib/db";
import { DISPLAY_GROUPS, type DisplayGroupWithCount } from "@/lib/framework";

/** 6 个展示分类 + 运行时从数据文件算出的款数。 */
export function getDisplayGroups(): DisplayGroupWithCount[] {
  const products = listProducts().filter((p) => p.status === "PUBLISHED");
  return DISPLAY_GROUPS.map((group) => ({
    ...group,
    count: products.filter((p) => group.categoryIds.includes(p.categoryId)).length
  }));
}

export function getDisplayGroup(key: string | undefined): DisplayGroupWithCount | undefined {
  return getDisplayGroups().find((g) => g.key === key);
}

/** 某数据分类的已发布产品数（运行时算出）。 */
export function countByCategoryId(categoryId: number): number {
  return listProducts().filter((p) => p.status === "PUBLISHED" && p.categoryId === categoryId).length;
}

/** 数据文件里的分类中文名（按 id）。 */
export function categoryNameZh(categoryId: number): string {
  return listCategories().find((c) => c.id === categoryId)?.nameZh ?? "";
}

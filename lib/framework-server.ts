// da-fire 新版整站框架（muse/site-framework-v1）服务端 helpers。
// 只供服务端组件 import（读数据文件）。客户端组件不得引本文件，
// 否则构建会把文件读取打进浏览器包而失败。
// 展示分类按数据分类的中文名匹配：本地与服务器数据的分类编号可以不同，
// 只要中文名一致，产品就自动归入对应展示分类。

import { listCategories, listProducts } from "@/lib/db";
import { DISPLAY_GROUPS, groupForProduct, type DisplayGroupWithCount } from "@/lib/framework";

/** 把数据分类中文名解析为当前数据文件里的分类 id（不存在的名字跳过）。
 *  同名分类可能有多个（种子分类与服务器自定义分类重名，如「消防救援装备」），全部返回。 */
export function resolveCategoryIds(namesZh: string[]): number[] {
  return listCategories()
    .filter((c) => namesZh.includes(c.nameZh))
    .map((c) => c.id);
}

/** 10 个展示分类 + 解析出的分类 id + 运行时算出的款数。 */
export function getDisplayGroups(): DisplayGroupWithCount[] {
  const products = listProducts().filter((p) => p.status === "PUBLISHED");
  return DISPLAY_GROUPS.map((group) => {
    const categoryIds = resolveCategoryIds(group.categoryNamesZh);
    return {
      ...group,
      categoryIds,
      // 款数按产品实际归属（子类词表优先）算，空类目如实为 0。
      count: products.filter((p) => groupForProduct(p)?.key === group.key).length
    };
  });
}

export function getDisplayGroup(key: string | undefined): DisplayGroupWithCount | undefined {
  return getDisplayGroups().find((g) => g.key === key);
}

/** 某数据分类（按中文名）的已发布产品数（运行时算出）。 */
export function countByCategoryNameZh(nameZh: string): number {
  const ids = resolveCategoryIds([nameZh]);
  return listProducts().filter((p) => p.status === "PUBLISHED" && ids.includes(p.categoryId)).length;
}

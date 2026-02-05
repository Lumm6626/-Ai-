
export interface MattressData {
  id: string;
  品牌: string;
  产品型号名称: string;
  床的尺寸: string;
  睡感: string;
  价格区间: string;
  日常价格: number;
  路漫漫专享价格: number;
  厚度: string;
  特殊需求: string;
  推荐理由: string;
  适合人群: string;
  填充层: string;
  弹簧层: string;
  面料: string;
  边缘支撑: string;
  加分项: string;
  质保: string;
  [key: string]: any;
}

export type BudgetRange = '1千以内' | '1~2千' | '2~3千' | '3~4千' | '4~5千' | '5~7千' | '7千以上';

export interface UserPreferences {
  size: string;
  preference: string;
  budget: BudgetRange;
  extraInfo: string;
}

export enum AppRoute {
  HOME = 'home',
  ADMIN = 'admin'
}

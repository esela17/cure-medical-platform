import { bank } from '../assets/js/survey-questions.js';
import { bank as v2Bank, valuePricingCells } from '../assets/js/survey-v2.js';

const headers = {
  area: 'منطقة الزيارة', role: 'دور المشارك في الحجز', experience: 'الخبرة مع التمريض المنزلي',
  service: 'نوع الزيارة', source: 'كيف وصل لمقدم الخدمة', barrier: 'سبب التردد في الحجز',
  trust: 'ما يطمئن المشارك', channel: 'طريقة الحجز المفضلة', supplies: 'طريقة توفير المستلزمات',
  continuity: 'الأولوية عند تكرار الزيارة', tradeoff: 'المفاضلة بين السعر والمستلزمات',
  payer: 'من دفع وهل يعرف السعر', amount: 'سعر آخر زيارة بالجنيه',
  bundle: 'ما شمله سعر آخر زيارة', booking: 'أهم معلومة قبل الحجز',
};

const labels = Object.fromEntries(Object.values(bank).map(question => [question.id, {
  header: headers[question.id] ?? question.title,
  options: Object.fromEntries(question.options),
}]));
console.log(`const SURVEY_QUESTION_LABELS = ${JSON.stringify(labels, null, 2)};`);

const v2Labels = Object.fromEntries(Object.values(v2Bank).map(item => [item.id, {
  title: item.offer?.[0] ?? item.title,
  options: Object.fromEntries(item.options.map(([code, label]) => [code, label])),
}]));
console.log(`const SURVEY_V2_LABELS = ${JSON.stringify(v2Labels, null, 2)};`);
console.log(`const SURVEY_VALUE_CELLS = ${JSON.stringify(valuePricingCells.map(({ id, ar, price }) => [id, ar, price]))};`);

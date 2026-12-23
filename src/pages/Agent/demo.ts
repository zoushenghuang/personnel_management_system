export const prompts = [
  '按部门统计在岗人数，含试用期',
  '查看研发部员工名单',
  '将林晓调为高级开发工程师',
]
export const departments = [['研发部', 6], ['市场部', 4], ['人事部', 2]] as const
export const roster = [
  ['林晓', '开发工程师'], ['李晴', '测试工程师'], ['张越', '开发工程师'],
  ['徐远', '研发主管'], ['陈一', '架构师'], ['王悦', '开发工程师'],
]
export type Result = 'stats' | 'list' | 'preview' | 'cancelled' | 'confirmed' | 'changed' | 'unknown' | 'stopped'
export type Turn = { question: string; result: Result; senior: boolean }
export type Chat = { id: string; turns: Turn[]; title?: string }

export function answer(question: string, history: Turn[], senior: boolean): Result {
  const index = prompts.indexOf(question)
  if (index === 0 || question === '部门人数') return 'stats'
  if (index === 1 || question === '研发部名单') return 'list'
  if (history.some(t => t.result === 'stats') && /^只看研发部[。？]?$/.test(question)) return 'list'
  if (index === 2) return senior ? 'changed' : 'preview'
  return 'unknown'
}
export const summaries: Record<Result, string> = {
  stats: '在岗员工共 12 人。研发部人数最多，占 50%。',
  list: '研发部共 6 人，其中 1 人处于试用期。',
  preview: '请核对以下模拟变更，确认前不会修改岗位。',
  cancelled: '已取消本次调岗。',
  confirmed: '模拟调岗完成。林晓（E100）的岗位已更新为高级开发工程师。',
  changed: '林晓已是高级开发工程师，无需重复办理。',
  unknown: '当前为演示模式，仅支持以下示例。请选择一个任务继续。',
  stopped: '已停止生成。',
}

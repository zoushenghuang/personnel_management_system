import { useEffect, useRef, useState } from 'react'
import { Button, Dropdown, Input, Modal, Tag } from 'antd'
import { ArrowUpOutlined, BarChartOutlined, EditOutlined, MoreOutlined, PlusOutlined, RobotOutlined, TeamOutlined } from '@ant-design/icons'
import { answer, departments, prompts, roster, summaries, type Chat, type Turn } from './demo'
import './index.less'

const icons = [<BarChartOutlined />, <TeamOutlined />, <EditOutlined />]
const emptyChat = (): Chat => ({ id: crypto.randomUUID(), turns: [] })
const titleOf = (chat: Chat) => chat.title || chat.turns[0]?.question.slice(0, 22) || '新对话'

export default function AgentPage() {
  const [chats, setChats] = useState(() => [emptyChat()])
  const [active, setActive] = useState(chats[0].id)
  const current = chats.find(c => c.id === active)!
  const [senior, setSenior] = useState(false)
  const [draft, setDraft] = useState('')
  const [pending, setPending] = useState('')
  const [editing, setEditing] = useState<Chat>()
  const timer = useRef<number | undefined>(undefined)
  const feed = useRef<HTMLDivElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [current, pending])

  function append(turn: Turn) {
    setChats(list => list.map(c => c.id === active ? { ...c, turns: [...c.turns, turn] } : c))
    setPending('')
  }
  function send(question: string) {
    if (pending || !question.trim()) return
    const q = question.trim()
    setDraft('')
    setPending(q)
    timer.current = window.setTimeout(() => {
      append({ question: q, result: answer(q, current.turns, senior), senior })
    }, 750)
  }
  function changeChat(id: string) {
    setActive(id)
    setDraft('')
  }
  function remove(chat: Chat) {
    Modal.confirm({
      title: '删除对话「' + titleOf(chat) + '」？', okText: '删除', cancelText: '取消',
      onOk() {
        const next = chats.filter(c => c.id !== chat.id)
        if (!next.length) next.push(emptyChat())
        setChats(next)
        if (chat.id === active) changeChat(next[0].id)
      },
    })
  }
  function decide(index: number, confirm: boolean) {
    if (pending || senior || current.turns[index].result !== 'preview') return
    if (confirm) setSenior(true)
    setChats(list => list.map(c => c.id !== active ? c : {
      ...c, turns: c.turns.map((t, i) => i !== index ? t : {
        ...t, result: confirm ? 'confirmed' : 'cancelled',
      }),
    }))
  }
  const suggest = (n: number) => <Button key={n} disabled={!!pending} onClick={() => send(prompts[n])}>{prompts[n]}</Button>
  return <div className="hr-agent">
    <aside>
      <Button type="primary" disabled={!!pending} icon={<PlusOutlined />} onClick={() => {
        const chat = emptyChat()
        setChats([chat, ...chats])
        changeChat(chat.id)
      }}>新建对话</Button>
      <small>本次访问</small>
      {chats.map(c => <div key={c.id} className={c.id === active ? 'selected' : ''}>
        <Button type="text" disabled={!!pending} onClick={() => changeChat(c.id)}>{titleOf(c)}</Button>
        <Dropdown disabled={!!pending} trigger={['click']} menu={{
          items: [{ key: 'rename', label: '重命名' }, { key: 'delete', label: '删除', danger: true }],
          onClick: ({ key }) => key === 'rename' ? setEditing({ ...c, title: titleOf(c) }) : remove(c),
        }}><Button aria-label="管理对话" type="text" icon={<MoreOutlined />} /></Dropdown>
      </div>)}
    </aside>
    <section>
      <header>人事助手 <Tag color="geekblue">模拟数据</Tag></header>
      <div className="feed" ref={feed} aria-live="polite">
        {!current.turns.length && !pending && <div className="intro">
          <RobotOutlined /><h2>今天想了解哪些人事信息？</h2>
          <p>从一个示例开始，体验查询、追问和调岗确认。</p>
          <div>{prompts.map((q, i) => <button key={q} onClick={() => send(q)}>
            {icons[i]}<b>{['部门统计','员工查询','岗位调整'][i]}</b>{q}
          </button>)}</div>
        </div>}
        {current.turns.map((turn, i) => {
          const result = turn.result === 'preview' && senior ? 'changed' : turn.result
          return <article key={i}>
            <div className="question">{turn.question}</div>
            <b><RobotOutlined /> 人事助手</b>
            <p>{summaries[result]}</p>
            {result === 'stats' && <>
              <div className="panel">{departments.map(([dept, count]) =>
                <div className="bar" key={dept}>{dept}<span><i style={{width: count / 6 * 100 + '%'}} /></span>{count} 人</div>)}
                <small>统计口径 · 在职 10 人，试用期 2 人</small>
              </div>
              <Button disabled={!!pending} onClick={() => send('只看研发部')}>只看研发部 →</Button>
            </>}
            {result === 'list' && <>
              <table><thead><tr>{['工号','姓名','岗位','状态'].map(h => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>{roster.map(([name, job], j) => <tr key={name}>
                  <td>E10{j}</td><td>{name}</td><td>{j === 0 && turn.senior ? '高级开发工程师' : job}</td>
                  <td>{j === 5 ? '试用期' : '在职'}</td>
                </tr>)}</tbody>
              </table>
              {!senior && suggest(2)}
            </>}
            {result === 'preview' && <div className="panel">
              <b>岗位变更预览 · 林晓（E100）</b>
              <p>研发部 · 开发工程师 → 高级开发工程师</p>
              <Button disabled={!!pending} type="primary" onClick={() => decide(i, true)}>确认模拟变更</Button>
              <Button disabled={!!pending} onClick={() => decide(i, false)}>取消</Button>
            </div>}
            {['confirmed','changed','cancelled'].includes(result) && suggest(1)}
            {result === 'unknown' && prompts.map((_, n) => suggest(n))}
          </article>
        })}
        {pending && <><div className="question">{pending}</div><small>正在匹配演示任务…</small></>}
      </div>
      <footer>
        <div>
          <Input.TextArea variant="borderless" autoSize={{minRows: 2, maxRows: 5}} value={draft}
            placeholder="输入示例指令，如「部门人数」或「研发部名单」" maxLength={500}
            onChange={e => setDraft(e.target.value)}
            onPressEnter={e => {
              if (e.shiftKey || e.nativeEvent.isComposing) return
              e.preventDefault()
              send(draft)
            }} />
          {pending ? <Button onClick={() => {
            window.clearTimeout(timer.current)
            append({question: pending, result: 'stopped', senior})
          }}>停止</Button> : <Button aria-label="发送" type="primary" shape="circle" disabled={!draft.trim()} icon={<ArrowUpOutlined />} onClick={() => send(draft)} />}
        </div>
        <small>仅支持示例指令 · 不修改真实档案 · 刷新或离开页面后重置</small>
      </footer>
    </section>
    <Modal open={!!editing} title="重命名对话" okText="保存" cancelText="取消" onCancel={() => setEditing(undefined)}
      okButtonProps={{ disabled: !editing?.title?.trim() }} onOk={() => {
        if (editing) setChats(list => list.map(c => c.id === editing.id ? {...c, title: editing.title?.trim()} : c))
        setEditing(undefined)
      }}>
      {editing && <Input value={editing.title} maxLength={40} onChange={e => setEditing({...editing, title: e.target.value})} />}
    </Modal>
  </div>
}

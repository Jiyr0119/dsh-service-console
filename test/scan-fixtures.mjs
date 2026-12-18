// 扫描 fixture 生成器：把一份紧凑的进程规格渲染成新版三条机器可读命令的输出
// （lsof -Fpcn LISTEN / lsof -Fpcn cwd / ps 合并）。测试用它替代 human 格式假数据。

/**
 * @param {Array<{pid:number, command?:string, user?:string, ppid?:number, pgid?:number,
 *   lstart?:string, startedAt?:Date, cwd?:string, listeners?:Array<{host:string, port:number}>}>} procs
 * @returns {(command:string) => {stdout:string, stderr:string, code:number}}
 */
export function scanRunner(procs) {
  const fallbackUid = typeof process.getuid === 'function' ? process.getuid() : 501
  const uidOf = (p) => (typeof p.uid === 'number' ? p.uid : fallbackUid)
  const lstartOf = (p) => {
    if (p.lstart) return p.lstart
    const d = p.startedAt ?? new Date()
    const w = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]
    const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()]
    const pad = (n) => String(n).padStart(2, '0')
    return `${w} ${m} ${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${d.getFullYear()}`
  }

  const listen = procs
    .filter((p) => (p.listeners ?? []).length > 0)
    .map((p) => {
      // lsof -Fpcnu：p/c/u/f/n（M2 身份复核用数值 uid）
      const head = `p${p.pid}\nc${p.command ?? 'proc'}\nu${uidOf(p)}\n`
      const fds = (p.listeners ?? []).map((l, i) => `f${i + 10}\nn${l.host}:${l.port}\n`).join('')
      return head + fds
    })
    .join('')

  const cwd = procs
    .filter((p) => p.cwd)
    .map((p) => `p${p.pid}\nc${p.command ?? 'proc'}\nfcwd\nn${p.cwd}\n`)
    .join('')

  const ps = procs
    .map((p) => `${p.pid} ${p.ppid ?? 1} ${p.pgid ?? p.pid} ${p.user ?? 'me'} ${lstartOf(p)} ${p.command ?? 'proc'}\n`)
    .join('')

  return (command) => {
    if (command.startsWith('lsof -nP')) return { stdout: listen, stderr: '', code: 0 }
    if (command.startsWith('lsof -a -p')) return { stdout: cwd, stderr: '', code: 0 }
    if (command.startsWith('ps -ww -o pid=,ppid=,pgid=,user=,lstart=,command=')) return { stdout: ps, stderr: '', code: 0 }
    return { stdout: '', stderr: '', code: 0 }
  }
}

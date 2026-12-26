// Keep the explanation next to the student's editor. Python's <exec> may
// contain a data prelude or test cases, neither of which is an editable line.
const hints = {
  SyntaxError: '檢查這一行和上一行的括號、引號。if、for、def 的行末要有冒號。 · Match brackets and quotes here and above. End if, for and def lines with a colon.',
  IndentationError: '冒號後的程式碼要縮排。同一組指令用相同數目的空格，每層加四格。 · Indent after a colon. Align related lines using four more spaces per level.',
  TabError: '把縮排的 Tab 換成空格，每層四格。 · Replace tabs with spaces, four per level.',
  ZeroDivisionError: '先印出分母，看看哪一組是 0。沒有有效讀數時，記下原因並跳過平均值計算。 · Print the denominator. If a group has no valid readings, record why and skip its average.',
  IndexError: '先印出列表的長度和使用的編號。長度是 3 時，正向編號只有 0、1、2。 · Print the list length and index. A list of length 3 uses forward indices 0, 1 and 2.',
  KeyError: '先印出字典的鍵，逐字核對欄名和大小寫。 · Print the dictionary keys. Check the spelling and case of the field name.',
  ValueError: '先印出轉換前的文字，核對標題行、分隔符和缺值記號。 · Print the text before converting it. Check the header, separator and missing codes.',
  TypeError: '先印出運算兩邊的值及類型。試比較 type("3") 和 type(3)。 · Print each value and its type. Compare type("3") with type(3).',
  ModuleNotFoundError: '先檢查模組拼法。站內環境只提供部分模組，可先用 print 印出數表。 · Check the module name. This lab has a limited set of modules. Try printing a table first.',
  AssertionError: '這項核對未通過。把預期值和實得值分開印出，找出第一個差異。 · A check failed. Print expected and actual values separately and find the first difference.'
}

export function explainPython(error, code, {prelude = 0, unit = ''} = {}) {
  const trace = String(error).trim()
  const lines = code.split('\n')
  const frames = [...trace.matchAll(/File "<exec>", line (\d+)/g)].map(m => Number(m[1]) - prelude)
  const line = frames.at(-1)
  const location = line >= 1 && line <= lines.length
    ? '第 ' + line + ' 行 · Line ' + line + '\n' + lines[line-1].trim().slice(0,150)
    : ''
  const name = trace.match(/(?:NameError|UnboundLocalError): .*?'([^']+)'/)?.[1]
  const type = [...trace.matchAll(/^(\w+Error)(?::|$)/gm)].at(-1)?.[1]
  const detail = trace.split('\n').at(-1)
  const check = type === 'AssertionError' && detail.startsWith('AssertionError: ')
  let hint = hints[type] || '先用一筆資料執行，找出第一個與手算不同的值。 · Try one record. Find the first value that differs from your calculation.'
  if (check) hint = detail.slice('AssertionError: '.length)
  if (name) {
    hint = '先定義 ' + name + ' 再使用。核對大小寫，# 後的文字不會執行。 · Define ' + name + ' before use. Check capital letters. Python ignores text after #.'
    if (unit === 'P1' && name === 'loop') hint += '\n找到 # loop =，刪去 # 和前面的空格，填上圓周加接頭的算式。 · Replace the whole # loop = line with an assignment for circumference plus join.'
  }
  return [location, hint, check ? type : detail].filter(Boolean).join('\n')
}

// Use a copy for the 20 cm transfer task. Only accept a single unambiguous
// starter assignment. Other drafts can be edited and tested manually.
export function ribbonCopy(code) {
  const assignment = /^ribbon[ \t]*=[ \t]*52(?:\.0+)?[ \t]*(?:#.*)?$/m
  if (!assignment.test(code) || (code.match(/^[ \t]*ribbon[ \t]*=(?!=)/gm) || []).length !== 1) return null
  return code.replace(assignment, 'ribbon = 20')
}

export const loopCheck = [
  'assert radius == 2 and join == 1, "半徑 2 cm，接頭 1 cm。 · Use radius 2 cm and join 1 cm."',
  'print("loop (cm)", loop)',
  'assert abs(loop - (4 * 3.141592653589793 + 1)) < 1e-6, "用直徑乘圓周率，再加一次接頭。保留小數。 · Multiply diameter by π, add one join and keep full precision."'
].join('\n')

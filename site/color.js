// Colors a program for the editor: text in, safe HTML out. It knows words, not Eider's grammar.
const KEYWORDS = new Set(('as assert break comptime const continue else export extern false fn for if impl import in inout ' +
  'let match module mut null pub return test trait true type unsafe uses while').split(' '))
const TOKEN = /(\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"?)|([A-Za-z_]\w*)|(\d[\w.]*)|[^\w"/]+|./g
const escape = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])

export function color(source) {
  return source.replace(TOKEN, (t, comment, string, word, number) => {
    const kind = comment ? 'co' : string ? 'st' : number ? 'nu'
      : !word ? '' : KEYWORDS.has(word) ? 'kw' : /^([A-Z]|([iuf]\d+|bool|str|usize)$)/.test(word) ? 'ty' : ''
    return kind ? `<span class="${kind}">${escape(t)}</span>` : escape(t)
  })
}

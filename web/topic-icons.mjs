// Use each gradient ID only once per page.
function illustration(id, light, dark, drawing) {
  return `<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"
    fill="url(#ink-${id})" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="ink-${id}" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
    </defs>${drawing}
  </svg>`
}

export const topicIcons = {
  parking: illustration('parking', '#569fff', '#2253cf', `
    <path d="M4 35l12-5 15 5 10-3 5 10-13 4-17-4-14 3z" fill="#bdd8fc"/>
    <path d="M16 30l15 5 2 11-17-4z" fill="#8db8f6"/>
    <path d="M24 39C20 36 7 26 7 18a17 17 0 1 1 34 0c0 8-13 18-17 21z"/>
    <path d="M24 39l7-9-13-5z" fill="#193fb4" opacity=".45"/>
    <path d="M20 26V11h6a5 5 0 0 1 0 10h-6" fill="none" stroke="#fff" stroke-width="4"/>`),
  driving: illustration('driving', '#ff9854', '#e53e2e', `
    <path d="M9 33v6m27-6v6" stroke="#1b3646" stroke-width="7"/>
    <path d="M4 21h37" stroke="#e0462c" stroke-width="4"/>
    <path d="M4 29q0-3 3-6l4-10q1-3 5-3h14q4 0 5 3l4 10q3 3 3 6v5q0 4-4 4H8q-4 0-4-4z"/>
    <path d="M11 22l3-7q.5-2 3-2h12q2 0 3 2l3 7z" fill="#274b5b"/>
    <path d="M14 15q.5-2 3-2h6l-9 9h-3z" fill="#86c5d3"/>
    <path d="M10 28l5 1m21-1-5 1" stroke="#fffbe7" stroke-width="3.3"/>
    <path d="M19 33h8" stroke="#87342b" stroke-width="2.8"/>
    <circle cx="37" cy="12" r="10" fill="#ffb222" stroke="#fff" stroke-width="2"/>
    <path d="M37 7v5m0 4h.01" stroke="#5d3619" stroke-width="3"/>`),
  consumer: illustration('consumer', '#44d6ac', '#01836e', `
    <path d="M17 16v-4a7 7 0 1 1 14 0v4" fill="none" stroke="#006958" stroke-width="3.5"/>
    <path d="M11 13h26q3 0 3.5 4L44 39q.5 5-5 5H9q-5 0-4.5-5L8 17q.5-4 3-4z"/>
    <path d="M36 13l-2 24-5 7h10q5.5 0 5-5l-3.5-22q-.5-4-4.5-4" fill="#007664" opacity=".65"/>
    <path d="M34 37l-5 7h10z" fill="#004e4b"/>
    <path d="M13.5 28l5.5 5 10-11" fill="none" stroke="white" stroke-width="4"/>`),
  tax: illustration('tax', '#a88afd', '#6546d6', `
    <path d="M12 9l24-5q3-.5 4 3l5 29q.5 3-3 4l-20 4z" fill="#d5cafc"/>
    <path d="M8 8q0-4 4-4h18l7 7v33l-5-3-5 3-5-3-5 3-5-3-4 3z"/>
    <path d="M30 4v5q0 3 3 3h4z" fill="#5430bb"/>
    <path d="M15 14h9M15 20h15M15 32h5m5 0h5" stroke="white" stroke-width="3"/>
    <path d="M15 26h15" stroke="#d7ccff" stroke-width="2" stroke-dasharray="2 4"/>`),
  competition: illustration('competition', '#ffbf52', '#d17b08', `
    <path d="M3 28l7-15 7 15m14 0 7-15 7 15" fill="none" stroke="#af6917" stroke-width="2.6"/>
    <path d="M24 6v34M6 13h36M14 42h20" stroke="#3b5571" stroke-width="4"/>
    <path d="M1 27h18a9 9 0 0 1-18 0m28 0h18a9 9 0 0 1-18 0"/>
    <path d="M10 27h9q-.5 7-9 9zm28 0h9q-.5 7-9 9z" fill="#b8660a" opacity=".44"/>
    <circle cx="24" cy="13" r="5" stroke="#fff" stroke-width="1.5"/>`),
  health: illustration('health', '#42cbe4', '#1974c6', `
    <path d="M24 2Q32 8 42 9v12q0 16-18 25Q6 37 6 21V9Q16 8 24 2"/>
    <path d="M24 2Q32 8 42 9v12q0 16-18 25z" fill="#0956ac" opacity=".3"/>
    <path d="M24 15v15m-7.5-7.5h15" stroke="#fff" stroke-width="6" stroke-linecap="square"/>`),
  food: illustration('food', '#ff905a', '#e33542', `
    <path d="M23 18q0-8-6-12" fill="none" stroke="#6b4937" stroke-width="3"/>
    <path d="M24 13Q25 2 39 2 37 13 24 13" fill="#32af75"/>
    <path d="M24 13 39 2Q37 13 24 13" fill="#087859"/>
    <path d="M24 16C6 8 0 25 10 40q5 7 14 3 9 4 14-3c10-15 4-32-14-24"/>
    <path d="M24 43q9 4 14-3 8-12 3-20-2 17-17 23" fill="#ae1638" opacity=".45"/>
    <path d="M13 26q.5-4 4-5" fill="none" stroke="#fff4e8" stroke-width="3"/>`),
  unsure: illustration('unsure', '#27baa7', '#066d66', `
    <path d="M26 14q20 0 20 15 0 6-5 11l1 7-11-4q-18 1-18-14z" fill="#a0dace"/>
    <path d="M21 4C10 4 2 10 2 20q0 8 6 12L6 42l11-6c12 2 23-5 23-16C40 10 32 4 21 4"/>
    <path d="M16 15a5 5 0 1 1 8 4q-3 2-3 4m0 5h.02" fill="none" stroke="#fff" stroke-width="3.8"/>`)
}

export const stepIcons = {
  chat: illustration('chat', '#61b1ff', '#2556d9', `
    <path d="M22 19h15a8 8 0 0 1 8 8v7a8 8 0 0 1-5 7v5l-8-4H22a7 7 0 0 1-7-7v-9a7 7 0 0 1 7-7Z" fill="#aacbff"/>
    <path d="M13 4h15a10 10 0 0 1 10 10v10a10 10 0 0 1-10 10H17L6 41l1-9a9 9 0 0 1-4-8V14A10 10 0 0 1 13 4Z"/>
    <g fill="white"><circle cx="12" cy="19" r="2.4"/><circle cx="20.5" cy="19" r="2.4"/><circle cx="29" cy="19" r="2.4"/></g>`),
  send: illustration('file', '#2bc7a3', '#007567', `
    <path d="M5 10a6 6 0 0 1 6-6h16l10 10v24a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6Z"/>
    <path d="M27 4v7q0 3 3 3h7Z" fill="#aff7e5"/>
    <path d="M12 17h10m-10 7h15m-15 7h8" stroke="white" stroke-width="2.8"/>
    <circle cx="35" cy="34" r="12" fill="#074d4c"/>
    <path d="m29 34 4 4 8-8" stroke="white" stroke-width="3.1" fill="none"/>`),
  reply: illustration('reply', '#b490ff', '#6e39d4', `
    <path d="M16 38a7 7 0 0 0 14 0" fill="#46248d"/>
    <path d="M23 3q4 0 4 5c8 2 10 8 10 15 0 5 5 8 5 11q0 4-5 4H9q-5 0-5-4c0-3 5-6 5-11q0-12 10-15 0-5 4-5Z"/>
    <path d="M14 23q0-7 6-10" fill="none" stroke="#f8eeff" stroke-width="3"/>
    <circle cx="38" cy="11" r="8" fill="#ff8758" stroke="#fff" stroke-width="2.5"/>`)
}

const coin='<circle cx="24" cy="25" r="20" fill="#ef8421" stroke="#93411d"/><circle cx="24" cy="22" r="18.5" fill="#ffbd12" stroke="#fff29a" stroke-width="3"/><path fill="#fff387" stroke="#ec8c12" d="m24 8 4 9 10 2-7 7 1 10-8-5-9 5 2-10-7-7 10-2z"/>'
const art={
 coin,go:'<path stroke="currentColor" stroke-width="7" d="m7 9 14 15L7 39m19-30 14 15-14 15"/>',
 cup:'<path fill="#ffb018" stroke="#aa491d" d="M14 7H4v7q0 12 15 12v-5Q9 21 9 12h5m20-5h10v7q0 12-15 12v-5q10 0 10-9h-5"/><path fill="#ffce2e" stroke="#9a4915" d="M12 4h24q1 22-9 24v7h8v6H13v-6h8v-7Q11 26 12 4Z"/><path fill="#ff9020" stroke="none" d="M30 5q1 18-7 23 14 0 12-23"/><path stroke="#fffbbe" d="M15 7h15M16 10l1 7" stroke-width="3"/><path d="M11 38h26v6H11z" fill="#e37520" stroke="#713222"/>',
 bolt:'<path fill="#ffb817" stroke="#9e4326" d="M24 3H40L29 18H42L13 46l6-20H6Z"/><path d="M25 5H36L25 20H37L17 39l6-16H10Z" fill="#fff566" stroke="none"/><path d="M16 20 26 8" stroke="#fff" stroke-width="3"/>',
 heart:'<path fill="#ff3e57" stroke="#962742" stroke-width="3" d="M24 43C-13 22 9-7 24 10 39-7 61 22 24 43Z"/><path d="M11 19q0-6 6-6" stroke="white" stroke-width="4"/>',
 shield:'<path fill="#17d3ec" stroke="#ffdf58" stroke-width="4" d="M24 4 43 11Q41 33 24 44 7 33 5 11Z"/><path d="M24 9v29q12-10 14-24Z" fill="#3174de" stroke="none"/>',
 mag:'<path d="M12 9v20a12 12 0 0 0 24 0V9" stroke="#e83936" stroke-width="10"/><path d="M12 8v6m24-6v6" stroke="#d8f4ff" stroke-width="10"/>',
 wing:'<path d="M4 24Q19 21 44 4L38 18 27 23l9-1-8 9-11 2 6 2-12 6Z" fill="white" stroke="#2679a3"/><path d="M7 25Q31 19 42 8" stroke="#fff157" stroke-width="4"/>',
 mail:'<path fill="#fff6d9" stroke="#b95f21" d="M3 10h42v29H3z"/><path stroke="#de9346" d="M3 38 24 21 45 38M3 10 24 28 45 10"/><circle cx="24" cy="26" r="5" fill="#fc4336" stroke="#cb3b24"/>',
 shirt:'<path fill="#0bd8d0" stroke="#12345a" d="M16 4 5 10 1 21l10 4 2-4v22h22V21l2 4 10-4-4-11-11-6Z"/><path d="M16 4q8 17 16 0M13 38h22M4 18l7 3m26 0 7-3" stroke="#fff4b1" stroke-width="4"/><path d="m15 11 9 9 9-9-4 1-5 4-5-4Z" fill="#ff7822" stroke="#ffb930"/>',
 book:'<rect x="8" y="7" width="32" height="37" rx="4" fill="#e88127" stroke="#783328"/><path d="M12 10h24v29H12Z" fill="#fff8e1" stroke="none"/><rect x="17" y="3" width="14" height="9" rx="3" fill="#27c8ee" stroke="#134876"/><path stroke="#0baf8b" stroke-width="3.3" d="m15 21 3 3 5-6m-8 13 3 3 5-6"/><path d="M26 22h6m-6 10h6" stroke="#375785"/>',
 help:'<path d="M14 16c0-13 21-13 21 0 0 8-11 8-11 14m0 8v1" stroke="currentColor" stroke-width="6"/>',
 sound:'<path fill="currentColor" stroke="currentColor" d="M5 17h8L24 8v32L13 31H5Z"/><path stroke="currentColor" stroke-width="4" d="M31 15q9 9 0 18m6-24q14 15 0 30"/>',
 mute:'<path fill="currentColor" stroke="currentColor" d="M5 17h8L24 8v32L13 31H5Z"/><path stroke="currentColor" stroke-width="4" d="m32 18 11 12m0-12L32 30"/>',
 pause:'<path d="M16 11v26m16-26v26" stroke="currentColor" stroke-width="8"/>',
 close:'<path d="M12 12 36 36M36 12 12 36" stroke="currentColor" stroke-width="6"/>',
 up:'<path d="M24 41V7M9 22 24 7l15 15" stroke="currentColor" stroke-width="6"/>'
}
export const icon=k=>'<svg class="ic '+k+'" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+art[k]+'</svg>'

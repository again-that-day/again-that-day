/* 미니게임에 쓰는 작은 그림 */
VN.icon = (() => {
  const S = 'stroke="#4b4a78" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const I = {
    bread: `<path d="M8 25c-3-1-4-9 1-12 4-3 18-4 23 0 4 3 3 11 0 12v7H8Z" fill="#efd3b4" ${S}/><path d="M14 17l3 4m3-5l3 4" fill="none" ${S}/>`,
    milk: `<path d="M13 14l4-6h7l4 6v20H13Z" fill="#f3d3e1" ${S}/><path d="M13 14h15M17 8v-3h7v3" fill="none" ${S}/><path d="M17 23c0-3 3-4 3.5-2 .5-2 3.5-1 3.5 2s-3.5 5-3.5 5-3.5-2-3.5-5Z" fill="#fffafd" ${S}/>`,
    jelly: `<path d="M9 12h22l-2 22H11Z" fill="#cfe0cf" ${S}/><path d="M9 12l2-4h18l2 4" fill="#e6f0e4" ${S}/><circle cx="17" cy="22" r="3" fill="#f3d3e1" ${S}/><circle cx="24" cy="26" r="3" fill="#f4e4b8" ${S}/>`,
    choco: `<path d="M11 8h18v26H11Z" fill="#c9aeb4" ${S}/><path d="M20 8v13M11 14.5h18M11 21h18" fill="none" ${S}/><path d="M10 21h20v14H10Z" fill="#a9b2d8" ${S}/>`,
    rice: `<path d="M20 7c4 4 13 18 12 23-.5 3-23.5 3-24 0-1-5 8-19 12-23Z" fill="#fffafd" ${S}/><path d="M15 23h10v9H15Z" fill="#6b6a94" ${S}/>`,
    icecream: `<path d="M13 19h14l-7 17Z" fill="#efd3b4" ${S}/><path d="M11 19c-2-7 4-12 9-12s11 5 9 12c-2 3-5 1-6 0-2 2-4 2-6 0-1 1-4 3-6 0Z" fill="#f3d3e1" ${S}/>`,
    pencil: `<path d="M8 32l2-7L27 8l5 5-17 17Z" fill="#f4e4b8" ${S}/><path d="M10 25l5 5M24 11l5 5" fill="none" ${S}/>`,
    eraser: `<path d="M8 25L22 11l10 9-13 13h-5Z" fill="#fffafd" ${S}/><path d="M15 18l10 9" fill="none" ${S}/><path d="M22 11l10 9-7 7-10-9Z" fill="#a9b2d8" ${S}/>`,
    book: `<path d="M9 8h20a2 2 0 0 1 2 2v22H11a2 2 0 0 1-2-2Z" fill="#c4bfe0" ${S}/><path d="M9 28h22M15 14h10" fill="none" ${S}/>`,
    cup: `<path d="M9 14h18v13a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6Z" fill="#fffafd" ${S}/><path d="M27 17h3a4 4 0 0 1 0 9h-3M14 9c0-2 2-2 2-4M21 9c0-2 2-2 2-4" fill="none" ${S}/>`,
    key: `<circle cx="14" cy="14" r="6" fill="#f4e4b8" ${S}/><path d="M18 18l13 13m-4-4l-3 3m-1-7l-3 3" fill="none" ${S}/>`,
    clock: `<circle cx="20" cy="21" r="12" fill="#fffafd" ${S}/><path d="M20 14v7l5 3M12 9l-3 3m19-3l3 3" fill="none" ${S}/>`,
    memo: `<path d="M9 9h22v15l-7 7H9Z" fill="#f4e4b8" ${S}/><path d="M31 24h-7v7M14 15h12M14 20h8" fill="none" ${S}/>`,
    glasses: `<circle cx="12.5" cy="21" r="6" fill="#dfe8f6" ${S}/><circle cx="27.5" cy="21" r="6" fill="#dfe8f6" ${S}/><path d="M18.5 20c1-1 2-1 3 0M6.5 20L5 14m28.5 6L35 14" fill="none" ${S}/>`,
    phones: `<path d="M9 24v-4a11 11 0 0 1 22 0v4" fill="none" ${S}/><path d="M7 23h5v10H7ZM28 23h5v10h-5Z" fill="#f3d3e1" ${S}/>`,
    leaf: `<path d="M20 34V20M20 27c-8 0-10-6-10-11 7 0 10 4 10 11ZM20 23c0-7 4-11 11-11 0 7-3 11-11 11Z" fill="#cfe0cf" ${S}/>`,
    foot: '<path d="M20 5c5 0 7 5 6 11-.7 4-2.5 6-6 6s-5.5-2-6-6C13 10 15 5 20 5Z"/><path d="M15 26c3 1 7 1 10 0 1 5-1 9-5 9s-6-4-5-9Z"/>',
    gift: `<path d="M8 17h24v16H8Z" fill="#f3d3e1" ${S}/><path d="M6 12h28v6H6Z" fill="#fffafd" ${S}/><path d="M20 12v21M20 12c-7 0-8-6-4-6 3 0 4 6 4 6Zm0 0c7 0 8-6 4-6-3 0-4 6-4 6Z" fill="none" ${S}/>`,
  };

  return (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 40 40" aria-hidden="true">${I[name] || ''}</svg>`;
})();

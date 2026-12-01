// Dados das 14 categorias, miniaturas SVG, 10 poses iniciais, tabela de cores e Galeria de OCs

const SHAPE_TIPS = {
  faceShape: {
    round: '⚪ Rosto Redondo: Bonzinho, amigável e fofo',
    square: '⬜ Rosto Quadrado: Forte, corajoso e protetor',
    triangle: '🔺 Rosto Triangular: Vilão, esperto ou misterioso',
    cat: '🐱 Rosto Gatinho: Travesso, ágil e carismático'
  },
  bodyShape: {
    round: '🔵 Corpo Arredondado: Gentil, calmo e acolhedor',
    square: '🟦 Corpo Quadrado: Robusto, heróico e confiável',
    triangle: '🔻 Corpo Triangular: Rápido, astuto e cheio de energia'
  }
};

const CATEGORIES = [
  {
    id: 'bodyShape',
    name: 'Corpo',
    icon: '🧍',
    defaultColor: '#f4f4f8',
    options: [
      { id: 'round', name: 'Chibi Fofo', tip: 'Bonzinho', thumb: '<circle cx="22" cy="14" r="6" fill="#e2e8f0"/><path d="M15,21 Q22,19 29,21 Q31,32 27,36 L17,36 Q13,32 15,21 Z" fill="#cbd5e1"/>' },
      { id: 'square', name: 'Forte', tip: 'Herói', thumb: '<rect x="16" y="8" width="12" height="11" rx="3" fill="#e2e8f0"/><rect x="13" y="21" width="18" height="15" rx="3" fill="#cbd5e1"/>' },
      { id: 'triangle', name: 'Ágil', tip: 'Vilão', thumb: '<polygon points="16,9 28,9 22,19" fill="#e2e8f0"/><polygon points="12,21 32,21 26,36 18,36" fill="#cbd5e1"/>' }
    ]
  },
  {
    id: 'faceShape',
    name: 'Rosto',
    icon: '😊',
    defaultColor: '#f4f4f8',
    options: [
      { id: 'round', name: 'Redondo', tip: 'Bonzinho', thumb: '<circle cx="22" cy="22" r="14" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>' },
      { id: 'square', name: 'Quadrado', tip: 'Forte', thumb: '<rect x="9" y="9" width="26" height="25" rx="7" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>' },
      { id: 'triangle', name: 'Triangular', tip: 'Vilão', thumb: '<path d="M8,13 Q22,8 36,13 L26,35 Q22,38 18,35 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/>' },
      { id: 'cat', name: 'Gatinho', tip: 'Travesso', thumb: '<path d="M8,22 Q8,10 22,10 Q36,10 36,22 Q36,33 22,35 Q8,33 8,22 Z" fill="#f1f5f9" stroke="#475569" stroke-width="2"/><circle cx="15" cy="22" r="2" fill="#475569"/><circle cx="29" cy="22" r="2" fill="#475569"/>' }
    ]
  },
  {
    id: 'eyes',
    name: 'Olhos',
    icon: '👀',
    defaultColor: '#0f111a',
    options: [
      { id: 'classic', name: 'Clássicos', tip: 'Bonzinho', thumb: '<ellipse cx="15" cy="22" rx="5.5" ry="7" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><ellipse cx="15" cy="22" rx="4" ry="5.5" fill="#0f172a"/><ellipse cx="29" cy="22" rx="5.5" ry="7" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><ellipse cx="29" cy="22" rx="4" ry="5.5" fill="#0f172a"/>' },
      { id: 'chill', name: 'Calmos', thumb: '<ellipse cx="15" cy="23" rx="5" ry="5.5" fill="#0f172a"/><rect x="9" y="16" width="12" height="5" fill="#94a3b8"/><ellipse cx="29" cy="23" rx="5" ry="5.5" fill="#0f172a"/><rect x="23" y="16" width="12" height="5" fill="#94a3b8"/>' },
      { id: 'sleepy', name: 'Sonolentos', thumb: '<path d="M10,21 Q15,26 20,21" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/><path d="M24,21 Q29,26 34,21" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/>' },
      { id: 'stars', name: 'Estrelas', thumb: '<circle cx="15" cy="22" r="6" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/><polygon points="15,17 16.5,20.5 20,20.5 17,22.8 18,26 15,24 12,26 13,22.8 10,20.5 13.5,20.5" fill="#fff"/><circle cx="29" cy="22" r="6" fill="#0f172a" stroke="#e2e8f0" stroke-width="1.5"/><polygon points="29,17 30.5,20.5 34,20.5 31,22.8 32,26 29,24 26,26 27,22.8 24,20.5 27.5,20.5" fill="#fff"/>' },
      { id: 'sharp', name: 'Vilão', tip: 'Afiado', thumb: '<polygon points="9,16 20,22 11,26" fill="#e2e8f0"/><polygon points="35,16 24,22 33,26" fill="#e2e8f0"/>' },
      { id: 'wink', name: 'Piscando', thumb: '<ellipse cx="15" cy="22" rx="4.5" ry="6" fill="#e2e8f0"/><path d="M24,22 Q29,17 34,22" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/>' },
      { id: 'drawnArchUp', name: 'Curioso', tip: 'Seu desenho', thumb: '<path d="M9,28 Q9,14 15,14 Q21,14 21,28 Z" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><path d="M12,28 Q12,17 16.5,17 Q20.5,17 20.5,28 Z" fill="#64748b"/><circle cx="13" cy="26" r="1.8" fill="#0f172a"/><path d="M23,28 Q23,14 29,14 Q35,14 35,28 Z" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><path d="M26,28 Q26,17 30.5,17 Q34.5,17 34.5,28 Z" fill="#64748b"/><circle cx="27" cy="26" r="1.8" fill="#0f172a"/>' },
      { id: 'drawnChevron', name: 'Empolgado', tip: 'Seu desenho', thumb: '<path d="M10,16 L19,21 L10,26" fill="none" stroke="#e2e8f0" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="14.5" cy="29.5" rx="2.5" ry="1.2" fill="#e2e8f0"/><path d="M34,16 L25,21 L34,26" fill="none" stroke="#e2e8f0" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="29.5" cy="29.5" rx="2.5" ry="1.2" fill="#e2e8f0"/>' },
      { id: 'drawnArchDown', name: 'Descolado', tip: 'Seu desenho', thumb: '<path d="M9,15 L21,15 Q21,29 15,29 Q9,29 9,15 Z" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><circle cx="16" cy="22" r="4.5" fill="#64748b"/><circle cx="12.5" cy="25.5" r="1.8" fill="#0f172a"/><path d="M23,15 L35,15 Q35,29 29,29 Q23,29 23,15 Z" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><circle cx="30" cy="22" r="4.5" fill="#64748b"/><circle cx="26.5" cy="25.5" r="1.8" fill="#0f172a"/>' }
    ]
  },
  {
    id: 'nose',
    name: 'Nariz',
    icon: '👃',
    defaultColor: '#1e293b',
    options: [
      { id: 'none', name: 'Sem Nariz', thumb: '<line x1="12" y1="32" x2="32" y2="12" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>' },
      { id: 'dot', name: 'Pontinho', thumb: '<circle cx="22" cy="22" r="3.5" fill="#e2e8f0"/>' },
      { id: 'triangle', name: 'Triângulo', thumb: '<polygon points="22,16 16,27 28,27" fill="#e2e8f0"/>' },
      { id: 'button', name: 'Botão', thumb: '<ellipse cx="22" cy="22" rx="5.5" ry="4" fill="#e2e8f0"/>' },
      { id: 'sharp', name: 'Pontudo', thumb: '<path d="M21,13 L26,26 L18,26" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linejoin="round"/>' }
    ]
  },
  {
    id: 'mouth',
    name: 'Boca',
    icon: '👄',
    defaultColor: '#11131c',
    options: [
      { id: 'smile', name: 'Sorriso', thumb: '<path d="M13,20 Q22,29 31,20" fill="none" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>' },
      { id: 'flat', name: 'Sério', thumb: '<line x1="14" y1="22" x2="30" y2="22" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>' },
      { id: 'cat', name: 'Ondinha', thumb: '<path d="M11,22 Q16.5,27 22,21 Q27.5,27 33,22" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/>' },
      { id: 'smirk', name: 'Vilão', thumb: '<path d="M13,24 Q24,25 32,17" fill="none" stroke="#e2e8f0" stroke-width="2.6" stroke-linecap="round"/>' },
      { id: 'open', name: 'Surpreso', thumb: '<ellipse cx="22" cy="22" rx="5" ry="6.5" fill="#e2e8f0"/>' },
      { id: 'fang', name: 'Presinha', thumb: '<path d="M13,20 Q22,28 31,20" fill="none" stroke="#e2e8f0" stroke-width="2.4" stroke-linecap="round"/><polygon points="25,23 27,28 29,22" fill="#fff"/>' }
    ]
  },
  {
    id: 'accFace',
    name: 'Acess. Rosto',
    icon: '👓',
    defaultColor: '#22d3ee',
    options: [
      { id: 'none', name: 'Nenhum', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'roundGlasses', name: 'Óculos', thumb: '<circle cx="14" cy="22" r="6" fill="none" stroke="#e2e8f0" stroke-width="2"/><circle cx="30" cy="22" r="6" fill="none" stroke="#e2e8f0" stroke-width="2"/><line x1="20" y1="22" x2="24" y2="22" stroke="#e2e8f0" stroke-width="2"/>' },
      { id: 'shades', name: 'Escuros', thumb: '<rect x="7" y="17" width="13" height="9" rx="2.5" fill="#e2e8f0"/><rect x="24" y="17" width="13" height="9" rx="2.5" fill="#e2e8f0"/><line x1="20" y1="20" x2="24" y2="20" stroke="#e2e8f0" stroke-width="2"/>' },
      { id: 'blush', name: 'Sardas/Corado', thumb: '<circle cx="12" cy="23" r="4" fill="#fb7185" opacity="0.75"/><circle cx="32" cy="23" r="4" fill="#fb7185" opacity="0.75"/>' },
      { id: 'scar', name: 'Cicatriz', thumb: '<path d="M18,12 L24,20 L19,24 L25,33" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round"/>' },
      { id: 'bandaid', name: 'Curativo', thumb: '<rect x="12" y="17" width="20" height="9" rx="4" transform="rotate(-15 22 22)" fill="#fde68a" stroke="#d97706" stroke-width="1.5"/>' }
    ]
  },
  {
    id: 'accNose',
    name: 'Piercing Nariz',
    icon: '💍',
    defaultColor: '#e2e8f0',
    options: [
      { id: 'none', name: 'Nenhum', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'ring', name: 'Argola', thumb: '<circle cx="22" cy="22" r="7" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>' },
      { id: 'septum', name: 'Septo', thumb: '<path d="M14,20 A8,8 0 0,0 30,20" fill="none" stroke="#e2e8f0" stroke-width="2.8" stroke-linecap="round"/><circle cx="14" cy="20" r="2" fill="#e2e8f0"/><circle cx="30" cy="20" r="2" fill="#e2e8f0"/>' },
      { id: 'stud', name: 'Ponto Luz', thumb: '<circle cx="22" cy="22" r="4.5" fill="#22d3ee"/><circle cx="20.5" cy="20.5" r="1.5" fill="#fff"/>' }
    ]
  },
  {
    id: 'accMouth',
    name: 'Acess. Boca',
    icon: '😷',
    defaultColor: '#1e293b',
    options: [
      { id: 'none', name: 'Nenhum', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'mask', name: 'Máscara', thumb: '<path d="M9,16 L35,16 L32,31 Q22,35 12,31 Z" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>' },
      { id: 'beard', name: 'Barba', thumb: '<path d="M10,16 Q22,20 34,16 Q34,34 22,37 Q10,34 10,16 Z" fill="#94a3b8"/>' },
      { id: 'mustache', name: 'Bigode', thumb: '<path d="M9,23 Q15,16 22,22 Q29,16 35,23 Q29,28 22,24 Q15,28 9,23 Z" fill="#cbd5e1"/>' },
      { id: 'fakeBeard', name: 'Barba Falsa', thumb: '<path d="M11,17 Q22,21 33,17 L29,34 L22,30 L15,34 Z" fill="#e2e8f0" stroke="#64748b" stroke-width="1.5"/>' }
    ]
  },
  {
    id: 'accEars',
    name: 'Orelhas',
    icon: '👂',
    defaultColor: '#e2e8f0',
    options: [
      { id: 'none', name: 'Limpo', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'hoops', name: 'Argolas', thumb: '<circle cx="22" cy="18" r="6" fill="#94a3b8"/><circle cx="22" cy="28" r="5" fill="none" stroke="#facc15" stroke-width="2.5"/>' },
      { id: 'piercings', name: 'Piercings', thumb: '<circle cx="22" cy="20" r="7" fill="#94a3b8"/><circle cx="17" cy="16" r="2" fill="#22d3ee"/><circle cx="16" cy="22" r="2" fill="#22d3ee"/>' },
      { id: 'catEars', name: 'Orelha Gato', thumb: '<polygon points="9,30 13,11 21,24" fill="#cbd5e1"/><polygon points="35,30 31,11 23,24" fill="#cbd5e1"/>' },
      { id: 'catHoops', name: 'Gato+Brinco', thumb: '<polygon points="9,30 13,11 21,24" fill="#cbd5e1"/><polygon points="35,30 31,11 23,24" fill="#cbd5e1"/><circle cx="12" cy="18" r="3" fill="none" stroke="#facc15" stroke-width="2"/>' }
    ]
  },
  {
    id: 'accHead',
    name: 'Cabeça',
    icon: '🎩',
    defaultColor: '#334155',
    options: [
      { id: 'none', name: 'Nenhum', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'tophat', name: 'Cartola', thumb: '<rect x="13" y="10" width="18" height="16" rx="2" fill="#cbd5e1"/><ellipse cx="22" cy="27" rx="15" ry="4" fill="#94a3b8"/>' },
      { id: 'headphones', name: 'Fones', thumb: '<path d="M11,25 A11,11 0 0,1 33,25" fill="none" stroke="#cbd5e1" stroke-width="3.5"/><rect x="8" y="21" width="5" height="11" rx="2.5" fill="#a78bfa"/><rect x="31" y="21" width="5" height="11" rx="2.5" fill="#a78bfa"/>' },
      { id: 'starClip', name: 'Presilha ★', thumb: '<polygon points="22,8 25.5,17 35,17 27.5,23 30.5,32 22,26.5 13.5,32 16.5,23 9,17 18.5,17" fill="#fde047"/>' },
      { id: 'bow', name: 'Laço Fofo', thumb: '<polygon points="22,22 9,13 9,31" fill="#c4b5fd"/><polygon points="22,22 35,13 35,31" fill="#c4b5fd"/><circle cx="22" cy="22" r="3.5" fill="#a78bfa"/>' },
      { id: 'cap', name: 'Boné', thumb: '<path d="M10,25 A12,11 0 0,1 34,25 Z" fill="#cbd5e1"/><rect x="20" y="22" width="17" height="4" rx="2" fill="#94a3b8"/>' },
      { id: 'crown', name: 'Coroa/Tiara', thumb: '<polygon points="10,30 12,14 18,22 22,12 26,22 32,14 34,30" fill="#fde047"/>' },
      { id: 'wizard', name: 'Mago', thumb: '<ellipse cx="22" cy="30" rx="16" ry="4" fill="#a78bfa"/><polygon points="13,29 22,8 31,29" fill="#8b5cf6"/>' },
      { id: 'beanie', name: 'Touca', thumb: '<path d="M11,26 A11,13 0 0,1 33,26 Z" fill="#cbd5e1"/><rect x="9" y="25" width="26" height="6" rx="3" fill="#94a3b8"/>' },
      { id: 'flowerCrown', name: 'Coroa Flores', thumb: '<path d="M10,26 Q22,22 34,26" fill="none" stroke="#4ade80" stroke-width="3"/><circle cx="13" cy="24" r="4" fill="#f472b6"/><circle cx="22" cy="22" r="4.5" fill="#fde047"/><circle cx="31" cy="24" r="4" fill="#a78bfa"/>' },
      { id: 'antennas', name: 'Antenas TV', thumb: '<line x1="18" y1="30" x2="12" y2="12" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/><line x1="26" y1="30" x2="32" y2="12" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="#4ade80"/><circle cx="32" cy="12" r="3" fill="#4ade80"/>' }
    ]
  },
  {
    id: 'accGeneral',
    name: 'Acess. Gerais',
    icon: '🧣',
    defaultColor: '#6366f1',
    options: [
      { id: 'none', name: 'Nenhum', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'scarf', name: 'Cachecol', thumb: '<rect x="10" y="13" width="24" height="8" rx="4" fill="#cbd5e1"/><rect x="24" y="18" width="7" height="16" rx="3" fill="#94a3b8"/>' },
      { id: 'bowtie', name: 'Gravata', thumb: '<polygon points="22,22 10,14 10,30" fill="#cbd5e1"/><polygon points="22,22 34,14 34,30" fill="#cbd5e1"/><circle cx="22" cy="22" r="3.5" fill="#94a3b8"/>' },
      { id: 'gloves', name: 'Luvas', thumb: '<rect x="13" y="13" width="18" height="20" rx="7" fill="#cbd5e1"/><rect x="9" y="20" width="6" height="8" rx="3" fill="#94a3b8"/>' },
      { id: 'bracelets', name: 'Pulseiras', thumb: '<ellipse cx="22" cy="18" rx="10" ry="4" fill="none" stroke="#22d3ee" stroke-width="3"/><ellipse cx="22" cy="26" rx="10" ry="4" fill="none" stroke="#a78bfa" stroke-width="3"/>' },
      { id: 'wings', name: 'Asinhas', thumb: '<path d="M20,22 Q9,10 8,22 Q9,32 20,26" fill="#e2e8f0"/><path d="M24,22 Q35,10 36,22 Q35,32 24,26" fill="#e2e8f0"/>' },
      { id: 'cape', name: 'Capa', thumb: '<path d="M16,12 L28,12 L35,35 L9,35 Z" fill="#a78bfa"/><line x1="15" y1="12" x2="29" y2="12" stroke="#facc15" stroke-width="2.5"/>' }
    ]
  },
  {
    id: 'top',
    name: 'Camisa',
    icon: '👕',
    defaultColor: '#3b82f6',
    options: [
      { id: 'none', name: 'Sem Roupa', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'tshirt', name: 'Camiseta', thumb: '<path d="M14,12 L30,12 L36,19 L31,23 L29,20 L29,34 L15,34 L15,20 L13,23 L8,19 Z" fill="#cbd5e1"/>' },
      { id: 'hoodie', name: 'Moletom', thumb: '<path d="M14,12 L30,12 L36,24 L31,26 L29,21 L29,34 L15,34 L15,21 L13,26 L8,24 Z" fill="#cbd5e1"/><rect x="17" y="25" width="10" height="6" rx="2" fill="#64748b"/>' },
      { id: 'jacket', name: 'Jaqueta', thumb: '<path d="M14,12 L30,12 L35,22 L30,24 L29,34 L15,34 L14,24 L9,22 Z" fill="#cbd5e1"/><line x1="22" y1="12" x2="22" y2="34" stroke="#334155" stroke-width="2"/>' },
      { id: 'vest', name: 'Colete', thumb: '<path d="M15,12 L29,12 L30,34 L14,34 Z" fill="#cbd5e1"/><polygon points="22,12 18,22 26,22" fill="#334155"/>' },
      { id: 'striped', name: 'Listrada', thumb: '<path d="M14,12 L30,12 L36,19 L31,23 L29,20 L29,34 L15,34 L15,20 L13,23 L8,19 Z" fill="#cbd5e1"/><line x1="15" y1="19" x2="29" y2="19" stroke="#1e293b" stroke-width="2.5"/><line x1="15" y1="26" x2="29" y2="26" stroke="#1e293b" stroke-width="2.5"/>' }
    ]
  },
  {
    id: 'bottom',
    name: 'Calça/Berm.',
    icon: '👖',
    defaultColor: '#1e293b',
    options: [
      { id: 'none', name: 'Base Limpa', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'pants', name: 'Calça', thumb: '<path d="M13,10 L31,10 L33,34 L24,34 L22,20 L20,34 L11,34 Z" fill="#cbd5e1"/>' },
      { id: 'shorts', name: 'Bermuda', thumb: '<path d="M13,12 L31,12 L33,26 L24,26 L22,20 L20,26 L11,26 Z" fill="#cbd5e1"/>' },
      { id: 'skirt', name: 'Saia/Larga', thumb: '<polygon points="14,12 30,12 36,30 8,30" fill="#cbd5e1"/>' },
      { id: 'stripedPants', name: 'Listrada', thumb: '<path d="M13,10 L31,10 L33,34 L24,34 L22,20 L20,34 L11,34 Z" fill="#cbd5e1"/><line x1="12" y1="22" x2="21" y2="22" stroke="#1e293b" stroke-width="2.5"/><line x1="23" y1="22" x2="32" y2="22" stroke="#1e293b" stroke-width="2.5"/>' }
    ]
  },
  {
    id: 'shoes',
    name: 'Sapatos',
    icon: '👟',
    defaultColor: '#22d3ee',
    options: [
      { id: 'none', name: 'Pezinho Base', thumb: '<circle cx="22" cy="22" r="10" fill="none" stroke="#475569" stroke-width="2"/><line x1="15" y1="29" x2="29" y2="15" stroke="#475569" stroke-width="2"/>' },
      { id: 'sneakers', name: 'Tênis', thumb: '<path d="M10,25 Q10,16 18,16 L24,20 L34,22 Q36,28 32,29 L10,29 Z" fill="#cbd5e1"/><rect x="10" y="27" width="24" height="3" rx="1.5" fill="#fff"/>' },
      { id: 'boots', name: 'Botas', thumb: '<path d="M12,11 L23,11 L23,21 L33,23 Q35,29 31,30 L12,30 Z" fill="#cbd5e1"/>' },
      { id: 'sandals', name: 'Sandálias', thumb: '<rect x="10" y="26" width="24" height="4" rx="2" fill="#cbd5e1"/><path d="M14,26 Q22,18 30,26" fill="none" stroke="#94a3b8" stroke-width="2.5"/>' }
    ]
  }
];

const POSES = [
  { id: 'idle', name: '1. Parado (Clássico)', icon: '🧍', desc: 'De pé, pronto para a aventura' },
  { id: 'wave', name: '2. Acenando (Oi!)', icon: '👋', desc: 'Dando um oi amigável' },
  { id: 'hero', name: '3. Herói', icon: '🦸', desc: 'Mãos na cintura com confiança' },
  { id: 'jump', name: '4. Pulando de Alegria', icon: '🤩', desc: 'No ar comemorando' },
  { id: 'run', name: '5. Correndo', icon: '🏃', desc: 'Em alta velocidade' },
  { id: 'cool', name: '6. Descolado', icon: '😎', desc: 'Braços cruzados' },
  { id: 'villain', name: '7. Vilão', icon: '😈', desc: 'Pose ameaçadora de vilão' },
  { id: 'think', name: '8. Pensando', icon: '🤔', desc: 'Mão no queixo tendo uma ideia' },
  { id: 'dance', name: '9. Dançando', icon: '🕺', desc: 'No ritmo da música' },
  { id: 'victory', name: '10. Vitória!', icon: '🙌', desc: 'Braços para o alto!' }
];

const SWATCHES = [
  '#f4f4f8', '#cbd5e1', '#64748b', '#1b1d28', '#0a0a10', '#ffdbac', '#e0ac69', '#8d5524',
  '#ffffff', '#a5f3fc', '#22d3ee', '#3b82f6', '#6366f1', '#a78bfa', '#c084fc', '#f472b6',
  '#fb7185', '#ef4444', '#f97316', '#facc15', '#4ade80', '#10b981', '#14b8a6', '#1e293b'
];

const DEFAULT_PARTS = {
  bodyShape: 'round',
  faceShape: 'round',
  eyes: 'classic',
  nose: 'none',
  mouth: 'smile',
  accFace: 'none',
  accNose: 'none',
  accMouth: 'none',
  accEars: 'none',
  accHead: 'none',
  accGeneral: 'none',
  top: 'none',
  bottom: 'none',
  shoes: 'none'
};

const DEFAULT_COLORS = {
  bodyShape: '#f4f4f8',
  faceShape: '#f4f4f8',
  eyes: '#0f111a',
  nose: '#1e293b',
  mouth: '#11131c',
  accFace: '#22d3ee',
  accNose: '#e2e8f0',
  accMouth: '#1e293b',
  accEars: '#e2e8f0',
  accHead: '#334155',
  accGeneral: '#6366f1',
  top: '#3b82f6',
  bottom: '#1e293b',
  shoes: '#22d3ee'
};

const STARTER_GALLERY = [
  {
    id: 'oc-classic',
    name: 'Toon Clássico',
    likes: 128,
    pose: 'idle',
    parts: { ...DEFAULT_PARTS },
    colors: { ...DEFAULT_COLORS }
  },
  {
    id: 'oc-gigi',
    name: 'Gigi Estrela',
    likes: 118,
    pose: 'wave',
    parts: { ...DEFAULT_PARTS, eyes: 'drawnChevron', accHead: 'beanie', accFace: 'blush', top: 'hoodie', shoes: 'sneakers' },
    colors: { ...DEFAULT_COLORS, bodyShape: '#ef4444', faceShape: '#ef4444', accHead: '#a5f3fc', top: '#7dd3fc', shoes: '#ef4444' }
  },
  {
    id: 'oc-origami',
    name: 'Gato Origami',
    likes: 104,
    pose: 'hero',
    parts: { ...DEFAULT_PARTS, faceShape: 'square', eyes: 'drawnArchUp', mouth: 'fang', accEars: 'catEars', top: 'tshirt', shoes: 'sandals' },
    colors: { ...DEFAULT_COLORS, bodyShape: '#fde68a', faceShape: '#fde68a', accEars: '#fde68a', top: '#ffffff', shoes: '#fb7185' }
  },
  {
    id: 'oc-detective',
    name: 'Detetive Lupa',
    likes: 95,
    pose: 'think',
    parts: { ...DEFAULT_PARTS, eyes: 'drawnArchDown', mouth: 'flat', accGeneral: 'bowtie', top: 'vest', bottom: 'pants', shoes: 'boots' },
    colors: { ...DEFAULT_COLORS, bodyShape: '#64748b', faceShape: '#f4f4f8', accGeneral: '#6366f1', top: '#334155', bottom: '#475569', shoes: '#1e293b' }
  },
  {
    id: 'oc-butterfly',
    name: 'Borboleta Pastel',
    likes: 88,
    pose: 'dance',
    parts: { ...DEFAULT_PARTS, eyes: 'stars', accHead: 'flowerCrown', accGeneral: 'wings', accFace: 'blush', top: 'tshirt', bottom: 'skirt' },
    colors: { ...DEFAULT_COLORS, bodyShape: '#c4b5fd', faceShape: '#c4b5fd', accHead: '#f472b6', accGeneral: '#a5f3fc', top: '#a78bfa', bottom: '#f472b6' }
  },
  {
    id: 'oc-villain',
    name: 'Vilão da Capa',
    likes: 79,
    pose: 'villain',
    parts: { ...DEFAULT_PARTS, bodyShape: 'triangle', faceShape: 'triangle', eyes: 'sharp', nose: 'triangle', mouth: 'smirk', accFace: 'scar', accGeneral: 'cape', top: 'striped', bottom: 'stripedPants' },
    colors: { ...DEFAULT_COLORS, bodyShape: '#1e293b', faceShape: '#1e293b', eyes: '#22d3ee', mouth: '#22d3ee', accGeneral: '#a78bfa', top: '#334155', bottom: '#0f172a' }
  }
];

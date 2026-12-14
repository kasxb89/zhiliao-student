import type { ReactNode } from 'react';
import type { SceneProps } from '../types';
import './SubjectScene.css';

const navy = '#193c49';
const mint = '#24a98e';
const coral = '#ec967e';

function Pill({ x, y, width = 100, children, active = false }: { x: number; y: number; width?: number; children: ReactNode; active?: boolean }) {
  return <g transform={`translate(${x} ${y})`}><rect width={width} height="30" rx="15" fill={active ? '#193c49' : '#ffffff'} fillOpacity={active ? 1 : .9} stroke={active ? '#193c49' : '#dce9e6'} /><text x={width / 2} y="20" textAnchor="middle" fontSize="12" fontWeight="600" fill={active ? '#fff' : navy}>{children}</text></g>;
}

function Frame({ children, label, playing }: { children: ReactNode; label: string; playing: boolean }) {
  return <svg className={`ss-scene ${playing ? '' : 'ss-paused'}`} viewBox="0 0 800 450" role="img" aria-label={label}>
    <defs>
      <linearGradient id="ss-mountain" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#85b8ad" /><stop offset="1" stopColor="#286f70" /></linearGradient>
      <linearGradient id="ss-water" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#d5f7f2" /><stop offset=".5" stopColor="#fff" /><stop offset="1" stopColor="#83d9d6" /></linearGradient>
      <linearGradient id="ss-leaf" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#77c99d" /><stop offset="1" stopColor="#259c7d" /></linearGradient>
      <radialGradient id="ss-sun"><stop stopColor="#f9e4ad" stopOpacity=".6" /><stop offset="1" stopColor="#f9e4ad" stopOpacity="0" /></radialGradient>
      <pattern id="ss-grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M34 0H0V34" fill="none" stroke="#d9e8e4" strokeWidth=".7" opacity=".45" /></pattern>
      <marker id="ss-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={mint} /></marker>
      <marker id="ss-coral-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill={coral} /></marker>
    </defs>
    {children}
  </svg>;
}

function ChineseScene({ step, parameter, playing }: SceneProps) {
  const verses = ['日照香炉生紫烟', '遥看瀑布挂前川', '飞流直下三千尺', '疑是银河落九天'];
  return <Frame label="望庐山瀑布意境图：阳光、香炉峰、紫烟和瀑布随诗句逐步呈现" playing={playing}>
    <ellipse cx="264" cy="368" rx="230" ry="35" fill="#d6e8df" opacity=".6" />
    <circle cx="359" cy="100" r="91" fill="url(#ss-sun)" />
    <circle cx="359" cy="100" r="34" fill="#f3cc86" opacity={step === 0 ? 1 : .65} />
    <path d="M47 334L169 134L288 337Z" fill="#bcd8cc" /><path d="M147 344L290 75L447 345Z" fill="url(#ss-mountain)" />
    <path d="M290 75L261 131L288 122L302 140L319 130Z" fill="#d4e8da" />
    <path d="M320 137L392 280L431 344H323L282 246Z" fill="#2c7473" opacity=".6" />
    <g className="ss-cloud" opacity={step === 0 ? .85 : .5}>
      <path d="M163 147C137 129 167 108 189 118C199 86 245 90 251 115C274 109 299 123 285 144C253 157 199 160 163 147Z" fill="#b9a6d0" />
      <path d="M222 173C192 159 216 143 238 149C251 131 281 135 285 151C313 144 332 165 312 178Z" fill="#cec0de" />
    </g>
    <path d="M307 143C303 194 310 245 290 322L320 334C337 245 325 189 329 143Z" fill="url(#ss-water)" />
    <g className="ss-falling" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".8"><path d="M316 163L316 187M319 210L318 240M308 265L302 294" /><path d="M326 183L326 205M310 227L310 252" /></g>
    <path d="M287 331C268 322 257 332 269 341C228 335 223 359 267 360C289 377 340 370 350 355C378 343 350 326 331 336Z" fill="#c0e7df" />
    <path d="M299 353C338 369 260 382 209 384C164 386 145 393 141 408H430C426 381 344 379 330 365" fill="#b9ddd7" opacity=".8" />
    <g stroke="#fff" strokeWidth="2" opacity=".75"><path d="M279 349Q308 356 337 347M252 357Q282 365 306 360M194 393Q247 382 290 391" fill="none" /></g>
    {step === 0 && <><Pill x={57} y={91} width={92} active>紫烟 · 色彩</Pill><path d="M148 110L187 129" stroke="#aa90bf" strokeDasharray="4 4" /></>}
    {step === 1 && <><Pill x={52} y={207} width={120} active>一个“挂”字</Pill><path d="M170 220L303 214" stroke={mint} strokeDasharray="4 4" /><circle cx="313" cy="214" r="8" fill="none" stroke={mint} /></>}
    {step >= 2 && <><path d="M359 152V321" stroke={coral} strokeWidth="1.5" strokeDasharray="4 5" /><path d="M353 152H365M353 321H365" stroke={coral} /><Pill x={370} y={222} width={82} active>{step === 2 ? '夸张之美' : '想象之美'}</Pill></>}
    {step === 3 && <path className="ss-star-trail" d="M300 111C341 45 388 42 429 66" fill="none" stroke="#b9a6d0" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />}
    <g transform="translate(490 61)">
      <text x="0" y="0" fontSize="12" letterSpacing="3" fill="#729188">唐 · 李白</text>
      {verses.map((verse, index) => <g key={verse} transform={`translate(0 ${index * 65 + 26})`}>
        <rect x="-15" y="-22" width="284" height="48" rx="12" fill={step === index ? '#fff' : 'transparent'} stroke={step === index ? '#dbe9e4' : 'transparent'} />
        <circle cx="-3" cy="1" r="3" fill={step === index ? mint : '#ccdcd6'} />
        <text x="13" y="7" fontSize="24" className="ss-poem" fill={step === index ? navy : '#8da59c'} fontWeight={step === index ? 600 : 400}>{verse}</text>
      </g>)}
      <text x="0" y="311" fill="#658379" fontSize="12">{['光与色，让香炉峰有了仙境之感', '远远望去，瀑布像挂在山前的白练', '“三千尺”极言瀑布的高，不是实测', '由眼前瀑布，联想到天上的银河'][Math.min(step, 3)]}</text>
    </g>
    <Pill x={55} y={396} width={98}>意象 × 想象</Pill>
    <text x="753" y="421" textAnchor="end" fill="#8aa097" fontSize="10">意境示意 · 阅读节奏 {Math.round(parameter)}</text>
  </Frame>;
}

function Child({ x, y, shirt, holding = false }: { x: number; y: number; shirt: string; holding?: boolean }) {
  return <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="108" rx="28" ry="8" fill="#bdd2c5" opacity=".4" />
    <path d="M-11 62L-14 100M10 63L18 100" stroke="#254c53" strokeWidth="10" strokeLinecap="round" />
    <path d="M-16 32Q0 20 16 32L20 65Q0 72-20 65Z" fill={shirt} />
    <path d={holding ? 'M-15 35L-31 19L-21 0M15 35L28 12L18 -3' : 'M-15 37L-27 58M15 37L25 57'} stroke="#d8a381" strokeWidth="8" fill="none" strokeLinecap="round" />
    <circle cx="0" cy="10" r="20" fill="#e6b68f" />
    <path d="M-20 7C-24-19 20-20 20 5L14 0L9-7Q-7 2-20 7" fill="#37565a" />
    <circle cx="-6" cy="11" r="1.5" fill="#37565a" /><circle cx="7" cy="11" r="1.5" fill="#37565a" /><path d="M-4 19Q1 22 6 18" stroke="#b87368" fill="none" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M-15 103H-4M14 103H27" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
  </g>;
}

function EnglishScene({ step, parameter, playing }: SceneProps) {
  const count = Math.max(1, Math.min(3, Math.round(parameter)));
  const single = count === 1;
  const segments = [single ? 'The child' : 'The children', single ? 'is' : 'are', 'playing', 'basketball.'];
  const xs = [155, 362, 430, 555];
  return <Frame label={`${count}名孩子正在打篮球，展示现在进行时主语、be动词和动词ing形式`} playing={playing}>
    <ellipse cx="368" cy="290" rx="300" ry="76" fill="#dfebe0" />
    <path d="M73 274L475 225L665 308L250 367Z" fill="#efd6b1" stroke="#e4c49a" strokeWidth="1.5" />
    <path d="M103 278L474 238L625 307L253 353Z" fill="none" stroke="#fff9ee" strokeWidth="2" />
    <path d="M315 257L481 326M182 269Q169 306 221 340M551 272Q496 285 534 317" fill="none" stroke="#fff9ee" strokeWidth="2" />
    <ellipse cx="388" cy="293" rx="43" ry="17" transform="rotate(12 388 293)" fill="none" stroke="#fff9ee" strokeWidth="2" />
    <g><path d="M593 261V102" stroke="#668681" strokeWidth="7" /><path d="M574 262H610" stroke="#668681" strokeWidth="9" strokeLinecap="round" /><rect x="539" y="64" width="105" height="70" rx="5" fill="#f9fcf5" stroke="#91aba0" strokeWidth="3" /><rect x="570" y="84" width="42" height="32" fill="none" stroke="#d9967b" strokeWidth="2" /><path d="M574 122L581 153H607L614 122M582 124L606 152M604 124L582 152" stroke="#abbcac" strokeWidth="1.5" fill="none" /><ellipse cx="594" cy="123" rx="23" ry="6" fill="none" stroke={coral} strokeWidth="4" /></g>
    <Child x={365} y={167} shirt="#4baa94" holding />
    {count >= 2 && <Child x={216} y={207} shirt="#d99b7d" />}
    {count >= 3 && <Child x={470} y={237} shirt="#7e9db7" />}
    <g className="ss-ball"><circle cx="382" cy="151" r="15" fill="#d88b52" stroke="#b56b39" strokeWidth="1.5" /><path d="M369 145Q382 155 394 145M380 136Q389 151 378 165M368 156Q382 150 395 157" stroke="#9d633e" strokeWidth="1.5" fill="none" /></g>
    <Pill x={50} y={49} width={112}>Happening now</Pill><circle cx="67" cy="63" r="3" fill={mint} />
    <g transform="translate(0 0)"><rect x="88" y="367" width="625" height="59" rx="16" fill="#fff" stroke="#dce7df" />
      {segments.map((segment, index) => <g key={segment}><rect x={xs[index] - 9} y="379" width={[194, 57, 114, 146][index]} height="35" rx="8" fill={step === index ? (index === 1 ? '#fbe8dc' : '#dcf1e9') : 'transparent'} /><text x={xs[index]} y="403" fill={step === index ? '#194f48' : '#45675f'} fontSize="24" fontWeight={step === index ? 700 : 500}>{segment}</text></g>)}
    </g>
    <Pill x={51} y={92} width={138} active>{['谁在做？ → 主语', 'be 随主语变化', 'play → playing', '此刻正在发生'][Math.min(step, 3)]}</Pill>
    <text x="748" y="43" textAnchor="end" fontSize="11" fill="#7e968c">{count} {single ? 'child' : 'children'} · present continuous</text>
  </Frame>;
}

function PhysicsScene({ step, parameter, playing }: SceneProps) {
  const arm = Math.max(1, Math.min(4, parameter));
  const left = 430 - arm * 72;
  const force = 120 / arm;
  const forceText = Number.isInteger(force) ? String(force) : force.toFixed(1);
  const leftArrowEnd = 213 + 80 / arm;
  return <Frame label={`水平杠杆平衡，动力臂${arm}米，动力${forceText}牛，阻力120牛，阻力臂1米，两侧力矩均为120牛米`} playing={playing}>
    <rect x="48" y="46" width="704" height="315" rx="20" fill="url(#ss-grid)" />
    <path d="M110 312H678" stroke="#d3dfd9" strokeWidth="2" />
    <path d="M430 210L396 311H464Z" fill="#789a91" /><path d="M430 231L413 298H448Z" fill="#91ada3" /><circle cx="430" cy="209" r="10" fill="#fff" stroke="#668b80" strokeWidth="4" />
    <rect x="106" y="196" width="526" height="18" rx="9" fill="#315e5c" /><path d="M117 201H620" stroke="#6d9590" strokeWidth="2" strokeLinecap="round" />
    {Array.from({ length: 7 }, (_, index) => <path key={index} d={`M${142 + index * 72} 197V206`} stroke="#b1cec2" strokeWidth="1.5" />)}
    <g opacity={step === 1 ? 1 : .85}><path d={`M${left} 151H430`} stroke={mint} strokeWidth={step === 1 ? 3 : 2} /><path d={`M${left} 143V159M430 143V159`} stroke={mint} strokeWidth="2" /><Pill x={(left + 430) / 2 - 53} y={108} width={106} active={step === 1}>动力臂 {arm.toFixed(arm % 1 ? 1 : 0)} m</Pill></g>
    <g opacity={step === 1 ? 1 : .85}><path d="M430 151H502M430 143V159M502 143V159" stroke={coral} strokeWidth="2" /><Pill x={484} y={108} width={100} active={step === 1}>阻力臂 1 m</Pill></g>
    <circle cx={left} cy="205" r="5" fill="#b7e5d1" /><path d={`M${left} 213V${leftArrowEnd}`} stroke={mint} strokeWidth={step === 0 ? 5 : 4} markerEnd="url(#ss-arrow)" /><text x={left - 12} y={leftArrowEnd + 24} textAnchor="middle" fill="#247e6c" fontSize="17" fontWeight="700">F₁ = {forceText} N</text>
    <circle cx="502" cy="205" r="5" fill="#f5d3bf" /><path d="M502 213V293" stroke={coral} strokeWidth="4" markerEnd="url(#ss-coral-arrow)" /><text x="555" y="317" textAnchor="middle" fill="#b9755e" fontSize="17" fontWeight="700">F₂ = 120 N</text>
    <Pill x={594} y={51} width={120} active>两侧力矩平衡</Pill><Pill x={373} y={327} width={114}>O · 支点</Pill>
    <g transform="translate(96 377)"><rect width="607" height="52" rx="13" fill="#fff" stroke="#d8e7df" /><text x="24" y="32" fill={navy} fontSize="19" fontWeight="600">F₁ × l₁ = F₂ × l₂</text><path d="M248 12V40" stroke="#e1ebe4" /><text x="274" y="32" fill="#317f6e" fontSize="18">{forceText} × {arm.toFixed(arm % 1 ? 1 : 0)} = 120 × 1</text><circle cx="570" cy="26" r="12" fill="#e0f2e8" /><path d="M565 26L569 30L576 22" stroke={mint} strokeWidth="2" fill="none" strokeLinecap="round" /></g>
    <text x="74" y="76" fontSize="12" fill="#6d8b7e">{['先找动力、阻力和支点', '力臂是支点到力的作用线的垂直距离', '调节动力臂，观察所需动力', '动力臂越长，平衡时所需动力越小'][Math.min(step, 3)]}</text>
    {step === 2 && <circle className="ss-focus-pulse" cx={left} cy="205" r="16" stroke={mint} strokeWidth="2" fill="none" />}
    <text x="745" y="350" textAnchor="end" fontSize="10" fill="#8ca295">理想杠杆 · 忽略自重</text>
  </Frame>;
}

function BiologyScene({ step, parameter, playing }: SceneProps) {
  const light = Math.max(0, Math.min(100, parameter));
  const lightLabel = light < 25 ? '较弱' : light < 70 ? '适中' : '较强';
  return <Frame label={`光合作用示意，光照${lightLabel}，植物吸收二氧化碳和水，在光照下产生有机物与氧气`} playing={playing}>
    <ellipse cx="393" cy="343" rx="211" ry="34" fill="#e3eddf" />
    <circle cx="145" cy="91" r="89" fill="url(#ss-sun)" opacity={.3 + light / 100} /><g opacity={.35 + light / 160}><circle cx="145" cy="91" r="31" fill="#f0c977" />{Array.from({ length: 8 }, (_, index) => <path key={index} d="M145 45V34" stroke="#eac477" strokeWidth="3" strokeLinecap="round" transform={`rotate(${index * 45} 145 91)`} />)}</g>
    <path d="M394 338Q400 264 390 184Q386 156 396 130" stroke="#4b9d76" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M393 226C321 236 279 195 285 154C349 142 389 169 393 226Z" fill="url(#ss-leaf)" /><path d="M393 226L311 172M341 190L337 169M354 199L326 201" stroke="#b4e1b5" strokeWidth="2" fill="none" />
    <path d="M396 267C453 270 502 229 499 193C438 182 403 216 396 267Z" fill="url(#ss-leaf)" /><path d="M398 266L477 210M444 233L448 210M454 226L480 233" stroke="#b4e1b5" strokeWidth="2" fill="none" />
    <path d="M391 179C426 182 464 158 460 126C419 118 395 141 391 179Z" fill="#7fc89a" /><path d="M394 177L444 141" stroke="#c2e8bf" strokeWidth="2" />
    <path d="M367 327H426L419 377Q395 391 373 377Z" fill="#d4aa86" /><path d="M364 325H428V339H364Z" fill="#e6bd96" /><path d="M371 326Q396 317 422 326" fill="#8c7860" />
    <path d="M396 339V372M396 351L385 365M396 358L406 371" stroke="#b18762" strokeWidth="2" fill="none" />
    <g className={step === 0 ? 'ss-highlight' : ''}><path d="M179 126Q230 136 272 174" stroke="#e4bb61" strokeWidth="2" strokeDasharray="5 7" fill="none" /><circle className="ss-light-dot" cx="214" cy="143" r="4" fill="#e4bb61" /><Pill x={62} y={158} width={119} active={step === 0}>光能 · 光照{lightLabel}</Pill></g>
    <path d="M164 247Q221 241 285 210" stroke={mint} strokeWidth={step === 1 ? 3 : 2} fill="none" markerEnd="url(#ss-arrow)" /><circle className="ss-co2-dot" cx="221" cy="237" r="4" fill={mint} /><Pill x={56} y={244} width={130} active={step === 1}>吸收 CO₂</Pill>
    <path d="M495 185Q552 146 611 151" stroke={coral} strokeWidth={step === 3 ? 3 : 2} fill="none" markerEnd="url(#ss-coral-arrow)" /><circle className="ss-o2-dot" cx="546" cy="160" r="4" fill={coral} /><Pill x={607} y={133} width={111} active={step === 3}>释放 O₂</Pill>
    <path d="M539 316Q479 341 425 349" stroke="#69a9c2" strokeWidth={step === 2 ? 3 : 2} fill="none" /><path d="M433 343L424 349L435 353" stroke="#69a9c2" strokeWidth="2" fill="none" /><Pill x={544} y={296} width={137} active={step === 2}>根吸收水分 H₂O</Pill>
    <g transform="translate(559 212)"><rect width="154" height="51" rx="13" fill="#fff" stroke="#dce8dc" /><rect x="14" y="14" width="23" height="23" rx="6" fill="#e6efd7" /><path d="M20 22L26 18L32 22V29L26 33L20 29Z" stroke="#88aa6c" fill="none" strokeWidth="1.5" /><text x="47" y="22" fill={navy} fontSize="12" fontWeight="600">制造有机物</text><text x="47" y="39" fill="#849782" fontSize="10">储存能量，支持生长</text></g>
    <rect x="105" y="397" width="590" height="37" rx="12" fill="#fff" stroke="#dbe6d9" /><text x="400" y="421" textAnchor="middle" fill="#4c725e" fontSize="15"><tspan>二氧化碳 + 水</tspan><tspan fill="#a68a4a">　— 光照 / 叶绿体 →　</tspan><tspan>有机物 + 氧气</tspan></text>
    <text x="748" y="46" textAnchor="end" fill="#85977e" fontSize="10">定性示意 · 光照并非越强越好</text>
    {step === 1 && <ellipse cx="339" cy="190" rx="60" ry="43" transform="rotate(30 339 190)" fill="none" stroke={mint} strokeDasharray="4 5" opacity=".65" />}
  </Frame>;
}

function Book({ x, y, color, height = 50, tilt = 0 }: { x: number; y: number; color: string; height?: number; tilt?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${tilt})`}><rect width="15" height={height} rx="2" fill={color} /><path d={`M4 6V${height - 6}`} stroke="#fff" strokeOpacity=".25" /><path d="M3 10H12M3 14H12" stroke="#fff" strokeOpacity=".6" strokeWidth="1.3" /></g>;
}

function CivicsScene({ step, parameter, playing }: SceneProps) {
  const participation = Math.max(0, Math.min(100, Math.round(parameter)));
  const cases = [
    { label: '平等使用', kind: '我的权利', text: ['每位同学都有机会', '借阅图书、提出建议'], color: '#479f8a' },
    { label: '按时归还', kind: '我的义务', text: ['爱护借阅的书籍', '让下一位同学也能阅读'], color: '#c48a67' },
    { label: '共同商量', kind: '公共规则', text: ['一起约定借阅方式', '规则面前人人平等'], color: '#7c9aaa' },
  ];
  const focus = Math.min(step, 2);
  return <Frame label="班级公共图书角，通过平等借阅、按时归还和共同制定规则理解权利与义务" playing={playing}>
    <path d="M205 242H595" stroke="#d8e4d9" strokeWidth="2" /><rect x="285" y="65" width="227" height="155" rx="10" fill="#e4d9c6" /><rect x="298" y="78" width="201" height="58" rx="3" fill="#f1e9d9" /><rect x="298" y="148" width="201" height="58" rx="3" fill="#f1e9d9" /><path d="M291 143H506M291 212H506" stroke="#c8b69c" strokeWidth="6" />
    <Book x={307} y={89} color="#7fa99a" height={43} /><Book x={325} y={84} color="#c6b47c" height={48} /><Book x={343} y={95} color="#b98e79" height={37} /><Book x={364} y={87} color="#91abb5" height={45} tilt={-8} /><Book x={401} y={85} color="#7d9f8b" height={47} /><Book x={420} y={96} color="#c09b85" height={36} /><Book x={455} y={87} color="#a3b590" height={45} tilt={8} />
    <Book x={310} y={158} color="#b99079" height={45} /><Book x={329} y={163} color="#90a9ae" height={40} /><Book x={347} y={155} color="#c9b987" height={48} /><Book x={366} y={163} color="#80aa97" height={40} /><path d="M419 191H477M419 182H466" stroke="#c39e84" strokeWidth="9" strokeLinecap="round" /><rect x="388" y="42" width="101" height="29" rx="7" fill="#fff" stroke="#d9e4da" /><text x="438" y="61" textAnchor="middle" fontSize="12" fill="#6b8877">我们的图书角</text>
    <g transform="translate(236 128)"><circle cx="0" cy="0" r="21" fill="#ddb48d" /><path d="M-21-1Q-23-28 1-24Q21-23 21-3L10-10Q-3-1-21-1" fill="#526762" /><path d="M-26 33Q0 9 23 32L28 95H-28Z" fill="#72b49c" /><path d="M18 43L53 60" stroke="#ddb48d" strokeWidth="10" strokeLinecap="round" /><rect x="34" y="40" width="32" height="38" rx="3" transform="rotate(-10 34 40)" fill="#f0d5a6" /><path d="M42 47L57 44M43 53L58 50" stroke="#bf9f6f" strokeWidth="2" /><circle cx="-6" cy="1" r="1.4" fill="#506662" /><circle cx="7" cy="1" r="1.4" fill="#506662" /><path d="M-3 9Q2 12 7 8" stroke="#ac7763" fill="none" /></g>
    <g transform="translate(558 136)"><circle cx="0" cy="0" r="20" fill="#e5bc98" /><path d="M-20-3Q-21-26 4-25Q25-20 20 3L9-10Q-4-2-20-3" fill="#465e5d" /><path d="M-24 31Q0 11 24 31L29 87H-26Z" fill="#cc9c81" /><path d="M-17 38L-46 51" stroke="#e5bc98" strokeWidth="9" strokeLinecap="round" /><circle cx="-6" cy="1" r="1.3" fill="#506662" /><circle cx="7" cy="1" r="1.3" fill="#506662" /><path d="M-3 9Q2 12 7 8" stroke="#ac7763" fill="none" /></g>
    <g transform="translate(52 261)">{cases.map((item, index) => <g key={item.label} transform={`translate(${index * 237} 0)`}>
      <rect width="222" height="123" rx="16" fill={focus === index || step === 3 ? '#ffffff' : '#ffffff99'} stroke={focus === index || step === 3 ? item.color : '#e0e8dd'} strokeWidth={focus === index ? 1.5 : 1} />
      <rect x="16" y="15" width="29" height="29" rx="9" fill={index === 0 ? '#e1f0e6' : index === 1 ? '#f6e8dc' : '#e7eef0'} />
      {index === 0 ? <path d="M22 26H39M26 23V34M35 23V34M22 35H39" fill="none" stroke={item.color} strokeWidth="1.8" /> : index === 1 ? <path d="M23 28L28 33L38 22" fill="none" stroke={item.color} strokeWidth="2" strokeLinecap="round" /> : <path d="M23 24H39V33H31L27 37V33H23Z" fill="none" stroke={item.color} strokeWidth="1.6" />}
      <text x="56" y="34" fill={item.color} fontSize="12" fontWeight="600">{item.kind}</text><text x="17" y="66" fill={navy} fontSize="17" fontWeight="600">{item.label}</text><text x="17" y="89" fill="#7b9182" fontSize="11"><tspan x="17">{item.text[0]}</tspan><tspan x="17" dy="16">{item.text[1]}</tspan></text>
    </g>)}</g>
    <text x="53" y="421" fill="#789180" fontSize="11">班级议事参与率</text><rect x="158" y="412" width="141" height="6" rx="3" fill="#dce7dc" /><rect x="158" y="412" width={141 * participation / 100} height="6" rx="3" fill="#75b49b" /><text x="310" y="420" fill="#466f58" fontSize="12" fontWeight="600">{participation}%</text><text x="748" y="420" textAnchor="end" fill="#8b9d8c" fontSize="10">参与情况展示 · 不代表个人品德评价</text>
    <Pill x={55} y={55} width={151} active>{step === 3 ? '权利与义务相统一' : ['人人都有阅读的机会', '借阅之后需要归还', '一起制定合理规则'][focus]}</Pill>
  </Frame>;
}

export default function SubjectScene(props: SceneProps) {
  switch (props.subject) {
    case 'chinese': return <ChineseScene {...props} />;
    case 'english': return <EnglishScene {...props} />;
    case 'physics': return <PhysicsScene {...props} />;
    case 'biology': return <BiologyScene {...props} />;
    case 'civics': return <CivicsScene {...props} />;
    default: return <PhysicsScene {...props} />;
  }
}

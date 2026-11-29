const Svg = ({ className = 'h-5 w-5', fill = 'none', children }) => (
  <svg viewBox="0 0 24 24" className={className} fill={fill} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)
export const Heart = ({ on, className }) => (
  <Svg className={className} fill={on ? 'currentColor' : 'none'}>
    <path d="M12 20s-7-4.4-9-9.2C1.7 7.6 3.7 4.5 7 4.5c2 0 3.3 1 5 3 1.7-2 3-3 5-3 3.3 0 5.3 3.1 4 6.3C19 15.6 12 20 12 20z" />
  </Svg>
)
export const Plus = (p) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
export const Search = (p) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></Svg>
export const Sliders = (p) => <Svg {...p}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></Svg>
export const Gear = (p) => <Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></Svg>
export const Close = (p) => <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
export const Back = (p) => <Svg {...p}><path d="M15 5l-7 7 7 7" /></Svg>
export const Film = (p) => <Svg {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" /></Svg>

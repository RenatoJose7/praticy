import type { ReactNode } from "react";

/** Desenhados aqui, em 24 × 24. A parte `move` é a que se mexe (nav.css). */
const Svg = ({ children }: { children: ReactNode }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="nav-icon size-7">
    {children}
  </svg>
);
export const NAV_ICONS = {
  /** Livro aberto: uma página vira. */
  academy: (
    <Svg>
      <path className="fill" d="M12 6.5C9.5 4.6 6 4.2 2.5 4.800v13.400c3.5-.6 7-.2 9.5 1.700Z" />
      <path className="fill" d="M12 6.500c2.5-1.9 6-2.3 9.5-1.700v13.400c-3.5-.6-7-.2-9.5 1.700Z" />
      <path
        className="fill move nav-page"
        d="M12 6.500c2-1.7 4.2-2.7 6.8-3.300v12.600c-2.6.600-4.8 1.9-6.8 4.100Z"
      />
    </Svg>
  ),
  /** A lanterna das histórias balança na alça. */
  stories: (
    <Svg>
      <g className="move nav-lantern">
        <path d="M8.5 7.500a3.5 3.5 0 0 1 7 0" />
        <path className="fill" d="M7.5 9.500h9l1 9h-11Z" />
        <path d="M7 7.500h10v2H7ZM5.5 18.500h13v2.500h-13Z" />
        <path d="M12 12.300c1.6 1.5 1.6 3.7 0 3.700s-1.6-2.2 0-3.700Z" />
      </g>
    </Svg>
  ),
  /** A camisa balança no cabide. */
  outfits: (
    <Svg>
      <g className="move nav-shirt">
        <path d="M12 6V4.800a1.7 1.7 0 1 0-1.7-1.7" />
        <path
          className="fill"
          d="M9 6.5 3.5 9.500l2 4.200L8 12.700V21h8v-8.300l2.5 1 2-4.200L15 6.500a3.2 3.2 0 0 1-6 0Z"
        />
      </g>
    </Svg>
  ),
  /** O ponteiro do Painel dá uma volta. */
  admin: (
    <Svg>
      <path className="fill" d="M3 19a9.5 9.5 0 1 1 18 0Z" />
      <path d="M6.3 14.500h.01M8.5 10.300h.01M17.7 14.500h.01" />
      <path className="move nav-needle" d="m12 16 3.5-5.5" />
    </Svg>
  ),
};

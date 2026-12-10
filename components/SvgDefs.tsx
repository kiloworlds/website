export function SvgDefs() {
  return (
    <svg className="defs" width={0} height={0} aria-hidden="true" focusable="false">
      <defs>
        <filter
          id="worn"
          x="-4%"
          y="-10%"
          width="108%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves={2} seed={3} result="fine" />
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".018 .03"
            numOctaves={3}
            seed={8}
            result="coarse"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="fine"
            scale={2.4}
            xChannelSelector="R"
            yChannelSelector="G"
            result="edge"
          />
          <feColorMatrix
            in="coarse"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -12 0 0 0 4.6"
            result="patches"
          />
          <feColorMatrix
            in="fine"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -18 0 0 0 6.6"
            result="specks"
          />
          <feComposite in="specks" in2="patches" operator="in" result="wear" />
          <feColorMatrix
            in="fine"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 -30 0 0 7.5"
            result="flecks"
          />
          <feMerge result="holes">
            <feMergeNode in="wear" />
            <feMergeNode in="flecks" />
          </feMerge>
          <feComposite in="edge" in2="holes" operator="out" />
        </filter>
        <filter
          id="worn-s"
          x="-2%"
          y="-6%"
          width="104%"
          height="112%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves={2} seed={5} result="fine" />
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".014 .024"
            numOctaves={3}
            seed={14}
            result="coarse"
          />
          <feColorMatrix
            in="coarse"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -12 0 0 0 4.3"
            result="patches"
          />
          <feColorMatrix
            in="fine"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -18 0 0 0 6.9"
            result="specks"
          />
          <feComposite in="specks" in2="patches" operator="in" result="wear" />
          <feComposite in="SourceGraphic" in2="wear" operator="out" />
        </filter>
        <filter
          id="torn"
          x="-8%"
          y="-30%"
          width="116%"
          height="160%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".03 .045"
            numOctaves={4}
            seed={6}
            result="t"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="t"
            scale={15}
            xChannelSelector="R"
            yChannelSelector="G"
            result="shape"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".03 .05"
            numOctaves={4}
            seed={12}
            result="g"
          />
          <feColorMatrix
            in="g"
            type="matrix"
            values="0 0 0 0 .6  0 0 0 0 .42  0 0 0 0 .24  0 0 0 .8 -.37"
            result="fox"
          />
          <feComposite in="fox" in2="shape" operator="in" result="foxed" />
          <feMerge>
            <feMergeNode in="shape" />
            <feMergeNode in="foxed" />
          </feMerge>
        </filter>
        <filter
          id="torn-b"
          x="-8%"
          y="-30%"
          width="116%"
          height="160%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".022 .05"
            numOctaves={4}
            seed={21}
            result="t"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="t"
            scale={18}
            xChannelSelector="R"
            yChannelSelector="G"
            result="shape"
          />
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".03 .05"
            numOctaves={4}
            seed={2}
            result="g"
          />
          <feColorMatrix
            in="g"
            type="matrix"
            values="0 0 0 0 .6  0 0 0 0 .42  0 0 0 0 .24  0 0 0 .8 -.37"
            result="fox"
          />
          <feComposite in="fox" in2="shape" operator="in" result="foxed" />
          <feMerge>
            <feMergeNode in="shape" />
            <feMergeNode in="foxed" />
          </feMerge>
        </filter>
        <symbol id="underline" viewBox="0 0 300 12" preserveAspectRatio="none">
          <path d="M2 7 C 60 4.5, 120 5, 180 3 S 272 1.5, 298 1 C 299 3, 298 5, 296 6.5 C 240 8, 150 8.5, 90 10 S 20 12, 3 11.5 C 1 10, 1 8.5, 2 7 Z" />
        </symbol>
      </defs>
    </svg>
  );
}

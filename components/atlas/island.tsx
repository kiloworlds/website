// A small, fixed landscape for each publication. These are marks, not data.
export function Island({ edition = 0 }: { edition?: number }) {
  const map = [
    ['11030', '10110', '30001', '10100', '01010'],
    ['02110', '01003', '10101', '10000', '01110'],
    ['01130', '11010', '20001', '10100', '00110'],
  ][edition % 3];
  return (
    <svg className="pf-island" viewBox="-130 -110 260 205" aria-hidden>
      {map.flatMap((row, i) =>
        Array.from(row, (tile, j) => {
          const z = Number(tile),
            x = (i - j) * 22,
            y = (i + j - 4) * 11;
          const h = 12 + z * 19,
            d = 14 + ((i * 3 + j * 5) % 4) * 6;
          return (
            <g key={i * 5 + j} transform={'translate(' + x + ' ' + y + ')'}>
              <path d={'M-22 ' + -h + 'l22 11v' + (h + d) + 'l-22 -11z'} fill="#4d74ff" />
              <path d={'M22 ' + -h + 'l-22 11v' + (h + d) + 'l22 -11z'} fill="#193bcf" />
              <path d={'M-22 ' + -h + 'l22 -11 22 11 -22 11z'} fill={z ? '#94bfff' : '#fff'} />
              {i === 2 && j === 1 && (
                <g transform="translate(0 -12)">
                  <path d="M-17 0v-24l17 8V8z" fill="#ff6400" />
                  <path d="M17 0v-24l-17 8V8z" fill="#e23e00" />
                  <path d="M-17 -24l17 -8 17 8 -17 8z" fill="#ffa325" />
                  <path d="M-13 -18l9 4v4l-9 -4z" fill="#101940" />
                </g>
              )}
            </g>
          );
        }),
      )}
      <path d="M-113 -50l8 -4 8 4 -8 4z" fill="#ff9c13" />
      <path d="M-113 -50l8 4 8 -4v9l-8 4 -8 -4z" fill="#ff5200" />
    </svg>
  );
}

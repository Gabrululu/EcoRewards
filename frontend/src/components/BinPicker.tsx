import { useId } from 'react'
import { MATERIALS, type Material } from '../lib/materials'

function Bin({ material }: { material: Material }) {
  const { fill, shade, ink, code } = material
  return (
    <svg viewBox="0 0 120 150" className="bin block w-full overflow-visible" aria-hidden="true">
      <circle cx="30" cy="141" r="8" fill="#6d7a72" />
      <circle cx="90" cy="141" r="8" fill="#6d7a72" />
      <path d="M12 40h96l-9 100H21z" fill={fill} />
      <path d="M12 40h96l-1.3 14H13.3z" fill={shade} />
      <path d="M84 40h24l-9 100H84z" fill={shade} opacity=".45" />
      <g className="bin-lid">
        <path d="M14 28h92l6 12H8z" fill={fill} />
        <path d="M8 40h104v4H8z" fill={shade} />
        <path d="M46 22h28v6H46z" fill={shade} />
      </g>
      <text x="58" y="104" textAnchor="middle" fill={ink} fontSize="24" fontWeight="800" fontStretch="100%" letterSpacing="-1">
        {code}
      </text>
    </svg>
  )
}

export function BinPicker({ value, onChange, legend }: { value: number; onChange: (id: number) => void; legend: string }) {
  const name = useId()
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className="grid grid-cols-4 items-start gap-2 sm:gap-5">
        {MATERIALS.map((m) => (
          <label key={m.id} className="block cursor-pointer text-center">
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={value === m.id}
              onChange={() => onChange(m.id)}
            />
            <Bin material={m} />
            <span
              className={`mt-2 block text-sm leading-tight sm:text-base ${value === m.id ? 'font-semibold underline decoration-2 underline-offset-4' : ''}`}
            >
              {m.name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

import { initials } from '../../utils/format'

const palette = [
  'from-indigo-500 to-violet-500',
  'from-sky-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
  'from-fuchsia-500 to-purple-500',
]

const sizes = {
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-14 text-lg',
  xl: 'size-20 text-2xl',
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const color = palette[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % palette.length]
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full bg-linear-to-br font-semibold text-white ${color} ${sizes[size]} ${className}`}
    >
      {initials(name)}
    </div>
  )
}

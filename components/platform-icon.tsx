import { useId, type SVGProps } from "react"

import type { Platform } from "@/lib/platform"

type IconProps = SVGProps<SVGSVGElement>

/** The line set: strokes drawn at 28% for the soft part, solid for the rest. */
function Line({
  soft,
  solid,
  fills = [],
  transform,
  ...props
}: IconProps & { soft: string[]; solid: string[]; fills?: string[]; transform?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" transform={transform}>
        <g opacity=".28">
          {soft.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {solid.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {fills.map((d) => (
        <path key={d} fill="currentColor" d={d} />
      ))}
    </svg>
  )
}

export function GridIcon(props: IconProps) {
  return <Line {...props} soft={["M3 6.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C4.52 3 5.08 3 6.2 3h.6c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C10 4.52 10 5.08 10 6.2v.6c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C8.48 10 7.92 10 6.8 10h-.6c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C3 8.48 3 7.92 3 6.8z", "M14 17.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C15.52 14 16.08 14 17.2 14h.6c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C21 15.52 21 16.08 21 17.2v.6c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C19.48 21 18.92 21 17.8 21h-.6c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C14 19.48 14 18.92 14 17.8z"]} solid={["M3 17.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C4.52 14 5.08 14 6.2 14h.6c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C10 15.52 10 16.08 10 17.2v.6c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C8.48 21 7.92 21 6.8 21h-.6c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C3 19.48 3 18.92 3 17.8z", "M14 6.2c0-1.12 0-1.68.218-2.108a2 2 0 0 1 .874-.874C15.52 3 16.08 3 17.2 3h.6c1.12 0 1.68 0 2.108.218a2 2 0 0 1 .874.874C21 4.52 21 5.08 21 6.2v.6c0 1.12 0 1.68-.218 2.108a2 2 0 0 1-.874.874C19.48 10 18.92 10 17.8 10h-.6c-1.12 0-1.68 0-2.108-.218a2 2 0 0 1-.874-.874C14 8.48 14 7.92 14 6.8z"]} />
}

/** List view: a solid dot and a soft line per row. */
export function RowsIcon(props: IconProps) {
  return <Line {...props} soft={["M9 6h12M9 12h12M9 18h12"]} solid={["M5 6a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z", "M5 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z", "M5 18a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"]} />
}

export function InboxIcon(props: IconProps) {
  return <Line {...props} soft={["M21.803 7.761C22 8.721 22 10.006 22 12c0 2.8 0 4.2-.545 5.27a5 5 0 0 1-2.185 2.185C18.2 20 16.8 20 14 20h-4c-2.8 0-4.2 0-5.27-.545a5 5 0 0 1-2.185-2.185C2 16.2 2 14.8 2 12c0-1.994 0-3.278.197-4.239"]} solid={["M14 4h-4c-2.8 0-4.2 0-5.27.545A5 5 0 0 0 2.545 6.73a4 4 0 0 0-.348 1.032l5.508 3.505c1.557.99 2.335 1.486 3.171 1.678a5 5 0 0 0 2.248 0c.836-.192 1.614-.688 3.171-1.678l5.508-3.505a4 4 0 0 0-.348-1.032 5 5 0 0 0-2.185-2.185C18.2 4 16.8 4 14 4Z"]} />
}

export function ListIcon(props: IconProps) {
  return <Line {...props} soft={["M2 9.4c0-2.24 0-3.36.436-4.216a4 4 0 0 1 1.748-1.748C5.04 3 6.16 3 8.4 3h.316c.47 0 .704 0 .917.065a1.5 1.5 0 0 1 .517.276c.172.142.302.337.563.728l.575.862c.26.391.39.586.562.728a1.5 1.5 0 0 0 .517.276c.213.065.448.065.917.065H15.6c2.24 0 3.36 0 4.216.436a4 4 0 0 1 1.748 1.748C22 9.04 22 10.16 22 12.4v2.2c0 2.24 0 3.36-.436 4.216a4 4 0 0 1-1.748 1.748C18.96 21 17.84 21 15.6 21H8.4c-2.24 0-3.36 0-4.216-.436a4 4 0 0 1-1.748-1.748C2 17.96 2 16.84 2 14.6z"]} solid={["M22 12v2.6c0 2.24 0 3.36-.436 4.216a4 4 0 0 1-1.748 1.748C18.96 21 17.84 21 15.6 21H8.4c-2.24 0-3.36 0-4.216-.436a4 4 0 0 1-1.748-1.748C2 17.96 2 16.84 2 14.6V12"]} />
}

export function ArrowRightIcon(props: IconProps) {
  return <Line {...props} soft={["M21 12H3"]} solid={["M15.17 6a30.2 30.2 0 0 1 5.62 5.406.95.95 0 0 1 0 1.188A30.2 30.2 0 0 1 15.17 18"]} />
}

/** The right arrow turned 45°: "opens on another site". */
export function ArrowUpRightIcon(props: IconProps) {
  return <Line {...props} transform="rotate(-45 12 12) translate(12 12) scale(0.92) translate(-12 -12)" soft={["M21 12H3"]} solid={["M15.17 6a30.2 30.2 0 0 1 5.62 5.406.95.95 0 0 1 0 1.188A30.2 30.2 0 0 1 15.17 18"]} />
}

/** Two chevrons, the lower one solid: opens a menu below. */
export function ChevronDownIcon(props: IconProps) {
  return <Line {...props} soft={["M7 6.5c1.5 1.6 3 2.9 4.5 3.9a.9.9 0 0 0 1 0c1.5-1 3-2.3 4.5-3.9"]} solid={["M7 12.5c1.5 1.6 3 2.9 4.5 3.9a.9.9 0 0 0 1 0c1.5-1 3-2.3 4.5-3.9"]} />
}

export function LinkIcon(props: IconProps) {
  return <Line {...props} soft={["m10.586 6.343.707-.707a5 5 0 0 1 7.07 7.07l-.706.708M6.343 10.586l-.707.707a5 5 0 0 0 7.07 7.07l.708-.706"]} solid={["m14.122 9.879-4.243 4.243"]} />
}

export function CloseIcon(props: IconProps) {
  return <Line {...props} soft={["M6 18 18 6"]} solid={["m6 6 12 12"]} />
}

export function AddIcon(props: IconProps) {
  return <Line {...props} soft={["M5 12h14"]} solid={["M12 19V5"]} />
}

export function SignOutIcon(props: IconProps) {
  return <Line {...props} soft={["M13 4.528A6 6 0 0 0 3 9v6a6 6 0 0 0 10 4.472"]} solid={["M18.189 9a15 15 0 0 1 2.654 2.556c.105.13.157.287.157.444m-2.811 3a15 15 0 0 0 2.654-2.556A.7.7 0 0 0 21 12m0 0H8"]} />
}

// Brand marks from thesvg.org. X uses currentColor so it follows the text colour.

function YouTubeIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 180" preserveAspectRatio="xMidYMid" aria-hidden {...props}>
      <path
        fill="#FF0000"
        d="M250.346 28.075A32.18 32.18 0 0 0 227.69 5.418C207.824 0 127.87 0 127.87 0S47.912.164 28.046 5.582A32.18 32.18 0 0 0 5.39 28.24c-6.009 35.298-8.34 89.084.165 122.97a32.18 32.18 0 0 0 22.656 22.657c19.866 5.418 99.822 5.418 99.822 5.418s79.955 0 99.82-5.418a32.18 32.18 0 0 0 22.657-22.657c6.338-35.348 8.291-89.1-.164-123.134Z"
      />
      <path fill="#FFF" d="m102.421 128.06 66.328-38.418-66.328-38.418z" />
    </svg>
  )
}

const IG_SQUARE =
  "M204.15 18.143c-55.23 0-71.383.057-74.523.317-11.334.943-18.387 2.728-26.07 6.554-5.922 2.942-10.592 6.351-15.201 11.13-8.394 8.716-13.481 19.439-15.323 32.184-.895 6.188-1.156 7.45-1.209 39.056-.02 10.536 0 24.4 0 42.999 0 55.2.062 71.341.326 74.476.916 11.032 2.645 17.973 6.308 25.565 7 14.533 20.37 25.443 36.12 29.514 5.453 1.404 11.476 2.178 19.208 2.544 3.277.142 36.669.244 70.081.244 33.413 0 66.826-.04 70.02-.203 8.954-.422 14.153-1.12 19.901-2.606 15.852-4.09 28.977-14.838 36.12-29.575 3.591-7.409 5.412-14.614 6.236-25.07.18-2.28.255-38.626.255-74.924 0-36.304-.082-72.583-.26-74.863-.835-10.625-2.656-17.77-6.364-25.32-3.042-6.182-6.42-10.799-11.324-15.519-8.752-8.361-19.455-13.45-32.21-15.29-6.18-.894-7.41-1.158-39.033-1.213z"

function InstagramIcon(props: IconProps) {
  // Gradient ids are prefixed per instance so repeated icons never resolve to a hidden copy.
  const p = useId().replace(/:/g, "")
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 264.583 264.583" aria-hidden {...props}>
      <defs>
        <radialGradient
          href={`#${p}a`}
          id={`${p}f`}
          cx="158.429"
          cy="578.088"
          r="52.352"
          fx="158.429"
          fy="578.088"
          gradientTransform="matrix(0 -4.03418 4.28018 0 -2332.227 942.236)"
          gradientUnits="userSpaceOnUse"
        />
        <radialGradient
          href={`#${p}b`}
          id={`${p}g`}
          cx="172.615"
          cy="600.692"
          r="65"
          fx="172.615"
          fy="600.692"
          gradientTransform="matrix(.67441 -1.16203 1.51283 .87801 -814.366 -47.835)"
          gradientUnits="userSpaceOnUse"
        />
        <radialGradient
          href={`#${p}c`}
          id={`${p}h`}
          cx="144.012"
          cy="51.337"
          r="67.081"
          fx="144.012"
          fy="51.337"
          gradientTransform="matrix(-2.3989 .67549 -.23008 -.81732 464.996 -26.404)"
          gradientUnits="userSpaceOnUse"
        />
        <radialGradient
          href={`#${p}d`}
          id={`${p}e`}
          cx="199.788"
          cy="628.438"
          r="52.352"
          fx="199.788"
          fy="628.438"
          gradientTransform="matrix(-3.10797 .87652 -.6315 -2.23914 1345.65 1374.198)"
          gradientUnits="userSpaceOnUse"
        />
        <linearGradient id={`${p}d`}>
          <stop offset="0" stopColor="#ff005f" />
          <stop offset="1" stopColor="#fc01d8" />
        </linearGradient>
        <linearGradient id={`${p}c`}>
          <stop offset="0" stopColor="#780cff" />
          <stop offset="1" stopColor="#820bff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${p}b`}>
          <stop offset="0" stopColor="#fc0" />
          <stop offset="1" stopColor="#fc0" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${p}a`}>
          <stop offset="0" stopColor="#fc0" />
          <stop offset=".124" stopColor="#fc0" />
          <stop offset=".567" stopColor="#fe4a05" />
          <stop offset=".694" stopColor="#ff0f3f" />
          <stop offset="1" stopColor="#fe0657" stopOpacity="0" />
        </linearGradient>
      </defs>
      {["e", "f", "g", "h"].map((id) => (
        <path key={id} fill={`url(#${p}${id})`} d={IG_SQUARE} transform="translate(-71.816 -18.143)" />
      ))}
      <path
        fill="#fff"
        d="M132.345 33.973c-26.716 0-30.07.117-40.563.594-10.472.48-17.62 2.136-23.876 4.567-6.47 2.51-11.958 5.87-17.426 11.335-5.472 5.464-8.834 10.948-11.354 17.412-2.44 6.252-4.1 13.397-4.57 23.858-.47 10.486-.593 13.838-.593 40.535 0 26.697.119 30.037.594 40.522.482 10.465 2.14 17.609 4.57 23.859 2.515 6.465 5.876 11.95 11.346 17.414 5.466 5.468 10.955 8.834 17.42 11.345 6.26 2.431 13.41 4.088 23.881 4.567 10.493.477 13.844.594 40.559.594 26.719 0 30.061-.117 40.555-.594 10.472-.48 17.63-2.136 23.888-4.567 6.468-2.51 11.948-5.877 17.414-11.345 5.472-5.464 8.834-10.949 11.354-17.412 2.419-6.252 4.079-13.398 4.57-23.858.472-10.486.595-13.828.595-40.525s-.123-30.047-.594-40.533c-.492-10.465-2.152-17.608-4.57-23.858-2.521-6.466-5.883-11.95-11.355-17.414-5.472-5.468-10.944-8.827-17.42-11.335-6.271-2.431-13.424-4.088-23.897-4.567-10.493-.477-13.834-.594-40.558-.594zm-8.825 17.715c2.62-.004 5.542 0 8.825 0 26.266 0 29.38.094 39.752.565 9.591.438 14.797 2.04 18.264 3.385 4.591 1.782 7.864 3.912 11.305 7.352 3.443 3.44 5.575 6.717 7.362 11.305 1.346 3.46 2.951 8.663 3.388 18.247.47 10.363.573 13.475.573 39.71 0 26.233-.102 29.346-.573 39.709-.44 9.584-2.042 14.786-3.388 18.247-1.783 4.587-3.919 7.854-7.362 11.292-3.443 3.441-6.712 5.57-11.305 7.352-3.463 1.352-8.673 2.95-18.264 3.388-10.37.47-13.486.573-39.752.573-26.268 0-29.38-.102-39.751-.573-9.592-.443-14.797-2.044-18.267-3.39-4.59-1.781-7.87-3.911-11.313-7.352-3.443-3.44-5.574-6.709-7.362-11.298-1.346-3.461-2.95-8.663-3.387-18.247-.472-10.363-.566-13.476-.566-39.726s.094-29.347.566-39.71c.438-9.584 2.04-14.786 3.387-18.25 1.783-4.588 3.919-7.865 7.362-11.305 3.443-3.441 6.722-5.57 11.313-7.357 3.468-1.351 8.675-2.949 18.267-3.389 9.075-.41 12.592-.532 30.926-.553zm61.337 16.322c-6.518 0-11.805 5.277-11.805 11.792 0 6.512 5.287 11.796 11.805 11.796 6.517 0 11.804-5.284 11.804-11.796 0-6.513-5.287-11.796-11.805-11.796zm-52.512 13.782c-27.9 0-50.519 22.603-50.519 50.482 0 27.879 22.62 50.471 50.52 50.471s50.51-22.592 50.51-50.471c0-27.879-22.613-50.482-50.513-50.482zm0 17.715c18.11 0 32.792 14.67 32.792 32.767 0 18.096-14.683 32.767-32.792 32.767-18.11 0-32.791-14.671-32.791-32.767 0-18.098 14.68-32.767 32.791-32.767z"
      />
    </svg>
  )
}

function XIcon(props: IconProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z" />
    </svg>
  )
}

export function GitHubIcon(props: IconProps) {
  return <Line {...props} soft={["M10 15a3.72 3.72 0 0 0-1 2.58v1.47m0 0V21m0-1.95a5.7 5.7 0 0 1-2.82.36c-1.52-.52-1.12-1.9-1.9-2.47A2.37 2.37 0 0 0 3 16.5M14 15a3.72 3.72 0 0 1 1 2.58V21"]} solid={["M19 9.75c0 3-1.95 5.25-7 5.25s-7-2.25-7-5.25a6.3 6.3 0 0 1 .68-3c-.34-1.47-.21-3.28.52-3.64s2.27.3 3.54 1.15a13 13 0 0 1 2.26-.2q1.137-.01 2.26.18c1.27-.85 2.88-1.48 3.54-1.15s.86 2.17.52 3.64c.474.934.708 1.972.68 3.02Z"]} />
}

/* ---------- Drawn to match the set above: a soft 28% shape plus a solid detail ---------- */

export function MoreIcon(props: IconProps) {
  return <Line {...props} soft={["M6 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z", "M20 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"]} solid={["M13 12a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"]} />
}

export function CaretLeftIcon(props: IconProps) {
  return <Line {...props} soft={["M4 12h16"]} solid={["M9.83 6a30.2 30.2 0 0 0-5.62 5.406.95.95 0 0 0 0 1.188A30.2 30.2 0 0 0 9.83 18"]} />
}

export function CaretRightIcon(props: IconProps) {
  return <Line {...props} soft={["M21 12H3"]} solid={["M15.17 6a30.2 30.2 0 0 1 5.62 5.406.95.95 0 0 1 0 1.188A30.2 30.2 0 0 1 15.17 18"]} />
}

export function RefreshIcon(props: IconProps) {
  return <Line {...props} soft={["M18.07 6.785a8 8 0 0 0-13.912 6.797m15.75-2.79A8 8 0 0 1 5.93 17.214"]} solid={["M17.5 2.474A15 15 0 0 1 18.549 6.2a.48.48 0 0 1-.298.515l-.181.07a15 15 0 0 1-3.57.885m-8 13.856A15 15 0 0 1 5.45 17.8a.48.48 0 0 1 .298-.515l.18-.07a15 15 0 0 1 3.57-.885"]} />
}

export function TrashIcon(props: IconProps) {
  return <Line {...props} soft={["M18 6v9c0 1.864 0 2.796-.305 3.53a4 4 0 0 1-2.164 2.165C14.796 21 13.864 21 12 21s-2.796 0-3.53-.305a4 4 0 0 1-2.166-2.164C6 17.796 6 16.864 6 15V6"]} solid={["m16 6-1.106-2.211a3.236 3.236 0 0 0-5.788 0L8 6m8 0H4m12 0h4"]} />
}

export function PencilIcon(props: IconProps) {
  return <Line {...props} soft={["M12 21c4.018-3.274 4.09 3.357 9-2"]} solid={["M3.066 18.315c.01-.377.014-.565.06-.742q.06-.237.19-.445c.096-.155.228-.288.494-.555l13.053-13.11a1.57 1.57 0 0 1 1.964-.212 6.3 6.3 0 0 1 1.932 1.965c.404.65.273 1.473-.258 2.006L7.528 20.252c-.275.277-.413.415-.574.514a1.6 1.6 0 0 1-.46.19c-.183.045-.378.044-.767.044L3 20.995z"]} />
}




export function MonitorIcon(props: IconProps) {
  return <Line {...props} soft={["M2 6.4c0-.84 0-1.26.163-1.581a1.5 1.5 0 0 1 .656-.656C3.139 4 3.559 4 4.4 4h15.2c.84 0 1.26 0 1.581.163a1.5 1.5 0 0 1 .656.656c.163.32.163.74.163 1.581v9.2c0 .84 0 1.26-.163 1.581a1.5 1.5 0 0 1-.656.656c-.32.163-.74.163-1.581.163H4.4c-.84 0-1.26 0-1.581-.163a1.5 1.5 0 0 1-.656-.656C2 16.861 2 16.441 2 15.6z"]} solid={[]} fills={["m4.132 19-.964 1.445a1 1 0 0 0 1.664 1.11L6.535 19z", "m17.465 19 1.703 2.555a1 1 0 1 0 1.664-1.11L19.868 19z"]} />
}

/** Eight spokes, the leading three solid. Spin it with animate-spin. */
export function SpinnerIcon(props: IconProps) {
  return <Line {...props} soft={["M12 20.5v-4M18.01 18.01l-2.83-2.83M5.99 18.01l2.83-2.83M3.5 12h4M5.99 5.99l2.83 2.83"]} solid={["M12 3.5v4", "M18.01 5.99l-2.83 2.83", "M20.5 12h-4"]} />
}

export function SunIcon(props: IconProps) {
  return <Line {...props} soft={["M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z"]} solid={["M12 23v-1m-7.778-2.222.707-.707M1 12h1m2.222-7.778.707.707M12 2V1m7.071 3.929.707-.707M22 12h1m-3.929 7.071.707.707"]} />
}

export function MoonIcon(props: IconProps) {
  return <Line {...props} soft={["M16 14a6 6 0 0 0 4.977-2.648Q21 11.673 21 12a9 9 0 1 1-8.352-8.977A6 6 0 0 0 16 14Z"]} solid={["M20.977 11.352a6 6 0 1 1-8.329-8.33"]} />
}

export function CheckIcon(props: IconProps) {
  return <Line {...props} soft={["M21 10.336a9.15 9.15 0 0 1-16.365 7.092A9.15 9.15 0 0 1 16.254 3.897"]} solid={["m21.035 5.403-.793.541a25.64 25.64 0 0 0-7.799 8.447l-.359.629L8.61 11"]} />
}

const ICONS = { youtube: YouTubeIcon, instagram: InstagramIcon, x: XIcon } as const

export function PlatformIcon({ platform, ...props }: IconProps & { platform: Platform }) {
  const Icon = ICONS[platform]
  return <Icon {...props} />
}

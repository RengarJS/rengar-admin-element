import { generateTailwindColorByColor } from '@rengar-admin/color'
import { userConfig } from '@/config/app'

export function getSavedPrimaryColor() {
  try {
    const config = JSON.parse(localStorage.getItem('app') || '{}')
    const color = config.themeOverrides?.common?.primaryColor || config.userConfig?.primaryColor
    return typeof color === 'string' && color ? color : userConfig.primaryColor
  } catch {
    return userConfig.primaryColor
  }
}

export function injectTailwindCssVarToGlobal(color: string, key = 'primary') {
  const colors = generateTailwindColorByColor(color)
  const root = document.documentElement
  for (const colorKey in colors) {
    root.style.setProperty(
      `--color-${key}${colorKey === 'DEFAULT' ? '' : `-${colorKey}`}`,
      colors[colorKey as ThemeColorValue],
    )
  }
  if (key !== 'primary') return
  const primary = colors.DEFAULT
  root.style.setProperty('--el-color-primary', primary)
  const channels = primary.match(/[a-f\d]{2}/gi)?.map((part) => parseInt(part, 16))
  if (!channels || channels.length !== 3) return
  root.style.setProperty('--el-color-primary-rgb', channels.join(','))
  const dark = root.classList.contains('dark')
  const light = dark ? 20 : 255
  for (const step of [3, 5, 7, 8, 9]) {
    root.style.setProperty(
      `--el-color-primary-light-${step}`,
      `color-mix(in srgb, ${primary}, var(--el-bg-color) ${step * 10}%)`,
    )
    root.style.setProperty(
      `--el-color-primary-light-${step}-rgb`,
      channels.map((channel) => Math.round(channel * (1 - step / 10) + (light * step) / 10)).join(','),
    )
  }
  const shade = dark ? 255 : 0
  root.style.setProperty('--el-color-primary-dark-2', `color-mix(in srgb, ${primary}, ${dark ? 'white' : 'black'} 20%)`)
  root.style.setProperty(
    '--el-color-primary-dark-2-rgb',
    channels.map((channel) => Math.round(channel * 0.8 + shade * 0.2)).join(','),
  )
}

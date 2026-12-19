import { ElMessage, ElMessageBox, ElNotification } from 'element-plus'

export interface LoadingBar {
  start: () => void
  finish: () => void
  error: () => void
}

function createLoadingBar(): LoadingBar {
  let bar: HTMLElement | undefined
  let timer: ReturnType<typeof setTimeout> | undefined

  function start() {
    clearTimeout(timer)
    bar?.remove()
    bar = document.createElement('div')
    bar.className = 'route-loading-bar'
    document.body.append(bar)
  }

  function end(error = false) {
    if (!bar) return
    clearTimeout(timer)
    bar.classList.add(error ? 'is-error' : 'is-finished')
    timer = setTimeout(() => {
      bar?.remove()
      bar = undefined
    }, 250)
  }

  return { start, finish: () => end(), error: () => end(true) }
}

export function setupUi() {
  window.$message = ElMessage
  window.$dialog = ElMessageBox
  window.$notification = ElNotification
  window.$loadingBar = createLoadingBar()
}

export function confirmAction(message: string, action: () => Promise<boolean | void>) {
  return window.$dialog
    .confirm(message, '温馨提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      closeOnClickModal: false,
      async beforeClose(type, instance, done) {
        if (instance.confirmButtonLoading) return
        if (type !== 'confirm') {
          done()
          return
        }
        instance.confirmButtonLoading = true
        try {
          if ((await action()) !== false) done()
        } catch (error) {
          console.error(error)
        } finally {
          instance.confirmButtonLoading = false
        }
      },
    })
    .catch(() => undefined)
}

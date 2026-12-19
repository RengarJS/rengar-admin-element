export {}
declare global {
  interface Window {
    $loadingBar: import('@/utils/ui').LoadingBar
    $dialog: typeof import('element-plus').ElMessageBox
    $message: typeof import('element-plus').ElMessage
    $notification: typeof import('element-plus').ElNotification
  }
}

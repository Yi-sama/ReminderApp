const { app, BrowserWindow, screen } = require('electron')
const path = require('path')

let mainWindow

function createWindow() {
  // 获取屏幕尺寸
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize
  
  // 设置窗口大小为屏幕百分比
  const windowWidth = Math.floor(screenWidth * 0.30)  // 宽度30%
  const windowHeight = Math.floor(screenHeight * 0.50)  // 高度50%
  
  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    resizable: true,  // 临时允许调整大小
    frame: false,  // 无边框窗口
    alwaysOnTop: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  })

  // 开发环境加载 Vite 开发服务器
  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    // 默认不打开开发者工具
  } else {
    // 生产环境加载打包后的文件
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

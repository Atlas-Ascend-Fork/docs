import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import './cann-inner.css'
import { installSidebarParentToggle } from './sidebar-nav.js'

// 须在 VitePress 路由点击拦截注册之前执行（模块加载阶段），故放在主题入口顶层
installSidebarParentToggle()

export default {
  extends: DefaultTheme,
  Layout,
}

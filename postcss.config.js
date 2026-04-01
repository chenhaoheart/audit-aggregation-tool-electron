/**
 * PostCSS 配置文件
 * 
 * PostCSS 是一个 CSS 处理工具，Tailwind CSS 通过 PostCSS 插件运行
 * 
 * 功能说明：
 * 1. tailwindcss - 处理 Tailwind 指令（@tailwind base/components/utilities）
 * 2. autoprefixer - 自动添加浏览器厂商前缀
 */

export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

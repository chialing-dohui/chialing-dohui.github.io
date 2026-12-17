/**
 * GitHub Pages 是純靜態主機，沒有 Node.js 伺服器，所以正式部署（GitHub Actions）
 * 會設定 STATIC_EXPORT=true 來啟用 Next.js 的 `output: "export"` 靜態輸出模式。
 * 本機開發（`npm run dev`／一般的 `npm run build`）不受影響，維持原本行為，
 * 後台（(admin) 路由群組）與 middleware 在一般模式下仍然正常運作。
 */
const isStaticExport = process.env.STATIC_EXPORT === "true";

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isStaticExport && {
    output: "export",
    images: { unoptimized: true },
    trailingSlash: true,
  }),
};

export default nextConfig;

import type { Metadata } from "next"
import { Toaster } from "sonner"
import { getCardFont } from "@/features/invitation-maker/config/card-fonts"
import "./globals.css"
import "@/features/invitation-maker/templates/template-styles.css"

const playfair = getCardFont("playfair-display").nextFont
const beVietnam = getCardFont("be-vietnam-pro").nextFont

export const metadata: Metadata = {
  title: "Tạo thiệp mời tốt nghiệp",
  description: "Tạo thiệp mời tốt nghiệp cá nhân hóa và tải tệp PNG hoặc PDF ngay trên trình duyệt.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className={`${playfair.variable} ${beVietnam.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}

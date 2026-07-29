import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import StoreInitializer from "@/components/Layout/StoreInitializer";
import { ToastContainer } from "react-toastify";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const esBuildBold = localFont({
  src: "../public/fonts/ESBuildTRIAL-Bold-BF6618ac1e17d36.otf",
  variable: "--font-esbuild-bold",
});

const esBuildSemiBold = localFont({
  src: "../public/fonts/ESBuildTRIAL-Semibold-BF6618ac1dd0b22.otf",
  variable: "--font-esbuild-semibold",
});

const esBuildMedium = localFont({
  src: "../public/fonts/ESBuildTRIAL-Medium-BF6618ac1e0ca90.otf",
  variable: "--font-esbuild-medium",
});

const esBuildRegular = localFont({
  src: "../public/fonts/ESBuildTRIAL-Regular-BF6618ac1e2c29f.otf",
  variable: "--font-esbuild-regular",
});

const esBuildNeutral = localFont({
  src: "../public/fonts/Neutral-Sans.ttf",
  variable: "--font-esbuild-neutral",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Buzzlink Task Manager",
    default: "Buzzlink Task Manager - Secure & Efficient Workspace Collaboration",
  },
  description: "Buzzlink Task Manager - Streamline your projects, assign tasks, track progress, and collaborate seamlessly with your team. Secure, efficient, and modern workspace management.",

  icons: {
    icon: "/assets/Images/favicon.jfif",
    shortcut: "/assets/Images/favicon.jfif",
    apple: "/assets/Images/favicon.jfif",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${esBuildBold.variable} ${esBuildSemiBold.variable} ${esBuildMedium.variable} ${esBuildRegular.variable} ${esBuildNeutral.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <StoreInitializer />
        {children}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="dark"
        />
      </body>
    </html>
  );
}

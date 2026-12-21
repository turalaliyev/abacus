import { lazy, Suspense } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { localeBase, localeFromPath } from "./lib/localePath"
import { Seo } from "./components/seo/Seo"
import { SmoothScroll } from "./components/ui/SmoothScroll"
import { Splash } from "./components/ui/Splash"
import { Layout } from "./components/layout/Layout"
import { Home } from "./pages/Home"
import { About } from "./pages/About"
import { WhyUs } from "./pages/WhyUs"
import { Partners } from "./pages/Partners"
import { Services } from "./pages/Services"
import { ServiceDetail } from "./pages/ServiceDetail"
import { Blog } from "./pages/Blog"
import { BlogPost } from "./pages/BlogPost"
import { Academy } from "./pages/Academy"
import { Calculator } from "./pages/Calculator"
import { Contact } from "./pages/Contact"
import { Inquiry } from "./pages/Inquiry"
import { NotFound } from "./pages/NotFound"

// The admin panel (antd, tiptap, its own i18n) is split into its own chunk and
// only downloaded when someone opens /admin.
const AdminApp = lazy(() => import("./admin/AdminApp"))

function PublicSite() {
  return (
    <>
      <Splash />
      <Seo />
      <SmoothScroll />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/haqqimizda" element={<About />} />
          <Route path="/niye-biz" element={<WhyUs />} />
          <Route path="/partnyorlar" element={<Partners />} />
          <Route path="/xidmetler" element={<Services />} />
          <Route path="/xidmetler/:slug" element={<ServiceDetail />} />
          <Route path="/bloq" element={<Blog variant="xeberler" />} />
          <Route path="/bloq/xeberler" element={<Blog variant="xeberler" />} />
          <Route path="/bloq/qanunvericilik" element={<Blog variant="qanunvericilik" />} />
          <Route path="/bloq/:slug" element={<BlogPost />} />
          <Route path="/akademiya" element={<Academy />} />
          <Route path="/akademiya/*" element={<Navigate to="/akademiya" replace />} />
          <Route path="/kalkulyator" element={<Calculator />} />
          <Route path="/elaqe" element={<Contact />} />
          <Route path="/muraciet" element={<Inquiry />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}

function App() {
  // Re-render on language change: the i18n handler has already moved the URL
  // to the new /en or /ru prefix, and the router is re-keyed on that prefix
  // so every <Link to="/xidmetler"> resolves inside the current language.
  useTranslation()
  const basename = localeBase(localeFromPath(window.location.pathname) ?? "az")

  return (
    <BrowserRouter basename={basename} key={basename}>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div className="grid min-h-screen place-items-center bg-[#f4f6f1] text-sm text-[#6b7568]">
                  Yüklənir…
                </div>
              }
            >
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="/*" element={<PublicSite />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App

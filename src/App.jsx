import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Eager load only critical components
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

// Lazy load all other components for code splitting
const PostsList = lazy(() => import('./pages/posts/PostsList'));
const PostForm = lazy(() => import('./pages/posts/PostForm'));
const MediaLibrary = lazy(() => import('./pages/media/MediaLibrary'));
const WordPressMigration = lazy(() => import('./pages/migration/WordPressMigration'));
const PagesList = lazy(() => import('./pages/pages/PagesList'));
const PageForm = lazy(() => import('./pages/pages/PageForm'));
const MenuList = lazy(() => import('./pages/menus/MenuList'));
const MenuBuilder = lazy(() => import('./pages/menus/MenuBuilder'));
const SiteSettings = lazy(() => import('./pages/settings/SiteSettings'));
const CacheManagement = lazy(() => import('./pages/cache/CacheManagement'));
const Newsletter = lazy(() => import('./pages/newsletter/Newsletter'));
const NewsletterForm = lazy(() => import('./pages/newsletter/NewsletterForm'));
const AdSettings = lazy(() => import('./pages/ads/AdSettings'));
const CategoriesList = lazy(() => import('./pages/categories/CategoriesList'));
const TagsList = lazy(() => import('./pages/tags/TagsList'));
const SEOSettings = lazy(() => import('./pages/seo/SEOSettings'));
const LanguageManagement = lazy(() => import('./pages/languages/LanguageManagement'));
const TranslationDashboard = lazy(() => import('./pages/translations/TranslationDashboard'));
const PostTranslationEditor = lazy(() => import('./pages/translations/PostTranslationEditor'));
const PageTranslationEditor = lazy(() => import('./pages/translations/PageTranslationEditor'));
const BulkTranslation = lazy(() => import('./pages/translations/BulkTranslation'));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
           
           // Cache Management Route 
           <Route path="/cache" element={<CacheManagement />} />
          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
           
          {/* Ad Settings Route */}
          <Route
            path="/ads/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <AdSettings />
                </Layout>
              </ProtectedRoute>
            }
          />
          {/* Posts Routes - UPDATED */}
          <Route
            path="/posts"
            element={
              <ProtectedRoute>
                <Layout>
                  <PostsList />
                </Layout>
              </ProtectedRoute>
            }
          />    
          {/* Language Management */}
          <Route path="/languages" element={
            <ProtectedRoute>
              <Layout><LanguageManagement /></Layout>
            </ProtectedRoute>
          } />

          {/* Translation Dashboard */}
          <Route path="/translations" element={
            <ProtectedRoute>
              <Layout><TranslationDashboard /></Layout>
            </ProtectedRoute>
          } />

          {/* Post Translation Editor */}
          <Route path="/posts/:id/translate" element={
            <ProtectedRoute>
              <Layout><PostTranslationEditor /></Layout>
            </ProtectedRoute>
          } />

          {/* Page Translation Editor */}
          <Route path="/pages/:id/translate" element={
            <ProtectedRoute>
              <Layout><PageTranslationEditor /></Layout>
            </ProtectedRoute>
          } />

          {/* Bulk Translation */}
          <Route path="/translations/bulk" element={
            <ProtectedRoute>
              <Layout><BulkTranslation /></Layout>
            </ProtectedRoute>
          } />
           <Route
              path="/migration"
              element={
                <ProtectedRoute>
                  <Layout>
                    <WordPressMigration />
                  </Layout>
                </ProtectedRoute>
              }
            />

              {/* Settings Route - ADD THIS */}
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <SiteSettings />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Newsletter Routes */}
          <Route
            path="/newsletter"
            element={
              <ProtectedRoute>
                <Layout>
                  <Newsletter />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/newsletter/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <NewsletterForm />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/newsletter/edit/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <NewsletterForm />
                </Layout>
              </ProtectedRoute>
            }
          />


          {/* ADD THESE TWO ROUTES */}
          <Route
            path="/posts/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <PostForm />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/posts/edit/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <PostForm />
                </Layout>
              </ProtectedRoute>
            }
          />

           {/* Pages Routes - ADD THIS SECTION */}
          <Route
            path="/pages"
            element={
              <ProtectedRoute>
                <Layout>
                  <PagesList />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pages/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <PageForm />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/pages/edit/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <PageForm />
                </Layout>
              </ProtectedRoute>
            }
          />
            {/* Menu Routes - ADD THIS SECTION */}
          <Route
            path="/menus"
            element={
              <ProtectedRoute>
                <Layout>
                  <MenuList />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/menus/create"
            element={
              <ProtectedRoute>
                <Layout>
                  <MenuBuilder />
                </Layout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/menus/edit/:id"
            element={
              <ProtectedRoute>
                <Layout>
                  <MenuBuilder />
                </Layout>
              </ProtectedRoute>
            }
          />
            {/* Media Route - ADD THIS */}
          <Route
            path="/media"
            element={
              <ProtectedRoute>
                <Layout>
                  <MediaLibrary />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Categories */}
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <Layout>
                  <CategoriesList />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Tags */}
          <Route
            path="/tags"
            element={
              <ProtectedRoute>
                <Layout>
                  <TagsList />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* SEO Settings */}
          <Route
            path="/seo/settings"
            element={
              <ProtectedRoute>
                <Layout>
                  <SEOSettings />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Redirects */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
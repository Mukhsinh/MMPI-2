import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Users,
  ClipboardList,
  Scan,
  UserCheck,
  FileText,
  Settings,
  AlertCircle,
  ChevronRight,
  Eye,
  Tag,
} from 'lucide-react';
import { useHelpCategories, useHelpArticles, useHelpArticle, useHelpSearch } from '../../hooks/useHelp';

export function HelpCenter() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get('category');
  const selectedSlug = searchParams.get('article');
  const searchQuery = searchParams.get('q');

  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery || '');

  const { categories, loading: categoriesLoading } = useHelpCategories();
  const { articles, loading: articlesLoading } = useHelpArticles(
    selectedCategoryId || undefined
  );
  const { article: selectedArticle, loading: articleLoading } = useHelpArticle(
    selectedSlug || undefined
  );
  const { results: searchResults, loading: searchLoading, search } = useHelpSearch();

  // Icon mapping
  const iconMap: Record<string, React.ReactNode> = {
    BookOpen: <BookOpen className="w-6 h-6" />,
    Users: <Users className="w-6 h-6" />,
    ClipboardList: <ClipboardList className="w-6 h-6" />,
    Scan: <Scan className="w-6 h-6" />,
    UserCheck: <UserCheck className="w-6 h-6" />,
    FileText: <FileText className="w-6 h-6" />,
    Settings: <Settings className="w-6 h-6" />,
    AlertCircle: <AlertCircle className="w-6 h-6" />,
  };

  // Handle search
  useEffect(() => {
    if (searchQuery) {
      search(searchQuery);
    }
  }, [searchQuery, search]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearchQuery.trim()) {
      setSearchParams({ q: localSearchQuery });
    } else {
      setSearchParams({});
    }
  };

  const handleCategoryClick = (categoryId: string) => {
    setSearchParams({ category: categoryId });
  };

  const handleArticleClick = (slug: string) => {
    setSearchParams({ article: slug });
  };

  const handleBackToCategories = () => {
    setSearchParams({});
  };

  const handleBackToArticles = () => {
    if (selectedCategoryId) {
      setSearchParams({ category: selectedCategoryId });
    } else {
      setSearchParams({});
    }
  };

  // Render article content
  const renderArticleContent = () => {
    if (articleLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (!selectedArticle) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500">Artikel tidak ditemukan</p>
        </div>
      );
    }

    return (
      <div>
        <button
          onClick={handleBackToArticles}
          className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
        >
          <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
          Kembali ke daftar artikel
        </button>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {selectedArticle.title}
            </h1>
            {selectedArticle.summary && (
              <p className="text-gray-600">{selectedArticle.summary}</p>
            )}
          </div>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b">
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{selectedArticle.view_count} views</span>
            </div>
            {selectedArticle.tags && selectedArticle.tags.length > 0 && (
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4" />
                <div className="flex gap-2">
                  {selectedArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{
              __html: selectedArticle.content
                .replace(/\n/g, '<br />')
                .replace(/#{1,6} (.+)/g, (match, p1) => {
                  const level = match.split(' ')[0].length;
                  return `<h${level} class="text-${4 - level}xl font-bold mt-6 mb-3">${p1}</h${level}>`;
                })
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/- (.+)/g, '<li>$1</li>')
                .replace(/(<li>.*<\/li>)/g, '<ul class="list-disc ml-6 my-2">$1</ul>')
                .replace(/```(.+?)```/gs, '<pre class="bg-gray-100 p-4 rounded my-4 overflow-x-auto"><code>$1</code></pre>'),
            }}
          />
        </div>
      </div>
    );
  };

  // Render article list
  const renderArticleList = () => {
    const displayArticles = searchQuery ? searchResults : articles;
    const loading = searchQuery ? searchLoading : articlesLoading;

    if (loading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (displayArticles.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-gray-500">
            {searchQuery
              ? 'Tidak ada artikel yang cocok dengan pencarian Anda'
              : 'Tidak ada artikel dalam kategori ini'}
          </p>
        </div>
      );
    }

    return (
      <div>
        {!searchQuery && selectedCategoryId && (
          <button
            onClick={handleBackToCategories}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-4"
          >
            <ChevronRight className="w-4 h-4 rotate-180 mr-1" />
            Kembali ke kategori
          </button>
        )}

        <div className="grid gap-4">
          {displayArticles.map((article) => (
            <button
              key={article.id}
              onClick={() => handleArticleClick(article.slug)}
              className="bg-white rounded-lg shadow-sm p-6 text-left hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {article.title}
                  </h3>
                  {article.summary && (
                    <p className="text-gray-600 text-sm mb-3">{article.summary}</p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    {article.category && (
                      <span className="px-2 py-1 bg-gray-100 rounded">
                        {article.category.name}
                      </span>
                    )}
                    <div className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      <span>{article.view_count}</span>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-4" />
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  // Render category grid
  const renderCategories = () => {
    if (categoriesLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => handleCategoryClick(category.id)}
            className="bg-white rounded-lg shadow-sm p-6 text-left hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                {iconMap[category.icon || 'BookOpen'] || <BookOpen className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  {category.name}
                </h3>
                {category.description && (
                  <p className="text-sm text-gray-600">{category.description}</p>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Pusat Bantuan</h1>
          <p className="text-gray-600">
            Temukan panduan dan solusi untuk menggunakan sistem MMPI-2
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              value={localSearchQuery}
              onChange={(e) => setLocalSearchQuery(e.target.value)}
              placeholder="Cari artikel bantuan..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </form>
        </div>

        {/* Content */}
        {selectedSlug ? (
          renderArticleContent()
        ) : selectedCategoryId || searchQuery ? (
          renderArticleList()
        ) : (
          renderCategories()
        )}

        {/* Contact Support */}
        {!selectedSlug && (
          <div className="mt-12 bg-blue-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Tidak menemukan yang Anda cari?
            </h3>
            <p className="text-gray-600 mb-4">
              Hubungi tim support kami untuk bantuan lebih lanjut
            </p>
            <button
              onClick={() => navigate('/help/contact')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Hubungi Support
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

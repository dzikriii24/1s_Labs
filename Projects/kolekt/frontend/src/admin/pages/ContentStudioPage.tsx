import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Layers,
  LayoutList,
  Monitor,
  Navigation,
  PanelLeft,
  PanelRight,
  Plus,
  Smartphone,
  Tablet,
  Upload,
} from 'lucide-react';
import { adminApi, AdminApiError } from '../api';
import { catalogApi } from '../../services/api';
import { useAdminAuth } from '../components/AdminContext';
import type {
  AdminBannerRecord,
  AdminNavItem,
  AdminPageRecord,
  CmsBannerSettings,
  CmsNavbarConfig,
  HomepageSection,
  HomepageSectionType,
  MediaAsset,
  ProductDetailConfig,
} from '../types';
import type { HomePayload, ProductDetail } from '../../types/catalog';
import {
  AdminLoading,
  AdminModal,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  FormField,
  ReorderControls,
  SelectInput,
  Spinner,
  StatusBadge,
  TextInput,
  useToast,
} from '../components/AdminUI';
import { StudioCanvas, type StudioPageKey, type StudioTarget } from '../studio/StudioCanvas';
import { StudioInspector } from '../studio/StudioInspector';

type LeftTab = 'sections' | 'nav' | 'banners' | 'media' | 'pages';

const SECTION_TYPES: { value: HomepageSectionType; label: string; title: string }[] = [
  { value: 'promo_cta', label: 'Promotional CTA Banner', title: 'Need Sizing Advice?' },
  { value: 'image_banner', label: 'Image Banner', title: 'Archive Spotlight' },
  { value: 'image_and_text', label: 'Image & Text Split', title: 'Behind the Archive' },
  { value: 'text_content', label: 'Text Content Block', title: 'Editorial Note' },
  { value: 'faq', label: 'FAQ Accordion', title: 'Frequently Asked Questions' },
  { value: 'custom_links', label: 'Custom Links', title: 'Quick Links' },
  { value: 'featured_products', label: 'Featured Products', title: 'Featured Jerseys' },
  { value: 'latest_products', label: 'Latest Products', title: 'Recently Added' },
  { value: 'category_grid', label: 'Category Grid', title: 'Categories' },
  { value: 'brand_grid', label: 'Brand Grid', title: 'Brands & Manufacturers' },
  { value: 'club_grid', label: 'Club Grid', title: 'Explore Clubs' },
];

export function ContentStudioPage({ defaultTab }: { defaultTab?: LeftTab }) {
  const { toast } = useToast();
  const { refreshDraftCount } = useAdminAuth();
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as LeftTab) || defaultTab || 'sections';

  const [leftTab, setLeftTab] = useState<LeftTab>(initialTab);
  const [activePageKey, setActivePageKey] = useState<StudioPageKey>(
    initialTab === 'pages' ? 'about' : 'home'
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoomMode, setZoomMode] = useState<'fit' | 'actual'>('fit');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [target, setTarget] = useState<StudioTarget | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [dirtyConfigs, setDirtyConfigs] = useState(false);

  // Live Playground Data
  const [homeData, setHomeData] = useState<HomePayload | null>(null);
  const [sampleProduct, setSampleProduct] = useState<ProductDetail | null>(null);

  // Editable State synced with CMS Backend
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [navbarConfig, setNavbarConfig] = useState<CmsNavbarConfig>({
    show_logo: true, show_site_name: false, sticky: true, show_search: true,
    search_placeholder: 'Search catalog...', show_favorites: false, show_contact_button: false,
    show_mobile_menu: true, alignment: 'left', bg_color: '',
  });
  const [bannerSettings, setBannerSettings] = useState<CmsBannerSettings>({
    autoplay: true, interval_ms: 5000, show_arrows: true, show_indicators: true,
    banner_height: '540px', mobile_height: '300px',
  });
  const [pdConfig, setPdConfig] = useState<ProductDetailConfig>({
    show_breadcrumbs: true, show_price: true, show_description: true, show_specifications: true,
    show_availability: true, show_brand: true, show_club: true, show_size_chart: true,
    show_related_products: true, show_share_button: true, show_favorite_button: false,
    show_external_cta: false, show_whatsapp_button: true, show_image_attribution: false,
    whatsapp_cta_label: 'Order via WhatsApp',
  });

  const [navItems, setNavItems] = useState<AdminNavItem[]>([]);
  const [banners, setBanners] = useState<AdminBannerRecord[]>([]);
  const [pages, setPages] = useState<AdminPageRecord[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [mediaUsages, setMediaUsages] = useState<{ resource: string; count: number }[]>([]);
  const [mediaQuery, setMediaQuery] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);

  // Modals
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [newSecType, setNewSecType] = useState<HomepageSectionType>('promo_cta');
  const [newSecName, setNewSecName] = useState('');
  const [addPageOpen, setAddPageOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const [delMediaConfirm, setDelMediaConfirm] = useState<{ asset: MediaAsset; force: boolean } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageTimerRef = useRef<number | null>(null);
  const navTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, navRes, banRes, pageRes, mediaRes, homeRes, prodList] = await Promise.all([
        adminApi.getAllConfig(),
        adminApi.getNavItems('navbar'),
        adminApi.getBanners(),
        adminApi.getPages(),
        adminApi.getMedia({ limit: 48 }),
        catalogApi.getHome(),
        catalogApi.getProducts({ limit: 1 }),
      ]);

      const cfg = cfgRes.configs;
      if (cfg.homepage_sections) setSections((cfg.homepage_sections.draft ?? cfg.homepage_sections.published) || []);
      if (cfg.navbar) setNavbarConfig((cfg.navbar.draft ?? cfg.navbar.published) as CmsNavbarConfig);
      if (cfg.banner_settings) setBannerSettings((cfg.banner_settings.draft ?? cfg.banner_settings.published) as CmsBannerSettings);
      if (cfg.product_detail_settings) setPdConfig((cfg.product_detail_settings.draft ?? cfg.product_detail_settings.published) as ProductDetailConfig);

      setNavItems(navRes.items);
      setBanners(banRes.banners);
      setPages(pageRes.pages);
      setMediaAssets(mediaRes.assets);
      setHomeData(homeRes);

      if (prodList.products[0]) {
        catalogApi.getProduct(prodList.products[0].slug).then((d) => setSampleProduct(d.product)).catch(() => {});
      }

      // Select initial block
      if (banRes.banners[0] && initialTab === 'banners') {
        setTarget({ kind: 'banner', bannerId: banRes.banners[0].id });
      } else if (initialTab === 'nav') {
        setTarget({ kind: 'navbar', itemId: navRes.items[0]?.id });
      } else if (initialTab === 'pages') {
        setTarget({ kind: 'page', pageSlug: 'about' });
      } else if (cfg.homepage_sections) {
        const firstSec = ((cfg.homepage_sections.draft ?? cfg.homepage_sections.published) || [])[1];
        if (firstSec) setTarget({ kind: 'section', sectionId: firstSec.id });
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to load Studio.', 'error');
    } finally {
      setLoading(false);
    }
  }, [initialTab, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const tabParam = searchParams.get('tab') as LeftTab | null;
  useEffect(() => {
    if (tabParam) {
      setLeftTab(tabParam);
    }
  }, [tabParam]);

  // Draft & Publish Handlers for Config Keys
  const handleSaveDraftAll = async () => {
    setSaving(true);
    try {
      await Promise.all([
        adminApi.saveDraft('homepage_sections', sections),
        adminApi.saveDraft('navbar', navbarConfig),
        adminApi.saveDraft('banner_settings', bannerSettings),
        adminApi.saveDraft('product_detail_settings', pdConfig),
      ]);
      setDirtyConfigs(false);
      await refreshDraftCount();
      toast('Saved all layout, navigation & section edits as Draft.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save draft failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePublishAll = async () => {
    setPublishing(true);
    try {
      await Promise.all([
        adminApi.publishConfig('homepage_sections', sections, 'Visual Studio update'),
        adminApi.publishConfig('navbar', navbarConfig, 'Visual Studio update'),
        adminApi.publishConfig('banner_settings', bannerSettings, 'Visual Studio update'),
        adminApi.publishConfig('product_detail_settings', pdConfig, 'Visual Studio update'),
      ]);
      setDirtyConfigs(false);
      await refreshDraftCount();
      toast('Published all Studio changes live to KOLEKT.');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Publish failed.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  // Sections Mutations
  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= sections.length) return;
    setSections((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    setDirtyConfigs(true);
  };

  const addSection = () => {
    const meta = SECTION_TYPES.find((s) => s.value === newSecType)!;
    const sec: HomepageSection = {
      id: `${newSecType.replace(/_/g, '-')}-${Date.now().toString(36)}`,
      type: newSecType,
      name: newSecName.trim() || meta.label,
      enabled: true,
      show_heading: true,
      title: meta.title,
      subtitle: '',
      description: '',
      cta_label: 'Explore',
      cta_url: '/products',
      show_cta: true,
      source: newSecType === 'latest_products' ? 'recent' : 'featured',
      layout: 'grid-4',
      item_limit: 8,
      bg_style: 'default',
      desktop_visible: true,
      mobile_visible: true,
      settings: {},
    };
    setSections((prev) => [...prev, sec]);
    setDirtyConfigs(true);
    setAddSectionOpen(false);
    setNewSecName('');
    setActivePageKey('home');
    setTarget({ kind: 'section', sectionId: sec.id });
  };

  // Debounced Entity Autosaves so live canvas edits stay 0ms reactive AND persist cleanly
  const handleSaveNavItem = (item: AdminNavItem) => {
    setNavItems((prev) => prev.map((x) => (x.id === item.id ? item : x)));
    if (navTimerRef.current) window.clearTimeout(navTimerRef.current);
    navTimerRef.current = window.setTimeout(() => {
      adminApi.updateNavItem(item.id, item).catch((e) => toast(e.message, 'error'));
    }, 350);
  };

  const handleCreateNavItem = async () => {
    const res = await adminApi.createNavItem({
      location: 'navbar',
      label: 'New Link',
      url: '/products',
      dropdown_type: 'none',
      is_active: true,
    });
    const list = await adminApi.getNavItems('navbar');
    setNavItems(list.items);
    setTarget({ kind: 'navbar', itemId: res.id });
    toast('Menu item added.');
  };

  const handleDeleteNavItem = async (id: number) => {
    await adminApi.deleteNavItem(id);
    setNavItems((prev) => prev.filter((x) => x.id !== id));
    setTarget({ kind: 'navbar' });
    toast('Menu item deleted.');
  };

  const handleSaveBanner = (banner: AdminBannerRecord) => {
    setBanners((prev) => prev.map((b) => (b.id === banner.id ? banner : b)));
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => {
      adminApi.updateBanner(banner.id, banner).catch((e) => toast(e.message, 'error'));
    }, 350);
  };

  const handleCreateBanner = async () => {
    const res = await adminApi.createBanner({
      eyebrow: 'New Collection',
      headline: 'Featured Drop',
      description: 'Explore our newest curated football jersey releases.',
      image_url: '/images/banner-studio-rack.jpg',
      link_url: '/products',
      is_active: true,
      show_overlay: true,
      text_align: 'left',
      overlay_opacity: 75,
    });
    const list = await adminApi.getBanners();
    setBanners(list.banners);
    setActivePageKey('home');
    setTarget({ kind: 'banner', bannerId: res.id });
    toast('Banner slide created.');
  };

  const handleDeleteBanner = async (id: number) => {
    await adminApi.deleteBanner(id);
    setBanners((prev) => prev.filter((b) => b.id !== id));
    setTarget({ kind: 'banner' });
    toast('Banner deleted.');
  };

  const handleSavePage = (page: AdminPageRecord) => {
    setPages((prev) => prev.map((p) => (p.id === page.id ? page : p)));
    if (pageTimerRef.current) window.clearTimeout(pageTimerRef.current);
    pageTimerRef.current = window.setTimeout(() => {
      adminApi.updatePage(page.id, page).catch((e) => toast(e.message, 'error'));
    }, 450);
  };

  const handleCreateCustomPage = async () => {
    if (!newPageTitle.trim()) return toast('Title is required.', 'error');
    try {
      const res = await adminApi.createPage({
        title: newPageTitle.trim(),
        slug: newPageSlug.trim() || undefined,
        description: 'Informational page.',
        content_html: '<p>Start writing your page content here...</p>',
        status: 'published',
        is_active: true,
      });
      const list = await adminApi.getPages();
      setPages(list.pages);
      setAddPageOpen(false);
      setNewPageTitle('');
      setNewPageSlug('');
      setActivePageKey(res.slug);
      setTarget({ kind: 'page', pageSlug: res.slug });
      toast(`Created /page/${res.slug}`);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create page.', 'error');
    }
  };

  const handleDeletePage = async (id: number) => {
    await adminApi.deletePage(id);
    setPages((prev) => prev.filter((p) => p.id !== id));
    setActivePageKey('home');
    setTarget(null);
    toast('Custom page deleted.');
  };

  const handleUploadMedia = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await adminApi.uploadMedia(Array.from(files));
      toast(`Uploaded ${res.assets.length} file(s).`);
      const list = await adminApi.getMedia({ q: mediaQuery, limit: 48 });
      setMediaAssets(list.assets);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const switchPage = (slug: StudioPageKey) => {
    setActivePageKey(slug);
    if (slug === 'home') {
      setTarget(sections[1] ? { kind: 'section', sectionId: sections[1].id } : { kind: 'banner' });
    } else if (slug === 'product-detail') {
      setTarget({ kind: 'product_detail' });
    } else {
      setTarget({ kind: 'page', pageSlug: slug });
    }
  };

  if (loading) return <AdminLoading label="Opening Visual CMS Studio..." />;

  const filteredMedia = mediaAssets.filter(
    (m) =>
      !mediaQuery.trim() ||
      m.file_name.toLowerCase().includes(mediaQuery.toLowerCase()) ||
      (m.alt_text?.toLowerCase().includes(mediaQuery.toLowerCase()) ?? false)
  );

  const liveHref =
    activePageKey === 'home'
      ? '/'
      : activePageKey === 'product-detail'
        ? sampleProduct ? `/product/${sampleProduct.slug}` : '/products'
        : pages.find((p) => p.slug === activePageKey && !p.is_system)
          ? `/page/${activePageKey}`
          : `/${activePageKey}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
      {/* Studio Top Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] bg-white px-3 py-2 sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLeftPanel((v) => !v)}
            title={showLeftPanel ? 'Hide layers panel' : 'Show layers panel'}
            className={`hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors lg:flex ${
              showLeftPanel ? 'border-[#171717] bg-[#F8F8F8] text-[#171717]' : 'border-[#EAEAEA] text-[#737373]'
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-xs font-semibold text-[#171717]">Visual Studio</span>
          <SelectInput
            value={activePageKey}
            onChange={(e) => switchPage(e.target.value)}
            className="h-8 w-44 bg-[#F8F8F8] font-medium sm:w-52"
          >
            <option value="home">Page: Homepage (/)</option>
            <option value="product-detail">Template: Product Detail</option>
            <option value="products">Page: All Products (/products)</option>
            <option value="about">Page: About KOLEKT (/about)</option>
            <option value="contact">Page: Contact &amp; Store (/contact)</option>
            <option value="clubs">Page: Clubs Directory (/clubs)</option>
            <option value="categories">Page: Categories (/categories)</option>
            <option value="collections">Page: Collections (/collections)</option>
            <option value="brands">Page: Brands (/brands)</option>
            {pages.filter((p) => !p.is_system).map((p) => (
              <option key={p.id} value={p.slug}>Custom: {p.title} (/page/{p.slug})</option>
            ))}
          </SelectInput>
          {dirtyConfigs && <StatusBadge tone="amber">Unsaved Edits</StatusBadge>}
        </div>

        {/* Responsive Viewport + Zoom Fit Switcher */}
        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center gap-0.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-0.5">
            {[
              { id: 'desktop' as const, icon: Monitor, label: 'Desktop (1280px)' },
              { id: 'tablet' as const, icon: Tablet, label: 'Tablet (768px)' },
              { id: 'mobile' as const, icon: Smartphone, label: 'Mobile (390px)' },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewport(v.id)}
                  title={v.label}
                  className={`flex h-7 items-center gap-1 rounded-md px-2 text-[11px] font-medium ${
                    viewport === v.id ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-0.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              className={`h-7 rounded-md px-2 ${zoomMode === 'fit' ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373]'}`}
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('actual')}
              className={`h-7 rounded-md px-2 ${zoomMode === 'actual' ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373]'}`}
            >
              100%
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <a href={`${liveHref}?preview=1`} target="_blank" rel="noopener noreferrer" className={`${btnSecondary} h-8 px-2.5`}>
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Preview Tab</span>
          </a>
          <button type="button" disabled={saving || publishing} onClick={handleSaveDraftAll} className={`${btnSecondary} h-8 px-3`}>
            {saving && <Spinner className="h-3 w-3" />}
            Save Draft
          </button>
          <button type="button" disabled={saving || publishing} onClick={handlePublishAll} className={`${btnPrimary} h-8 px-3`}>
            {publishing && <Spinner className="h-3 w-3 text-white" />}
            Publish Live
          </button>
          <button
            type="button"
            onClick={() => setShowRightPanel((v) => !v)}
            title={showRightPanel ? 'Hide inspector panel' : 'Show inspector panel'}
            className={`hidden h-8 w-8 items-center justify-center rounded-lg border transition-colors lg:flex ${
              showRightPanel ? 'border-[#171717] bg-[#F8F8F8] text-[#171717]' : 'border-[#EAEAEA] text-[#737373]'
            }`}
          >
            <PanelRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* 3-Pane Studio Workspace */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
        {/* LEFT EXPLORER PANEL */}
        {showLeftPanel && (
        <aside className="flex max-h-60 w-full shrink-0 flex-col border-b border-[#EAEAEA] bg-white lg:max-h-none lg:w-64 lg:border-b-0 lg:border-r">
          <div className="grid grid-cols-5 border-b border-[#EAEAEA] bg-[#FAFAFA] p-1">
            {[
              { id: 'sections' as const, icon: LayoutList, label: 'Sections' },
              { id: 'nav' as const, icon: Navigation, label: 'Nav' },
              { id: 'banners' as const, icon: Layers, label: 'Banners' },
              { id: 'media' as const, icon: ImageIcon, label: 'Media' },
              { id: 'pages' as const, icon: FileText, label: 'Pages' },
            ].map((t) => {
              const Icon = t.icon;
              const active = leftTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setLeftTab(t.id);
                    if (t.id === 'sections' || t.id === 'banners') setActivePageKey('home');
                  }}
                  className={`flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium transition-colors ${
                    active ? 'bg-white text-[#171717] shadow-xs' : 'text-[#737373] hover:text-[#171717]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {/* TAB: SECTIONS */}
            {leftTab === 'sections' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Homepage Flow</span>
                  <button type="button" onClick={() => setAddSectionOpen(true)} className={`${btnSecondary} h-7 px-2 text-[11px]`}>
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>
                <div className="space-y-1.5">
                  {sections.map((sec, idx) => {
                    const selected = target?.kind === 'section' && target.sectionId === sec.id;
                    return (
                      <div
                        key={sec.id}
                        onClick={() => {
                          setActivePageKey('home');
                          setTarget(sec.type === 'hero_banner' ? { kind: 'banner', bannerId: banners[0]?.id } : { kind: 'section', sectionId: sec.id });
                        }}
                        className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-lg border px-2 py-2 text-xs transition-colors ${
                          selected ? 'border-[#171717] bg-[#F8F8F8]' : 'border-[#EAEAEA] hover:border-[#D4D4D4]'
                        } ${!sec.enabled ? 'opacity-50' : ''}`}
                      >
                        <div className="flex min-w-0 items-center gap-1">
                          <ReorderControls index={idx} total={sections.length} onMove={moveSection} />
                          <span className="truncate font-medium text-[#171717]">{sec.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSections((p) => p.map((s) => (s.id === sec.id ? { ...s, enabled: !s.enabled } : s)));
                            setDirtyConfigs(true);
                          }}
                          className="rounded p-1 text-[#737373] hover:bg-white hover:text-[#171717]"
                        >
                          {sec.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: NAV */}
            {leftTab === 'nav' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Navbar Links</span>
                  <button type="button" onClick={handleCreateNavItem} className={`${btnSecondary} h-7 px-2 text-[11px]`}>
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>
                {navItems.map((item, idx) => (
                  <div
                    key={item.id}
                    onClick={() => setTarget({ kind: 'navbar', itemId: item.id })}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-2.5 py-2 text-xs ${
                      target?.kind === 'navbar' && target.itemId === item.id
                        ? 'border-[#171717] bg-[#F8F8F8]'
                        : 'border-[#EAEAEA]'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      <ReorderControls
                        index={idx}
                        total={navItems.length}
                        onMove={async (from, to) => {
                          if (to < 0 || to >= navItems.length) return;
                          const next = [...navItems];
                          const [m] = next.splice(from, 1);
                          next.splice(to, 0, m);
                          setNavItems(next);
                          await adminApi.reorderNavItems(next.map((i) => i.id));
                        }}
                      />
                      <span className="truncate font-medium text-[#171717]">{item.label}</span>
                    </div>
                    {!item.is_active && <StatusBadge tone="amber">Off</StatusBadge>}
                  </div>
                ))}
              </div>
            )}

            {/* TAB: BANNERS */}
            {leftTab === 'banners' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Hero Slides</span>
                  <button type="button" onClick={handleCreateBanner} className={`${btnSecondary} h-7 px-2 text-[11px]`}>
                    <Plus className="h-3 w-3" />
                    Slide
                  </button>
                </div>
                {banners.map((b, idx) => (
                  <div
                    key={b.id}
                    onClick={() => {
                      setActivePageKey('home');
                      setTarget({ kind: 'banner', bannerId: b.id });
                    }}
                    className={`cursor-pointer overflow-hidden rounded-xl border ${
                      target?.kind === 'banner' && target.bannerId === b.id ? 'border-[#171717]' : 'border-[#EAEAEA]'
                    }`}
                  >
                    <div className="relative h-20 bg-[#171717]">
                      <img src={b.image_url} alt={b.headline} className="h-full w-full object-cover opacity-80" />
                      <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
                        {b.headline}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-2 py-1.5 text-[11px]">
                      <ReorderControls
                        index={idx}
                        total={banners.length}
                        onMove={async (from, to) => {
                          if (to < 0 || to >= banners.length) return;
                          const next = [...banners];
                          const [m] = next.splice(from, 1);
                          next.splice(to, 0, m);
                          setBanners(next);
                          await adminApi.reorderBanners(next.map((x) => x.id));
                        }}
                      />
                      <StatusBadge tone={b.is_active ? 'green' : 'neutral'}>{b.is_active ? 'Active' : 'Off'}</StatusBadge>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: MEDIA */}
            {leftTab === 'media' && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <TextInput
                    type="search"
                    value={mediaQuery}
                    onChange={(e) => setMediaQuery(e.target.value)}
                    placeholder="Filter images..."
                    className="h-8"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => handleUploadMedia(e.target.files)}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className={`${btnPrimary} h-8 shrink-0 px-2.5`}
                    title="Upload image"
                  >
                    <Upload className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {filteredMedia.map((a) => (
                    <div
                      key={a.id}
                      onClick={() => {
                        setTarget({ kind: 'media', assetId: a.id });
                        adminApi.getMediaUsage(a.id).then((r) => setMediaUsages(r.usages)).catch(() => {});
                      }}
                      className={`group cursor-pointer overflow-hidden rounded-lg border bg-[#F8F8F8] ${
                        target?.kind === 'media' && target.assetId === a.id ? 'border-[#171717]' : 'border-[#EAEAEA]'
                      }`}
                    >
                      <div className="relative aspect-square p-1">
                        <img src={a.url} alt={a.alt_text || a.file_name} className="h-full w-full object-contain" />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard?.writeText(a.url);
                            setCopiedId(a.id);
                            setTimeout(() => setCopiedId(null), 1200);
                            toast('Copied image URL');
                          }}
                          className="absolute right-1 top-1 hidden rounded bg-white/95 p-1 text-[#171717] shadow-xs group-hover:block"
                          title="Copy URL"
                        >
                          {copiedId === a.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        </button>
                      </div>
                      <p className="truncate bg-white px-1.5 py-1 text-[10px] text-[#525252]">{a.file_name}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PAGES */}
            {leftTab === 'pages' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Pages &amp; Templates</span>
                  <button type="button" onClick={() => setAddPageOpen(true)} className={`${btnSecondary} h-7 px-2 text-[11px]`}>
                    <Plus className="h-3 w-3" />
                    Page
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => switchPage('product-detail')}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs ${
                    activePageKey === 'product-detail' ? 'border-[#171717] bg-[#F8F8F8] font-semibold' : 'border-[#EAEAEA]'
                  }`}
                >
                  <span>Product Detail Template</span>
                  <StatusBadge tone="neutral">Template</StatusBadge>
                </button>

                {pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => switchPage(p.slug)}
                    className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs ${
                      activePageKey === p.slug ? 'border-[#171717] bg-[#F8F8F8] font-semibold' : 'border-[#EAEAEA]'
                    }`}
                  >
                    <span className="truncate">{p.title}</span>
                    <StatusBadge tone={p.is_active && p.status === 'published' ? 'green' : 'amber'}>
                      {p.is_system ? 'Sys' : 'Custom'}
                    </StatusBadge>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
        )}

        {/* CENTER LIVE INTERACTIVE PLAYGROUND */}
        <StudioCanvas
          activePageKey={activePageKey}
          viewport={viewport}
          zoomMode={zoomMode}
          target={target}
          onSelectTarget={setTarget}
          homeData={homeData}
          sampleProduct={sampleProduct}
          navItems={navItems}
          navbarConfig={navbarConfig}
          banners={banners}
          bannerSettings={bannerSettings}
          sections={sections}
          pages={pages}
          pdConfig={pdConfig}
          onMoveSection={moveSection}
          onToggleSection={(id) => {
            setSections((p) => p.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)));
            setDirtyConfigs(true);
          }}
        />

        {/* RIGHT VISUAL INSPECTOR PANEL */}
        {showRightPanel && (
        <aside className="max-h-72 w-full shrink-0 overflow-y-auto border-t border-[#EAEAEA] bg-white lg:max-h-none lg:w-80 lg:border-l lg:border-t-0">
          <StudioInspector
            target={target}
            navbarConfig={navbarConfig}
            onChangeNavbarConfig={(n) => {
              setNavbarConfig(n);
              setDirtyConfigs(true);
            }}
            navItems={navItems}
            onSaveNavItem={handleSaveNavItem}
            onDeleteNavItem={handleDeleteNavItem}
            banners={banners}
            bannerSettings={bannerSettings}
            onChangeBannerSettings={(b) => {
              setBannerSettings(b);
              setDirtyConfigs(true);
            }}
            onSaveBanner={handleSaveBanner}
            onDeleteBanner={handleDeleteBanner}
            sections={sections}
            onChangeSection={(nextSec) => {
              setSections((p) => p.map((s) => (s.id === nextSec.id ? nextSec : s)));
              setDirtyConfigs(true);
            }}
            onDeleteSection={(id) => {
              setSections((p) => p.filter((s) => s.id !== id));
              setTarget(null);
              setDirtyConfigs(true);
            }}
            pages={pages}
            onSavePage={handleSavePage}
            onDeletePage={handleDeletePage}
            pdConfig={pdConfig}
            onChangePdConfig={(nextPd) => {
              setPdConfig(nextPd);
              setDirtyConfigs(true);
            }}
            mediaAssets={mediaAssets}
            mediaUsages={mediaUsages}
            onSaveMedia={async (a) => {
              setMediaAssets((prev) => prev.map((x) => (x.id === a.id ? a : x)));
              await adminApi.updateMedia(a.id, a);
            }}
            onDeleteMedia={(asset) => setDelMediaConfirm({ asset, force: false })}
          />
        </aside>
        )}
      </div>

      {/* Add Homepage Section Modal */}
      <AdminModal
        open={addSectionOpen}
        title="Add Section to Homepage"
        onClose={() => setAddSectionOpen(false)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setAddSectionOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={addSection} className={btnPrimary}>Add Section</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Section Type">
            <SelectInput value={newSecType} onChange={(e) => setNewSecType(e.target.value as HomepageSectionType)}>
              {SECTION_TYPES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </SelectInput>
          </FormField>
          <FormField label="Section Label">
            <TextInput value={newSecName} onChange={(e) => setNewSecName(e.target.value)} placeholder="e.g. Seasonal Promo" />
          </FormField>
        </div>
      </AdminModal>

      {/* Add Custom Page Modal */}
      <AdminModal
        open={addPageOpen}
        title="Create Custom Informational Page"
        onClose={() => setAddPageOpen(false)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setAddPageOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={handleCreateCustomPage} className={btnPrimary}>Create &amp; Edit</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Page Title" required>
            <TextInput value={newPageTitle} onChange={(e) => setNewPageTitle(e.target.value)} placeholder="e.g. How to Order" />
          </FormField>
          <FormField label="Slug (optional)" hint="Served at /page/:slug">
            <TextInput value={newPageSlug} onChange={(e) => setNewPageSlug(e.target.value)} placeholder="how-to-order" />
          </FormField>
        </div>
      </AdminModal>

      <ConfirmDialog
        open={delMediaConfirm !== null}
        title={delMediaConfirm?.force ? 'Force Delete Media In Use?' : 'Delete Media Asset?'}
        message={
          delMediaConfirm?.force
            ? `This image is referenced in ${mediaUsages.map((u) => `${u.resource} (${u.count})`).join(', ')}. Delete anyway?`
            : 'Permanently delete this asset from Media Library?'
        }
        confirmLabel="Delete"
        danger
        onCancel={() => setDelMediaConfirm(null)}
        onConfirm={async () => {
          if (!delMediaConfirm) return;
          try {
            await adminApi.deleteMedia(delMediaConfirm.asset.id, delMediaConfirm.force);
            setMediaAssets((prev) => prev.filter((x) => x.id !== delMediaConfirm.asset.id));
            setTarget(null);
            setDelMediaConfirm(null);
            toast('Media deleted.');
          } catch (err) {
            if (err instanceof AdminApiError && err.status === 409) {
              setMediaUsages((err.data.usages as { resource: string; count: number }[]) || []);
              setDelMediaConfirm({ asset: delMediaConfirm.asset, force: true });
            } else {
              toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
            }
          }
        }}
      />
    </div>
  );
}

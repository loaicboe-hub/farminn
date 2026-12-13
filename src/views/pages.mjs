import { escapeHtml } from '../../foundation/security/input-sanitizer.mjs';
import { roleLabel, statusLabel } from '../utils/labels.mjs';

function formatEgp(val) {
  if (!val) return '0';
  return Number(val).toLocaleString('en-US');
}

export function renderHomePage({ lang, farms = [], locations = [], categories = [], suppliers = [], hr = [], settings = {}, stats = {}, marketIndex = [], openManagement = [] }) {
  const isRtl = lang === 'ar';

  return `
    <!-- Hero Section with Agricultural Farmland Banner -->
    <section class="hero-banner-section">
      <div style="position: absolute; inset: 0; opacity: 0.12; background-image: radial-gradient(#d97706 1px, transparent 1px); background-size: 24px 24px; pointer-events: none;"></div>
      
      <div class="container stack" style="gap: var(--space-6); position: relative; z-index: 2;">
        <div style="max-inline-size: 800px;">
          <div style="display: inline-flex; align-items: center; gap: 8px; background: rgba(217, 119, 6, 0.25); border: 1px solid rgba(217, 119, 6, 0.45); padding: 6px 14px; border-radius: 9999px; font-size: 0.85rem; font-weight: 700; color: #fde68a; margin-bottom: 0.75rem;">
            <span>★</span> ${isRtl ? 'المنصة المتخصصة الأولى في مصر للأراضي والمزارع' : "Egypt's Premier Dedicated Agricultural Platform"}
          </div>
          <h1 style="font-size: clamp(2rem, 1.8rem + 2vw, 3.2rem); font-weight: 800; line-height: 1.18; color: #ffffff; margin-bottom: 0.75rem; letter-spacing: -0.02em;">
            ${isRtl ? 'سوق المزارع، الإدارة الاحترافية، وفرص الاستثمار الزراعي' : 'Buy, Sell, and Manage Verified Farms Across Egypt'}
          </h1>
          <p style="font-size: clamp(1rem, 2vw, 1.15rem); color: #d4ebd4; line-height: 1.6; margin: 0;">
            ${isRtl ? 'منصة فارم إن تجمع بين أصحاب المزارع والمستثمرين ومديري المزارع المحترفين وكبرى شركات التوريدات الزراعية في بيئة موثقة وشفافة.' : 'Connect directly with verified farm owners, certified agronomists, joint venture investors, and equipment suppliers.'}
          </p>
        </div>

        <div class="grid grid--cols-2" style="gap:1rem">
          <a href="/${lang}/quick-buy" class="card" style="text-decoration:none;background:#fff">
            <strong>${isRtl ? 'شراء سريع' : 'Quick Buy'}</strong>
            <span style="display:block;color:var(--color-text-muted)">${isRtl ? 'أخبرنا بالمزرعة المطلوبة والكاش والأصول المتاحة للمبادلة.' : 'Tell us the farm you want, available cash and exchange assets.'}</span>
          </a>
          <a href="/${lang}/quick-sell" class="card" style="text-decoration:none;background:#fff">
            <strong>${isRtl ? 'بيع سريع' : 'Quick Sell'}</strong>
            <span style="display:block;color:var(--color-text-muted)">${isRtl ? 'طلب مساعدة لبيع مزرعتك مع تقسيط أو مبادلة.' : 'Request assisted sale with installments or exchange.'}</span>
          </a>
        </div>

        <!-- Hero Search Filter Box with Keyword Search, Purpose, Governorate, and Area -->
        <div class="hero-search-box">
          <form action="/${lang}/farms" method="GET" class="hero-filter-grid">
            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'كلمة البحث / المحصول' : 'Search / Crops'}</label>
              <input type="text" name="q" placeholder="${isRtl ? 'مثال: زيتون، نخيل، طريق مصر إسكندرية...' : 'e.g. Olives, Dates, Cairo-Alex Road...'}" class="form-control">
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'الغرض' : 'Purpose'}</label>
              <select name="purpose" class="form-control" onchange="this.form.action = (this.value === 'management' ? '/${lang}/management' : this.value === 'partnerships' ? '/${lang}/partnerships' : this.value === 'suppliers' ? '/${lang}/suppliers' : '/${lang}/farms')">
                <option value="all">${isRtl ? 'الكل (بيع وإيجار)' : 'All (Sale & Rent)'}</option>
                <option value="sale">${isRtl ? 'مزارع للبيع' : 'Farms for Sale'}</option>
                <option value="rent">${isRtl ? 'مزارع للإيجار' : 'Farms for Rent'}</option>
                <option value="management">${isRtl ? 'إدارة وتشغيل المزارع' : 'Farm Management'}</option>
                <option value="partnerships">${isRtl ? 'الشراكات والاستثمار' : 'Joint Ventures & Investment'}</option>
                <option value="suppliers">${isRtl ? 'شركات الموردين' : 'Suppliers Directory'}</option>
              </select>
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'المحافظة / النطاق' : 'Governorate / Region'}</label>
              <select name="gov" class="form-control">
                <option value="all">${isRtl ? 'كافة المحافظات' : 'All Governorates'}</option>
                ${locations.map(loc => `
                  <option value="${escapeHtml(loc.slug)}">${isRtl ? escapeHtml(loc.name_ar) : escapeHtml(loc.name_en)}</option>
                `).join('')}
              </select>
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'أقل مساحة (فدان)' : 'Min Area (Feddan)'}</label>
              <input type="number" name="minArea" placeholder="${isRtl ? 'مثال: 10' : 'e.g. 10'}" class="form-control" min="0">
            </div>

            <div class="form-group" style="margin:0"><label>${isRtl ? 'نوع المزرعة' : 'Farm type'}</label>
              <select name="type" class="form-control"><option value="">${isRtl ? 'كل الأنواع' : 'All types'}</option>
              <option value="vegetable">${isRtl ? 'خضروات' : 'Vegetables'}</option><option value="fruit">${isRtl ? 'فاكهة' : 'Fruit'}</option>
              <option value="livestock">${isRtl ? 'إنتاج حيواني' : 'Livestock'}</option><option value="mixed">${isRtl ? 'مختلطة' : 'Mixed'}</option>
              <option value="poultry">${isRtl ? 'دواجن' : 'Poultry'}</option></select></div>
            <div class="form-group" style="margin:0"><label>${isRtl ? 'أقصى مساحة (فدان)' : 'Max area (feddan)'}</label><input type="number" name="maxArea" min="0" class="form-control"></div>
            <div class="form-group" style="margin:0"><label>${isRtl ? 'الميزانية من (جنيه)' : 'Budget from (EGP)'}</label><input type="number" name="minPrice" min="0" class="form-control"></div>
            <div class="form-group" style="margin:0"><label>${isRtl ? 'الميزانية إلى (جنيه)' : 'Budget to (EGP)'}</label><input type="number" name="maxPrice" min="0" class="form-control"></div>
            <div class="hero-filter-actions">
              <button type="submit" class="btn btn--primary" style="width: ${formatEgp(stats.listings || 0)}; height: 44px; font-weight: 700; font-size: 1rem; background: var(--color-accent); border-color: var(--color-accent);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                ${isRtl ? 'بحث في المزارع' : 'Search Farms'}
              </button>
            </div>
          </form>
        </div>

        <!-- Quick Platform Actions -->
        <div class="cluster" style="gap: 12px; font-size: 0.9rem;">
          <span style="color: #c0d8c0; font-weight: 600;">${isRtl ? 'وصول سريع:' : 'Quick access:'}</span>
          <a href="/${lang}/quick-buy" style="color: #ffffff; text-decoration: underline; font-weight: 600;">${isRtl ? 'شراء سريع مع أصول' : 'Quick Buy with Assets'}</a>
          <span style="color: #586859;">•</span>
          <a href="/${lang}/quick-sell" style="color: #ffffff; text-decoration: underline; font-weight: 600;">${isRtl ? 'بيع سريع بمساعدة الإدارة' : 'Quick Sell Assisted'}</a>
          <span style="color: #586859;">•</span>
          <a href="/${lang}/management" style="color: #ffffff; text-decoration: underline; font-weight: 600;">${isRtl ? 'طلب إدارة وتشغيل مزرعة' : 'Request Farm Management'}</a>
        </div>
      </div>
    </section>

    <!-- Featured Farms Section (Immediately After Hero Search Filter on Mobile & Desktop) -->
    <section class="featured-farms-section" style="background: var(--color-surface-alt); padding-block: clamp(2rem, 4vw, 3.5rem); border-top: 1px solid var(--color-border); border-bottom: 1px solid var(--color-border);">
      <div class="container stack" style="gap: var(--space-6);">
        <div class="cluster" style="justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px;">
          <div>
            <span style="color: var(--color-accent); font-weight: 700; font-size: 0.85rem; text-transform: uppercase;">
              ${isRtl ? 'فرص مميزة وموثقة' : 'Verified Opportunities'}
            </span>
            <h2 style="font-size: clamp(1.5rem, 3vw, 2rem); font-weight: 800; color: var(--color-secondary); margin: 4px 0 0;">
              ${isRtl ? 'أحدث المزارع المعروضة' : 'Featured Farm Listings'}
            </h2>
          </div>
          <a href="/${lang}/farms" class="btn btn--outline btn--sm">
            ${isRtl ? 'مشاهدة كافة المزارع' : 'View All Farms'} &rarr;
          </a>
        </div>

        <div class="cluster" style="gap:.5rem;flex-wrap:wrap">
          <a class="btn btn--sm btn--primary" href="/${lang}/farms">${isRtl ? 'الكل' : 'All'}</a>
          <a class="btn btn--sm btn--outline" href="/${lang}/farms?listing=sale">${isRtl ? 'للبيع' : 'For sale'}</a>
          <a class="btn btn--sm btn--outline" href="/${lang}/farms?listing=rent">${isRtl ? 'للإيجار' : 'For rent'}</a>
          <a class="btn btn--sm btn--ghost" href="/${lang}/farms?sort=newest">${isRtl ? 'الأحدث' : 'Newest'}</a>
          <a class="btn btn--sm btn--ghost" href="/${lang}/farms?sort=price_asc">${isRtl ? 'السعر: من الأقل' : 'Price low to high'}</a>
          <a class="btn btn--sm btn--ghost" href="/${lang}/farms?sort=price_desc">${isRtl ? 'السعر: من الأعلى' : 'Price high to low'}</a>
        </div>
        <div class="grid grid--cols-3" style="gap: var(--space-6);">
          ${farms.slice(0, 6).map(f => {
            const purposeClass = f.purpose === 'sale' ? 'purpose--sale' : f.purpose === 'rent' ? 'purpose--rent' : 'purpose--both';
            const purposeLabel = f.purpose === 'sale' ? (isRtl ? 'للبيع' : 'For Sale') : f.purpose === 'rent' ? (isRtl ? 'للإيجار' : 'For Rent') : (isRtl ? 'بيع / إيجار' : 'Sale or Rent');
            const title = isRtl ? (f.title_ar || f.title_en) : f.title_en;
            const govName = isRtl ? (f.gov_name_ar || f.gov_name_en) : f.gov_name_en;
            const img = f.cover_image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80';

            return `
              <article class="farm-card">
                <div class="farm-card__image-wrap">
                  <img src="${escapeHtml(img)}" alt="${escapeHtml(title)}" class="farm-card__image" loading="lazy">
                  <span class="farm-card__badge-purpose ${purposeClass}">${purposeLabel}</span>
                  ${f.is_featured ? `<span style="position: absolute; top: 12px; inset-inline-end: 12px; background: #d97706; color: #fff; font-size: 0.72rem; font-weight: 700; padding: 4px 8px; border-radius: 4px;">★ ${isRtl ? 'مميزة' : 'Featured'}</span>` : ''}
                </div>

                <div class="stack" style="padding: var(--space-5); gap: var(--space-3); flex: 1; justify-content: space-between;">
                  <div class="stack" style="gap: var(--space-2);">
                    <div class="cluster" style="font-size: 0.85rem; color: var(--color-text-muted); gap: 6px;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                      ${escapeHtml(govName)}
                    </div>

                    <h3 style="font-size: 1.15rem; font-weight: 700; line-height: 1.35; margin: 0;">
                      <a href="/${lang}/farms/${escapeHtml(f.slug)}" style="color: var(--color-text); text-decoration: none;">
                        ${escapeHtml(title)}
                      </a>
                    </h3>

                    <!-- Specs row -->
                    <div class="cluster" style="gap: 6px; margin-top: 4px;">
                      <span class="spec-pill">
                        <strong>${f.area_feddan}</strong> ${isRtl ? 'فدان' : 'Feddan'}
                      </span>
                      <span class="spec-pill">
                        ${f.water_source === 'nile' ? (isRtl ? 'نيل بحاري' : 'Nile Water') : (isRtl ? 'بئر ارتوازي' : 'Well Water')}
                      </span>
                      <span class="spec-pill">
                        ${f.electricity_source === 'solar' ? (isRtl ? 'طاقة شمسية' : 'Solar') : (isRtl ? 'كهرباء شبكة' : 'Grid Power')}
                      </span>
                    </div>
                  </div>

                  <div style="border-top: 1px solid var(--color-border); padding-top: var(--space-3); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="font-size: 0.75rem; color: var(--color-text-muted); font-weight: 600;">
                        ${f.purpose === 'rent' ? (isRtl ? 'القيمة الإيجارية السنوية' : 'Annual Rent') : (isRtl ? 'السعر الإجمالي' : 'Total Price')}
                      </div>
                      <div style="font-size: 1.2rem; font-weight: 800; color: var(--color-primary);">
                        ${formatEgp(f.price)} <span style="font-size: 0.8rem; font-weight: 600;">${isRtl ? 'جنيه' : 'EGP'}</span>
                      </div>
                    </div>
                    <a href="/${lang}/farms/${escapeHtml(f.slug)}" class="btn btn--sm btn--outline">
                      ${isRtl ? 'التفاصيل' : 'Details'} &rarr;
                    </a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    </section>

    <!-- Stats Ribbon -->
    <section style="background: #ffffff; border-bottom: 1px solid var(--color-border); padding-block: var(--space-6);">
      <div class="container grid grid--cols-4" style="text-align: center; gap: var(--space-4);">
        <div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--color-primary); line-height: 1;">${formatEgp(stats.feddans || 0)}</div>
          <div style="font-size: 0.88rem; color: var(--color-text-muted); font-weight: 600; margin-top: 4px;">
            ${isRtl ? 'فدان في إعلانات معتمدة' : 'Feddans in approved listings'}
          </div>
        </div>
        <div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--color-primary); line-height: 1;">${formatEgp(stats.listings || 0)}</div>
          <div style="font-size: 0.88rem; color: var(--color-text-muted); font-weight: 600; margin-top: 4px;">
            ${isRtl ? 'إعلان مزرعة منشور' : 'Published farm listings'}
          </div>
        </div>
        <div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--color-primary); line-height: 1;">${formatEgp(stats.opportunities || 0)}</div>
          <div style="font-size: 0.88rem; color: var(--color-text-muted); font-weight: 600; margin-top: 4px;">
            ${isRtl ? 'فرصة منشورة' : 'Published opportunities'}
          </div>
        </div>
        <div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--color-primary); line-height: 1;">${formatEgp(stats.governorates || 0)}</div>
          <div style="font-size: 0.88rem; color: var(--color-text-muted); font-weight: 600; margin-top: 4px;">
            ${isRtl ? 'محافظات بها إعلانات' : 'Governorates with listings'}
          </div>
        </div>
      </div>
    </section>

    <section class="container" style="padding-block:3rem">
      <div class="grid grid--cols-2" style="gap:2rem;align-items:center">
        <div><span class="brand-logo-surface" style="inline-size:96px"><img src="${escapeHtml(settings.logo_url || '/public/assets/farminn-logo.svg')}" alt="Farm INN" width="117" height="82"></span>
        <h2>${isRtl ? 'عن فارم إن ومراجعة ما قبل النشر' : 'About Farm INN and review before publishing'}</h2>
        <p>${isRtl ? 'تُراجع المزارع وطلبات الإدارة والشراكات والموردون والكوادر قبل ظهورها علنًا، ولا تُعرض أرقام إلا من بيانات حقيقية في قاعدة البيانات.' : 'Farms, management and partnership requests, suppliers and HR profiles are reviewed before public display, and statistics come only from real database records.'}</p></div>
        <div class="grid grid--cols-3" style="gap:1rem">
          <a class="card" href="/${lang}/farms" style="text-decoration:none"><strong>${isRtl ? 'مشترون ومستأجرون' : 'Buyers & renters'}</strong><span style="display:block">${isRtl ? 'ابحث وقارن واطلب معاينة' : 'Search, compare and request visits'}</span></a>
          <a class="card" href="/${lang}/my/farms/new" style="text-decoration:none"><strong>${isRtl ? 'أصحاب مزارع' : 'Farm owners'}</strong><span style="display:block">${isRtl ? 'اعرض مزرعتك أو اطلب مديرًا' : 'List a farm or request a manager'}</span></a>
          <a class="card" href="/${lang}/my/professional" style="text-decoration:none"><strong>${isRtl ? 'مديرون ومهنيون' : 'Managers & professionals'}</strong><span style="display:block">${isRtl ? 'أنشئ ملفك وقدم عروض إدارة' : 'Create a profile and submit proposals'}</span></a>
        </div>
      </div>
      <div class="grid grid--cols-2" style="gap:1rem;margin-top:2rem">
        <div class="card"><h3>${isRtl ? 'لأصحاب المزارع' : 'For farm owners'}</h3><p>${isRtl ? 'اطلب إدارة أو إشرافًا واستقبل عروضًا بخبرات ومراجع.' : 'Request management or supervision and receive proposals with experience and references.'}</p><a class="btn btn--primary btn--sm" href="/${lang}/my/management/new">${isRtl ? 'اطلب مديرًا' : 'Request a manager'}</a></div>
        <div class="card"><h3>${isRtl ? 'للمديرين' : 'For managers'}</h3><p>${isRtl ? 'تصفح الطلبات المفتوحة وقدم عرضك وتابع حالته.' : 'Browse open requests, submit a proposal and track its status.'}</p><a class="btn btn--outline btn--sm" href="/${lang}/management">${isRtl ? 'الطلبات المفتوحة' : 'Open requests'}</a></div>
      </div>
      ${openManagement.length ? `<h3 style="margin-top:2rem">${isRtl ? 'طلبات إدارة مفتوحة' : 'Open management requests'}</h3><div class="grid grid--cols-3" style="gap:1rem">${openManagement.map(r => `<article class="card"><strong>${escapeHtml(isRtl ? r.title_ar : r.title_en)}</strong><div>${escapeHtml(isRtl ? r.gov_name_ar : r.gov_name_en)} · ${r.area_feddan} ${isRtl ? 'فدان' : 'feddan'}</div><div>${r.proposals_count || 0} ${isRtl ? 'عرض' : 'proposals'}</div><a href="/${lang}/management">${isRtl ? 'التفاصيل وتقديم عرض' : 'Details and propose'}</a></article>`).join('')}</div>` : ''}
    </section>

    <!-- Core Platform Modules Showcase -->
    <section style="padding-block: var(--space-12);">
      <div class="container stack" style="gap: var(--space-8);">
        <div style="text-align: center; max-inline-size: 700px; margin-inline: auto;">
          <h2 style="font-size: 2rem; font-weight: 800; color: var(--color-secondary); margin-bottom: 0.5rem;">
            ${isRtl ? 'منظومة فارم إن المتكاملة' : 'FARMINN Integrated Ecosystem'}
          </h2>
          <p style="color: var(--color-text-muted); margin: 0;">
            ${isRtl ? 'كل ما تحتاجه لإنجاح استثمارك الزراعي تحت مظلة واحدة آمنة ومدروسة.' : 'Everything you need to buy, manage, and scale your agricultural enterprise.'}
          </p>
        </div>

        <div class="grid grid--cols-3" style="gap: var(--space-6);">
          <!-- Module 1: Farms Marketplace -->
          <div class="card stack" style="justify-content: space-between; border-top: 4px solid var(--color-primary);">
            <div class="stack" style="gap: var(--space-3);">
              <div style="width: 50px; height: 50px; border-radius: 12px; background: var(--color-primary-soft); color: var(--color-primary); display: flex; align-items: center; justify-content: center;">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z"/></svg>
              </div>
              <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0;">${isRtl ? 'سوق المزارع (بيع وإيجار)' : 'Farms Marketplace'}</h3>
              <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
                ${isRtl ? 'تصفح مزارع منتجة وأراضٍ مستصلحة مع مواصفات فنية دقيقة لملوحة المياه، شبكات الري، مصادر الطاقة، ونوعية التربة.' : 'Verified productive orchards and reclaimed lands with verified water salinity, irrigation networks, and clear legal deeds.'}
              </p>
            </div>
            <a href="/${lang}/farms" class="btn btn--secondary btn--sm" style="margin-top: 1rem;">
              ${isRtl ? 'استعراض المزارع' : 'Browse Farms'} &rarr;
            </a>
          </div>

          <!-- Module 2: Farm Management -->
          <div class="card stack" style="justify-content: space-between; border-top: 4px solid var(--color-accent);">
            <div class="stack" style="gap: var(--space-3);">
              <div style="width: 50px; height: 50px; border-radius: 12px; background: var(--color-accent-soft); color: var(--color-accent); display: flex; align-items: center; justify-content: center;">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
              </div>
              <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0;">${isRtl ? 'إدارة وتشغيل المزارع' : 'Farm Management'}</h3>
              <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
                ${isRtl ? 'لأصحاب المزارع: اطلب إدارة متكاملة لمزرعتك وتلقَّ عروض تشغيل تفصيلية من نخبة المهندسين الزراعيين المرخصين.' : 'Request full-scale operational management or submit management proposals as a certified agricultural consultant.'}
              </p>
            </div>
            <a href="/${lang}/management" class="btn btn--secondary btn--sm" style="margin-top: 1rem;">
              ${isRtl ? 'سوق الإدارة' : 'Management Hub'} &rarr;
            </a>
          </div>

          <!-- Module 3: Partnerships & Investment -->
          <div class="card stack" style="justify-content: space-between; border-top: 4px solid #0369a1;">
            <div class="stack" style="gap: var(--space-3);">
              <div style="width: 50px; height: 50px; border-radius: 12px; background: #e0f2fe; color: #0369a1; display: flex; align-items: center; justify-content: center;">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
              </div>
              <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0;">${isRtl ? 'الشراكات والاستثمار' : 'Joint Ventures & Capital'}</h3>
              <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
                ${isRtl ? 'فرص استثمارية مدروسة للدخول كشريك مالي أو شريك تشغيلي في مشاريع زراعية قائمة أو توسعات نخيل وإنتاج حيواني.' : 'Explore vetted agricultural investment deals, capital partnerships, and operating land-share agreements.'}
              </p>
            </div>
            <a href="/${lang}/partnerships" class="btn btn--secondary btn--sm" style="margin-top: 1rem;">
              ${isRtl ? 'فرص الشراكة' : 'Explore Partnerships'} &rarr;
            </a>
          </div>
        </div>

        <!-- Secondary modules: Quick Buy, Quick Sell, Suppliers, HR -->
        <div class="grid grid--cols-4" style="gap: var(--space-4); margin-top: 1rem;">
          <a href="/${lang}/quick-buy" class="card" style="text-decoration: none; border-inline-start: 4px solid var(--color-primary); padding: var(--space-4);">
            <strong style="color: var(--color-secondary); display: block; margin-bottom: 4px;">${isRtl ? 'شراء سريع مع أصول' : 'Quick Buy with Assets'}</strong>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'حدد سيولتك وأصولك المقترحة للمبادلة' : 'Submit budget & trade existing assets'}</span>
          </a>

          <a href="/${lang}/quick-sell" class="card" style="text-decoration: none; border-inline-start: 4px solid var(--color-accent); padding: var(--space-4);">
            <strong style="color: var(--color-secondary); display: block; margin-bottom: 4px;">${isRtl ? 'بيع سريع بمساعدة الإدارة' : 'Quick Sell Assisted'}</strong>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'تسهيلات بيع، تقسيط ومبادلة' : 'Assisted sale with installment options'}</span>
          </a>

          <a href="/${lang}/suppliers" class="card" style="text-decoration: none; border-inline-start: 4px solid #059669; padding: var(--space-4);">
            <strong style="color: var(--color-secondary); display: block; margin-bottom: 4px;">${isRtl ? 'دليل الموردين المعتمدين' : 'Suppliers Directory'}</strong>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'شبكات ري، طاقة شمسية، ومعدات' : 'Irrigation, solar pumping & machinery'}</span>
          </a>

          <a href="/${lang}/human-resources" class="card" style="text-decoration: none; border-inline-start: 4px solid #7c3aed; padding: var(--space-4);">
            <strong style="color: var(--color-secondary); display: block; margin-bottom: 4px;">${isRtl ? 'الكوادر الزراعية' : 'Human Resources'}</strong>
            <span style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'مهندسون، مديرو مزارع، وبيطريون' : 'Agronomists, managers & specialists'}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section id="how-it-works" style="padding-block: var(--space-12);">
      <div class="container stack" style="gap: var(--space-8);">
        <div style="text-align: center; max-inline-size: 650px; margin-inline: auto;">
          <h2 style="font-size: 2rem; font-weight: 800; color: var(--color-secondary); margin-bottom: 0.5rem;">
            ${isRtl ? 'كيف تعمل منصة فارم إن' : 'How FARMINN Operates'}
          </h2>
          <p style="color: var(--color-text-muted); margin: 0;">
            ${isRtl ? 'إجراءات احترافية تضمن سلامة الصفقات وتجنيب المستثمرين المخاطر الزراعية والقانونية.' : 'A transparent process ensuring legal compliance, agronomic verification, and successful contracts.'}
          </p>
        </div>

        <div class="grid grid--cols-3" style="gap: var(--space-6);">
          <div class="card stack" style="gap: var(--space-3); text-align: center; align-items: center;">
            <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--color-primary-soft); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; font-weight: 800;">
              1
            </div>
            <h3 style="font-size: 1.2rem; font-weight: 700; margin: 0;">${isRtl ? 'المعاينة والفحص الفني' : 'Technical & Legal Review'}</h3>
            <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
              ${isRtl ? 'مراجعة أوراق الملكية المشهرة، تراخيص حفر الآبار، ملوحة المياه (PPM)، وتحاليل التربة قبل اعتماد ونشر أي مزرعة.' : 'Verification of notarized title deeds, water permits, well salinity tests, and soil reports prior to listing.'}
            </p>
          </div>

          <div class="card stack" style="gap: var(--space-3); text-align: center; align-items: center;">
            <div style="width: 56px; height: 56px; border-radius: 50%; background: var(--color-accent-soft); color: var(--color-accent); display: flex; align-items: center; justify-content: center; font-size: 1.4rem; font-weight: 800;">
              2
            </div>
            <h3 style="font-size: 1.2rem; font-weight: 700; margin: 0;">${isRtl ? 'الإدارة والتشغيل الاحترافي' : 'Turnkey Operations'}</h3>
            <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
              ${isRtl ? 'توصيل المزارع بنخبة مديري المزارع والمهندسين الزراعيين لتقديم برامج تسميد وتشغيل ومكافحة بمعايير التصدير.' : 'Matching farm owners with verified agronomists to operate irrigation, fertilization, and export harvesting.'}
            </p>
          </div>

          <div class="card stack" style="gap: var(--space-3); text-align: center; align-items: center;">
            <div style="width: 56px; height: 56px; border-radius: 50%; background: #e0f2fe; color: #0369a1; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; font-weight: 800;">
              3
            </div>
            <h3 style="font-size: 1.2rem; font-weight: 700; margin: 0;">${isRtl ? 'تكامل الموردين والشراكات' : 'Suppliers & Ecosystem'}</h3>
            <p style="font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; margin: 0;">
              ${isRtl ? 'توفير التقاوي والشتلات المعتمدة ومحطات الطاقة الشمسية مع إمكانية مبادلة الأصول وإبرام شراكات استثمارية.' : 'Direct access to certified suppliers of solar pumps, drip networks, and seedlings with flexible deal structures.'}
            </p>
          </div>
        </div>
        <div style="margin-top:2rem">
          <div class="cluster" role="tablist" style="gap:.5rem">
            ${[['buyers',isRtl?'المشترون والمستأجرون':'Buyers & renters'],['owners',isRtl?'أصحاب المزارع':'Farm owners'],['managers',isRtl?'المديرون':'Managers']].map(([key,label],idx)=>`<button type="button" class="btn btn--sm ${idx===0?'btn--primary':'btn--outline'}" data-how-tab="${key}">${label}</button>`).join('')}
          </div>
          ${[
            ['buyers',[isRtl?'ابحث بالمحافظة والنوع والمساحة والميزانية':'Search by governorate, type, area and budget',isRtl?'قارن المزارع واحفظ المفضلة':'Compare farms and save favorites',isRtl?'تواصل أو اطلب معاينة':'Inquire or request a visit',isRtl?'تحقق قانونيًا وفنيًا قبل التعاقد':'Complete legal and technical checks before contracting']],
            ['owners',[isRtl?'أنشئ حسابك برقم الموبايل':'Create your account by mobile',isRtl?'أضف المزرعة أو طلب الإدارة':'Add a farm or management request',isRtl?'انتظر مراجعة ما قبل النشر':'Wait for pre-publication review',isRtl?'استقبل الطلبات والعروض وتابعها':'Receive and manage inquiries and proposals']],
            ['managers',[isRtl?'أنشئ ملفك المهني':'Create your professional profile',isRtl?'تصفح طلبات الإدارة المفتوحة':'Browse open management requests',isRtl?'قدم خبرتك ومزارعك السابقة وعرضك':'Submit experience, previous farms and offer',isRtl?'تابع القبول أو القائمة المختصرة':'Track acceptance or shortlisting']]
          ].map(([key,steps],idx)=>`<ol data-how-panel="${key}" style="display:${idx===0?'grid':'none'};grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;list-style:none;padding:0">${steps.map((step,i)=>`<li class="card"><strong>${i+1}</strong><div>${step}</div></li>`).join('')}</ol>`).join('')}
          <script>document.querySelectorAll('[data-how-tab]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-how-panel]').forEach(p=>p.style.display=p.dataset.howPanel===btn.dataset.howTab?'grid':'none')}))</script>
        </div>
      </div>
    </section>

    <section id="market-insights" class="container" style="padding-block:3rem">
      <h2>${isRtl ? 'مؤشر أسعار السوق' : 'Market Price Index'}</h2>
      <p>${isRtl ? 'متوسط أسعار العرض للبيع والإيجار لكل فدان حسب المحافظة، من الإعلانات المعتمدة فقط. ليست أسعار صفقات منفذة ولا تقييمًا رسميًا.' : 'Average asking sale and rent prices per feddan by governorate, from approved listings only. Not completed-deal prices or a formal valuation.'}</p>
      ${marketIndex.length ? `<div style="overflow:auto"><table class="table"><thead><tr><th>${isRtl?'المحافظة':'Governorate'}</th><th>${isRtl?'متوسط بيع/فدان':'Avg sale/feddan'}</th><th>${isRtl?'متوسط إيجار/فدان/سنة':'Avg rent/feddan/year'}</th><th>${isRtl?'إعلانات':'Listings'}</th></tr></thead><tbody>${marketIndex.map(row=>`<tr><td>${escapeHtml(isRtl?row.name_ar:row.name_en)}</td><td>${row.avg_sale_per_feddan?formatEgp(Math.round(row.avg_sale_per_feddan)):'—'}</td><td>${row.avg_rent_per_feddan_year?formatEgp(Math.round(row.avg_rent_per_feddan_year)):'—'}</td><td>${row.listings}</td></tr>`).join('')}</tbody></table></div>` : `<p>${isRtl?'لا توجد إعلانات معتمدة كافية بعد لحساب المؤشر.':'Not enough approved listings yet to calculate the index.'}</p>`}
      <div class="grid grid--cols-3" style="gap:1rem;margin-top:2rem">
        <a class="card" href="/${lang}/my/farms/new" style="text-decoration:none"><strong>${isRtl?'اعرض مزرعتك':'List your farm'}</strong></a>
        <a class="card" href="/${lang}/quick-buy" style="text-decoration:none"><strong>${isRtl?'ابدأ شراءً سريعًا':'Start quick buy'}</strong></a>
        <a class="card" href="/${lang}/my/professional" style="text-decoration:none"><strong>${isRtl?'انضم كمدير':'Join as manager'}</strong></a>
      </div>
    </section>
  `;
}

export function renderFarmsPage({ lang, farms = [], total = 0, locations = [], filters = {} }) {
  const isRtl = lang === 'ar';

  return `
    <!-- Farms Catalog Hero Banner with Agricultural Farmland Background -->
    <div class="catalog-hero-banner">
      <div class="container stack" style="gap: var(--space-5);">
        <div style="max-inline-size: 800px;">
          <h1 style="font-size: clamp(1.8rem, 4vw, 2.7rem); font-weight: 800; color: #ffffff; margin: 0 0 8px; line-height: 1.2;">
            ${isRtl ? 'سوق المزارع والأراضي الزراعية' : 'Farms Marketplace'}
          </h1>
          <p style="color: #d1ebd1; margin: 0; font-size: clamp(0.95rem, 2vw, 1.15rem); line-height: 1.5;">
            ${isRtl ? 'مزارع وأراضٍ مفحوصة وموثقة للبيع والإيجار في كافة المحافظات' : 'Browse inspected and verified farms for sale and lease across Egypt'}
          </p>
        </div>

        <!-- Filter & Search Box embedded in Hero Banner -->
        <div class="hero-search-box">
          <form action="/${lang}/farms" method="GET" class="hero-filter-grid">
            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'كلمة البحث / المحصول' : 'Search / Crops'}</label>
              <input type="text" name="q" value="${escapeHtml(filters.q || '')}" placeholder="${isRtl ? 'مثال: زيتون، نخيل، وادي النطرون...' : 'e.g. Olives, Dates, Desert Road...'}" class="form-control">
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'الغرض' : 'Listing Purpose'}</label>
              <select name="purpose" class="form-control" onchange="this.form.action = (this.value === 'management' ? '/${lang}/management' : this.value === 'partnerships' ? '/${lang}/partnerships' : this.value === 'suppliers' ? '/${lang}/suppliers' : '/${lang}/farms')">
                <option value="all" ${filters.purpose === 'all' ? 'selected' : ''}>${isRtl ? 'الكل (بيع وإيجار)' : 'All (Sale & Rent)'}</option>
                <option value="sale" ${filters.purpose === 'sale' ? 'selected' : ''}>${isRtl ? 'مزارع للبيع' : 'Farms for Sale'}</option>
                <option value="rent" ${filters.purpose === 'rent' ? 'selected' : ''}>${isRtl ? 'مزارع للإيجار' : 'Farms for Rent'}</option>
                <option value="management" ${filters.purpose === 'management' ? 'selected' : ''}>${isRtl ? 'إدارة وتشغيل المزارع' : 'Farm Management'}</option>
                <option value="partnerships" ${filters.purpose === 'partnerships' ? 'selected' : ''}>${isRtl ? 'الشراكات والاستثمار' : 'Joint Ventures & Investment'}</option>
                <option value="suppliers" ${filters.purpose === 'suppliers' ? 'selected' : ''}>${isRtl ? 'شركات الموردين' : 'Suppliers Directory'}</option>
              </select>
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'المحافظة' : 'Governorate'}</label>
              <select name="gov" class="form-control">
                <option value="all">${isRtl ? 'كافة المحافظات' : 'All Governorates'}</option>
                ${locations.map(loc => `
                  <option value="${escapeHtml(loc.slug)}" ${filters.gov === loc.slug ? 'selected' : ''}>
                    ${isRtl ? escapeHtml(loc.name_ar) : escapeHtml(loc.name_en)}
                  </option>
                `).join('')}
              </select>
            </div>

            <div class="form-group" style="margin: 0;">
              <label>${isRtl ? 'أقل مساحة (فدان)' : 'Min Area (Feddan)'}</label>
              <input type="number" name="minArea" value="${escapeHtml(filters.minArea || '')}" class="form-control" placeholder="0" min="0">
            </div>

            <div class="form-group" style="margin:0"><label>${isRtl?'المنطقة':'Area'}</label><input name="area" class="form-control" value="${escapeHtml(filters.query?.get('area') || '')}"></div>
            <div class="form-group" style="margin:0"><label>${isRtl?'أقصى مساحة':'Max area'} <span data-area-value>${escapeHtml(filters.maxArea || 500)}</span></label><input type="range" name="maxArea" min="0" max="500" value="${escapeHtml(filters.maxArea || 500)}" class="form-control" oninput="this.previousElementSibling.querySelector('[data-area-value]').textContent=this.value"></div>
            <div class="form-group" style="margin:0"><label>${isRtl?'السعر من':'Price from'}</label><input type="number" name="minPrice" min="0" value="${escapeHtml(filters.minPrice || '')}" class="form-control"></div>
            <div class="form-group" style="margin:0"><label>${isRtl?'السعر إلى':'Price to'} <span>${escapeHtml(filters.maxPrice || 100000000)}</span></label><input type="range" name="maxPrice" min="0" max="100000000" step="100000" value="${escapeHtml(filters.maxPrice || 100000000)}" class="form-control"></div>
            <div class="form-group" style="margin:0"><label>${isRtl?'الترتيب':'Sort'}</label><select name="sort" class="form-control"><option value="newest">${isRtl?'الأحدث':'Newest'}</option><option value="price_asc" ${filters.sort==='price_asc'?'selected':''}>${isRtl?'السعر من الأقل':'Price low-high'}</option><option value="price_desc" ${filters.sort==='price_desc'?'selected':''}>${isRtl?'السعر من الأعلى':'Price high-low'}</option><option value="area_asc">${isRtl?'المساحة من الأقل':'Area low-high'}</option><option value="area_desc">${isRtl?'المساحة من الأعلى':'Area high-low'}</option></select></div>
            <fieldset style="border:1px solid var(--color-border);border-radius:10px;padding:.75rem"><legend>${isRtl?'فلاتر متقدمة':'Advanced filters'}</legend>
              <label><input type="checkbox" name="quickSale" value="1"> ${isRtl?'بيع سريع':'Quick sale'}</label>
              <div><strong>${isRtl?'النوع':'Type'}</strong> ${[['vegetable','خضروات','Vegetables'],['fruit','فاكهة','Fruit'],['livestock','إنتاج حيواني','Livestock'],['mixed','مختلطة','Mixed'],['poultry','دواجن','Poultry']].map(([v,ar,en])=>`<label><input type="checkbox" name="type" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
              <div><strong>${isRtl?'شروط البيع':'Sale terms'}</strong> ${[['installments','تقسيط','Installments'],['exchange','مبادلة','Exchange'],['factory','مصنع','Factory'],['villa','فيلا','Villa'],['apartment','شقة','Apartment'],['car','سيارة','Car']].map(([v,ar,en])=>`<label><input type="checkbox" name="saleTerm" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
              <div><strong>${isRtl?'المياه':'Water'}</strong> ${[['well','بئر','Well'],['canal','ترعة','Canal'],['nile','نيل','Nile'],['artesian_well','بئر ارتوازي','Artesian well']].map(([v,ar,en])=>`<label><input type="checkbox" name="water" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
              <div><strong>${isRtl?'الري':'Irrigation'}</strong> ${[['drip','تنقيط','Drip'],['sprinkler','رش','Sprinkler'],['flood','غمر','Flood']].map(([v,ar,en])=>`<label><input type="checkbox" name="irrigation" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
              <div><strong>${isRtl?'الطاقة':'Energy'}</strong> ${[['grid','كهرباء','Electricity'],['solar','شمسية','Solar'],['diesel','ديزل','Diesel']].map(([v,ar,en])=>`<label><input type="checkbox" name="energy" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
              <div><strong>${isRtl?'المحصول':'Crop'}</strong> ${[['fruit','فاكهة','Fruit'],['citrus','موالح','Citrus'],['field','محاصيل حقلية','Field crops'],['palm','نخيل','Palm'],['export','تصدير','Export']].map(([v,ar,en])=>`<label><input type="checkbox" name="crop" value="${v}"> ${isRtl?ar:en}</label>`).join(' ')}</div>
            </fieldset>
            <div class="hero-filter-actions">
              <button type="submit" class="btn btn--primary" style="flex: 1; height: 44px; font-weight: 700; font-size: 0.95rem; background: var(--color-accent); border-color: var(--color-accent);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>
                ${isRtl ? 'تطبيق الفلتر' : 'Filter'}
              </button>
              <a href="/${lang}/farms" class="btn btn--ghost" style="height: 44px; border: 1.5px solid #d1d5db; color: #374151; font-weight: 600;">
                ${isRtl ? 'إعادة ضبط' : 'Reset'}
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="container" style="padding-block: var(--space-8);">

      <!-- Result header -->
      <div class="cluster" style="justify-content: space-between; margin-bottom: var(--space-6);">
        <span style="font-weight: 600; color: var(--color-text-secondary);">
          ${isRtl ? `تم العثور على ${farms.length} مزرعة` : `Found ${farms.length} farms`}
        </span>
      </div>

      <!-- Farms Grid -->
      ${farms.length === 0 ? `
        <div class="card stack" style="text-align: center; padding: var(--space-12); align-items: center;">
          <p style="font-size: 1.1rem; color: var(--color-text-muted); margin: 0;">
            ${isRtl ? 'لم يتم العثور على مزارع مطابقة لخيارات البحث المحددة.' : 'No farms matched your search criteria.'}
          </p>
          <a href="/${lang}/farms" class="btn btn--primary btn--sm" style="margin-top: 1rem;">
            ${isRtl ? 'مسح الفلاتر وعرض الكل' : 'Clear filters and show all'}
          </a>
          <form id="search-alert-form" style="margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap;justify-content:center">
            <input class="form-control" name="phone" placeholder="${isRtl?'موبايل للتنبيه':'Mobile for alerts'}" dir="ltr">
            <input class="form-control" name="email" type="email" placeholder="Email">
            <button class="btn btn--outline btn--sm">${isRtl?'فعّل تنبيه البحث':'Create search alert'}</button>
            <span id="search-alert-status"></span>
          </form>
          <script>document.getElementById('search-alert-form')?.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));data.criteria=Object.fromEntries(new URLSearchParams(location.search));const res=await window.farminnFetch('/api/alerts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});document.getElementById('search-alert-status').textContent=res.ok?'${isRtl?'تم حفظ التنبيه':'Alert saved'}':(await res.json().catch(()=>({}))).error||'Error'})</script>
        </div>
      ` : `
        <div class="grid grid--cols-3" style="gap: var(--space-6);">
          ${farms.map(f => {
            const purposeClass = f.purpose === 'sale' ? 'purpose--sale' : f.purpose === 'rent' ? 'purpose--rent' : 'purpose--both';
            const purposeLabel = f.purpose === 'sale' ? (isRtl ? 'للبيع' : 'For Sale') : f.purpose === 'rent' ? (isRtl ? 'للإيجار' : 'For Rent') : (isRtl ? 'بيع / إيجار' : 'Sale / Rent');
            const title = isRtl ? (f.title_ar || f.title_en) : f.title_en;
            const govName = isRtl ? (f.gov_name_ar || f.gov_name_en) : f.gov_name_en;
            const img = f.cover_image || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80';

            return `
              <article class="farm-card">
                <div class="farm-card__image-wrap">
                  <img src="${escapeHtml(img)}" alt="${escapeHtml(title)}" class="farm-card__image" loading="lazy">
                  <span class="farm-card__badge-purpose ${purposeClass}">${purposeLabel}</span>
                  ${f.is_featured ? `<span style="position: absolute; top: 12px; inset-inline-end: 12px; background: #d97706; color: #fff; font-size: 0.72rem; font-weight: 700; padding: 4px 8px; border-radius: 4px;">★ ${isRtl ? 'مميزة' : 'Featured'}</span>` : ''}
                </div>

                <div class="stack" style="padding: var(--space-5); gap: var(--space-3); flex: 1; justify-content: space-between;">
                  <div class="stack" style="gap: var(--space-2);">
                    <div class="cluster" style="font-size: 0.85rem; color: var(--color-text-muted); gap: 6px;">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
                      ${escapeHtml(govName)}
                    </div>

                    <h2 style="font-size: 1.15rem; font-weight: 700; line-height: 1.35; margin: 0;">
                      <a href="/${lang}/farms/${escapeHtml(f.slug)}" style="color: var(--color-text); text-decoration: none;">
                        ${escapeHtml(title)}
                      </a>
                    </h2>

                    <div class="cluster" style="gap: 6px; margin-top: 4px;">
                      <span class="spec-pill"><strong>${f.area_feddan}</strong> ${isRtl ? 'فدان' : 'Feddan'}</span>
                      <span class="spec-pill">${f.water_source === 'nile' ? (isRtl ? 'نيل بحاري' : 'Nile Water') : (isRtl ? 'بئر ارتوازي' : 'Well')}</span>
                      <span class="spec-pill">${f.electricity_source === 'solar' ? (isRtl ? 'طاقة شمسية' : 'Solar') : (isRtl ? 'كهرباء شبكة' : 'Grid')}</span>
                    </div>
                  </div>

                  <div style="border-top: 1px solid var(--color-border); padding-top: var(--space-3); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                      <div style="font-size: 0.75rem; color: var(--color-text-muted); font-weight: 600;">
                        ${f.purpose === 'rent' ? (isRtl ? 'القيمة الإيجارية' : 'Rent') : (isRtl ? 'السعر' : 'Price')}
                      </div>
                      <div style="font-size: 1.2rem; font-weight: 800; color: var(--color-primary);">
                        ${formatEgp(f.price)} <span style="font-size: 0.8rem; font-weight: 600;">${isRtl ? 'جنيه' : 'EGP'}</span>
                      </div>
                    </div>
                    <a href="/${lang}/farms/${escapeHtml(f.slug)}" class="btn btn--sm btn--outline">
                      ${isRtl ? 'التفاصيل' : 'Details'} &rarr;
                    </a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}
    </div>
  `;
}

export function renderFarmDetailPage({ lang, farm, media = [], documents = [] }) {
  const isRtl = lang === 'ar';
  const title = isRtl ? (farm.title_ar || farm.title_en) : farm.title_en;
  const description = isRtl ? (farm.description_ar || farm.description_en) : farm.description_en;
  const govName = isRtl ? (farm.gov_name_ar || farm.gov_name_en) : farm.gov_name_en;
  const cleanWhatsapp = (farm.contact_whatsapp || '201004491026').replace(/[^0-9]/g, '');

  const facilities = Array.isArray(farm.facilities) ? farm.facilities : [];
  const crops = Array.isArray(farm.crops) ? farm.crops : [];

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-6);">
      <div class="container cluster" style="gap: 8px; font-size: 0.88rem; color: var(--color-text-muted);">
        <a href="/${lang}" style="color: var(--color-text-muted);">${isRtl ? 'الرئيسية' : 'Home'}</a>
        <span>/</span>
        <a href="/${lang}/farms" style="color: var(--color-text-muted);">${isRtl ? 'المزارع' : 'Farms'}</a>
        <span>/</span>
        <span style="color: var(--color-text); font-weight: 600;">${escapeHtml(govName)}</span>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-8);">
      <!-- Title & Price Header -->
      <div class="cluster" style="justify-content: space-between; align-items: flex-start; gap: var(--space-4);">
        <div style="max-inline-size: 750px;">
          <div class="cluster" style="gap: 8px; margin-bottom: 8px;">
            <span class="badge ${farm.purpose === 'sale' ? 'badge--info' : 'badge--warning'}">
              ${farm.purpose === 'sale' ? (isRtl ? 'معروض للبيع' : 'For Sale') : (isRtl ? 'معروض للإيجار' : 'For Rent')}
            </span>
            <span class="badge badge--success">${isRtl ? 'معاينة ومفحوصة الأوراق' : 'Verified Listing'}</span>
          </div>
          <h1 style="font-size: clamp(1.8rem, 1.5rem + 1vw, 2.5rem); font-weight: 800; color: var(--color-secondary); margin: 0 0 8px;">
            ${escapeHtml(title)}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0; font-size: 1rem;">
            ${escapeHtml(govName)} · ${escapeHtml(farm.city_en || '')}
          </p>
        </div>

        <div style="text-align: ${isRtl ? 'left' : 'right'};">
          <div style="font-size: 0.85rem; color: var(--color-text-muted); font-weight: 600;">
            ${farm.purpose === 'rent' ? (isRtl ? 'القيمة الإيجارية السنوية' : 'Annual Rent') : (isRtl ? 'السعر المطلوب' : 'Asking Price')}
          </div>
          <div style="font-size: 2.2rem; font-weight: 800; color: var(--color-primary); line-height: 1.1;">
            ${formatEgp(farm.price)} <span style="font-size: 1rem; font-weight: 600;">${isRtl ? 'جنيه' : 'EGP'}</span>
          </div>
          ${farm.price_per_feddan > 0 ? `
            <div style="font-size: 0.85rem; color: var(--color-text-muted); margin-top: 4px;">
              ${formatEgp(farm.price_per_feddan)} ${isRtl ? 'جنيه / فدان' : 'EGP / Feddan'}
            </div>
          ` : ''}
        </div>
      </div>

      <div class="cluster" style="gap:.5rem;flex-wrap:wrap">
        <button class="btn btn--outline btn--sm" onclick="farmAction('favorite')">${isRtl?'المفضلة':'Favorite'}</button>
        <button class="btn btn--outline btn--sm" onclick="farmAction('compare')">${isRtl?'أضف للمقارنة':'Add to compare'}</button>
        <a class="btn btn--ghost btn--sm" href="/${lang}/my/compare">${isRtl?'عرض المقارنة':'View compare'}</a>
        <span id="farm-action-status"></span>
      </div>
      <div class="grid grid--cols-2" style="gap:1rem">
        <form id="visit-form" class="card stack" style="gap:.75rem"><h3>${isRtl?'طلب معاينة':'Request a visit'}</h3>
          <input class="form-control" name="name" required placeholder="${isRtl?'الاسم':'Name'}">
          <input class="form-control" name="phone" required dir="ltr" placeholder="${isRtl?'الموبايل':'Mobile'}">
          <input class="form-control" name="preferredAt" type="datetime-local">
          <textarea class="form-control" name="message" placeholder="${isRtl?'رسالة':'Message'}"></textarea>
          <button class="btn btn--primary btn--sm">${isRtl?'إرسال طلب المعاينة':'Send visit request'}</button><span id="visit-status"></span></form>
        <form id="report-form" class="card stack" style="gap:.75rem"><h3>${isRtl?'الإبلاغ عن المحتوى':'Report content'}</h3>
          <select class="form-control" name="reason" required><option value="inaccurate">${isRtl?'معلومات غير دقيقة':'Inaccurate information'}</option><option value="suspected_scam">${isRtl?'اشتباه احتيال':'Suspected scam'}</option><option value="unavailable">${isRtl?'غير متاحة':'Unavailable'}</option><option value="other">${isRtl?'أخرى':'Other'}</option></select>
          <textarea class="form-control" name="details" placeholder="${isRtl?'التفاصيل':'Details'}"></textarea>
          <button class="btn btn--outline btn--sm">${isRtl?'إرسال البلاغ':'Send report'}</button><span id="report-status"></span></form>
      </div>
      <script>
        async function farmAction(action){const res=await window.farminnFetch('/api/farms/${escapeHtml(farm.slug)}/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});document.getElementById('farm-action-status').textContent=res.ok?'${isRtl?'تم الحفظ':'Saved'}':(await res.json().catch(()=>({}))).error||'Error'}
        [['visit-form','visit','visit-status'],['report-form','report','report-status']].forEach(([formId,action,statusId])=>document.getElementById(formId)?.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const res=await window.farminnFetch('/api/farms/${escapeHtml(farm.slug)}/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});document.getElementById(statusId).textContent=res.ok?'${isRtl?'تم الإرسال':'Sent'}':(await res.json().catch(()=>({}))).error||'Error'}));
      </script>

      <!-- Photo Gallery Grid -->
      <div class="grid grid--cols-3" style="gap: var(--space-3); border-radius: var(--radius-lg); overflow: hidden;">
        ${media.length > 0 ? media.map((m, idx) => `
          <div style="aspect-ratio: 16 / 10; background: #e7ece7; overflow: hidden; ${idx === 0 ? 'grid-column: span 2; grid-row: span 2;' : ''}">
            <img src="${escapeHtml(m.image_url)}" alt="${escapeHtml(title)}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        `).join('') : `
          <div style="aspect-ratio: 16 / 10; background: #e7ece7; grid-column: span 3;">
            <img src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        `}
      </div>

      <!-- Main Columns: Details vs Inquiry Form -->
      <div class="grid" style="grid-template-columns: 2fr 1fr; gap: var(--space-8); align-items: flex-start;">
        <div class="stack" style="gap: var(--space-8);">
          <!-- Key Overview Specs -->
          <div class="card grid grid--cols-3" style="text-align: center; gap: var(--space-4); background: #ffffff;">
            <div>
              <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'المساحة الكلية' : 'Total Area'}</div>
              <div style="font-size: 1.5rem; font-weight: 800; color: var(--color-secondary); margin-top: 4px;">
                ${farm.area_feddan} <span style="font-size: 0.9rem;">${isRtl ? 'فدان' : 'Feddan'}</span>
              </div>
            </div>
            <div>
              <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'مصدر المياه' : 'Water Source'}</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--color-secondary); margin-top: 4px;">
                ${farm.water_source === 'nile' ? (isRtl ? 'نيل بحاري' : 'Nile Canal') : (isRtl ? 'بئر ارتوازي' : 'Deep Well')}
              </div>
            </div>
            <div>
              <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'مصدر الكهرباء' : 'Power Source'}</div>
              <div style="font-size: 1.15rem; font-weight: 700; color: var(--color-secondary); margin-top: 4px;">
                ${farm.electricity_source === 'solar' ? (isRtl ? 'طاقة شمسية' : 'Solar Power') : (isRtl ? 'كهرباء شبكة' : 'Grid Power')}
              </div>
            </div>
          </div>

          <!-- Description -->
          <div class="stack" style="gap: var(--space-3);">
            <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
              ${isRtl ? 'عن المزرعة والموقع' : 'About This Property'}
            </h2>
            <div style="line-height: 1.7; color: var(--color-text-secondary); white-space: pre-line; font-size: 1.05rem;">
              ${escapeHtml(description)}
            </div>
          </div>

          <!-- Technical Specs Table -->
          <div class="stack" style="gap: var(--space-3);">
            <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
              ${isRtl ? 'المواصفات الفنية والقانونية' : 'Technical & Legal Specifications'}
            </h2>
            <table class="table" style="background: #ffffff; border-radius: var(--radius-md); overflow: hidden;">
              <tbody>
                <tr>
                  <th style="inline-size: 35%;">${isRtl ? 'الوضع القانوني والعقود' : 'Legal Deed Status'}</th>
                  <td><span class="badge badge--success">${isRtl ? 'عقد مسجل وخالص الملكية' : 'Registered Title Deed'}</span></td>
                </tr>
                <tr>
                  <th>${isRtl ? 'المياه وتفاصيل الري' : 'Water & Salinity'}</th>
                  <td>${escapeHtml(isRtl ? (farm.water_details_ar || farm.water_details_en || 'بئر ارتوازي') : (farm.water_details_en || 'Deep well'))}</td>
                </tr>
                <tr>
                  <th>${isRtl ? 'شبكة ونظام الري' : 'Irrigation System'}</th>
                  <td>${farm.irrigation_system === 'pivot' ? (isRtl ? 'ري محوري (بيفوت)' : 'Center Pivot') : (isRtl ? 'ري بالتنقيط الحديث' : 'Modern Drip Network')}</td>
                </tr>
                <tr>
                  <th>${isRtl ? 'طبيعة ونوع التربة' : 'Soil Quality'}</th>
                  <td>${farm.soil_type === 'sandy_loam' ? (isRtl ? 'رملية طميية خصبة' : 'Fertile Sandy Loam') : (isRtl ? 'رملية مستصلحة' : 'Reclaimed Sandy')}</td>
                </tr>
                <tr>
                  <th>${isRtl ? 'المحاصيل القائمة' : 'Current Crops'}</th>
                  <td>${crops.join(' • ') || (isRtl ? 'أشجار منتجة' : 'Productive trees')}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Verified Documents -->
          <div class="stack" style="gap: var(--space-3);">
            <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
              ${isRtl ? 'المستندات والأوراق الرسمية المفحوصة' : 'Verified Documents'}
            </h2>
            <div class="stack" style="gap: var(--space-2);">
              ${documents.map(d => `
                <div class="card cluster" style="justify-content: space-between; padding: var(--space-3) var(--space-4);">
                  <div class="cluster" style="gap: 10px;">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#1b4332"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>
                    <div>
                      <strong style="display: block; font-size: 0.95rem;">${escapeHtml(isRtl ? d.title_ar : d.title_en)}</strong>
                      <span style="font-size: 0.8rem; color: #15803d;">✔ ${isRtl ? 'تمت مطابقة الأصل مع السجلات الرسمية' : 'Verified against official land registries'}</span>
                    </div>
                  </div>
                  <span class="badge badge--success">${isRtl ? 'موثق' : 'Verified'}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Right Sticky Action Box -->
        <div class="stack" style="gap: var(--space-4); position: sticky; top: calc(var(--header-height) + 20px);">
          <!-- Quick Contact Card -->
          <div class="card stack" style="padding: var(--space-5); gap: var(--space-4); background: #ffffff;">
            <h3 style="font-size: 1.2rem; font-weight: 800; margin: 0;">
              ${isRtl ? 'طلب معاينة أو تفاوض' : 'Schedule Viewing & Inquiry'}
            </h3>
            
            <a href="https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(`مرحباً، أستفسر بخصوص مزرعة ${farm.slug}`)}" target="_blank" rel="noopener" class="whatsapp-btn btn" style="width: 100%; height: 46px; border-radius: 8px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2z"/></svg>
              ${isRtl ? 'تواصل عبر واتساب فوراً' : 'WhatsApp Directly'}
            </a>

            <div style="text-align: center; font-size: 0.85rem; color: var(--color-text-muted); font-weight: 600;">
              ${isRtl ? 'أو سجل بياناتك وسنتصل بك:' : 'Or leave your details to call you back:'}
            </div>

            <!-- Inquiry Form -->
            <form id="farm-inquiry-form" class="stack" style="gap: var(--space-3);">
              <div class="form-group" style="margin: 0;">
                <label class="form-label" style="font-size: 0.82rem;">${isRtl ? 'الاسم بالكامل' : 'Full Name'}</label>
                <input type="text" name="name" required class="form-control" placeholder="${isRtl ? 'أحمد منصور' : 'Your name'}">
              </div>

              <div class="form-group" style="margin: 0;">
                <label class="form-label" style="font-size: 0.82rem;">${isRtl ? 'رقم الهاتف / الواتساب' : 'Mobile Number'}</label>
                <input type="tel" name="phone" required class="form-control" placeholder="+20 100 000 0000">
              </div>

              <div class="form-group" style="margin: 0;">
                <label class="form-label" style="font-size: 0.82rem;">${isRtl ? 'رسالتك أو موعد المعاينة المقترح' : 'Message / Preferred Viewing Date'}</label>
                <textarea name="message" rows="3" class="form-control" placeholder="${isRtl ? 'أرغب في تحديد موعد لمعاينة المزرعة...' : 'I would like to arrange an inspection...'}"></textarea>
              </div>

              <button type="submit" class="btn btn--primary" style="width: 100%; height: 42px;">
                ${isRtl ? 'إرسال طلب المعاينة' : 'Submit Inquiry'}
              </button>
            </form>
            <div id="inquiry-status" style="font-size: 0.85rem; text-align: center; display: none;"></div>
          </div>
        </div>
      </div>
    </div>

    <script>
      document.getElementById('farm-inquiry-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const statusBox = document.getElementById('inquiry-status');
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        statusBox.style.display = 'block';
        statusBox.textContent = '${isRtl ? 'جارٍ الإرسال...' : 'Submitting...'}';

        try {
          const res = await window.farminnFetch('/api/farms/${farm.slug}/inquire', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          if (res.ok) {
            statusBox.style.color = 'var(--color-success)';
            statusBox.textContent = '✔ ' + (resData.message || '${isRtl ? 'تم إرسال الطلب بنجاح' : 'Inquiry sent successfully'}');
            this.reset();
          } else {
            statusBox.style.color = 'var(--color-danger)';
            statusBox.textContent = '✖ ' + (resData.error || 'Error submitting');
          }
        } catch (err) {
          statusBox.style.color = 'var(--color-danger)';
          statusBox.textContent = '✖ ' + err.message;
        }
      });
    </script>
  `;
}

export function renderManagementPage({ lang, requests = [], locations = [], filters = new URLSearchParams() }) {
  const isRtl = lang === 'ar';

  return `
    <div style="background: linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%); color: #ffffff; padding-block: var(--space-10);">
      <div class="container cluster" style="justify-content: space-between; align-items: center;">
        <div style="max-inline-size: 700px;">
          <h1 style="font-size: 2.4rem; font-weight: 800; color: #ffffff; margin: 0 0 8px;">
            ${isRtl ? 'سوق إدارة وتشغيل المزارع' : 'Farm Management Marketplace'}
          </h1>
          <p style="color: #d4ebd4; margin: 0; font-size: 1.1rem; line-height: 1.6;">
            ${isRtl ? 'اربط مزرعتك بنخبة من مديري المزارع والمهندسين الزراعيين المحترفين، أو تصفح طلبات الإدارة وقدم عروضك التشغيلية.' : 'Connect your farm with certified agricultural managers, or browse open management requests and submit competitive operational proposals.'}
          </p>
        </div>
        <button type="button" class="btn btn--primary" id="open-mgmt-req-btn" style="background: var(--color-accent); border-color: var(--color-accent); height: 48px; font-weight: 700;">
          + ${isRtl ? 'طلب إدارة مزرعة جديدة' : 'Request Farm Management'}
        </button>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-6);">
      <h2 style="font-size: 1.5rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
        ${isRtl ? 'طلبات الإدارة المفتوحة حالياً' : 'Open Management Requests'}
      </h2>
      <form method="GET" class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.75rem">
        <select name="gov" class="form-control"><option value="all">${isRtl?'كل المحافظات':'All governorates'}</option>${locations.map(l=>`<option value="${escapeHtml(l.slug)}" ${filters.get('gov')===l.slug?'selected':''}>${escapeHtml(isRtl?l.name_ar:l.name_en)}</option>`).join('')}</select>
        <select name="activity" class="form-control"><option value="all">${isRtl?'كل الأنشطة':'All activities'}</option>${[['vegetable','خضروات','Vegetables'],['fruit','فاكهة','Fruit'],['livestock','إنتاج حيواني','Livestock'],['mixed','مختلطة','Mixed'],['poultry','دواجن','Poultry']].map(([v,ar,en])=>`<option value="${v}">${isRtl?ar:en}</option>`).join('')}</select>
        <input name="minArea" type="number" min="0" class="form-control" placeholder="${isRtl?'مساحة من':'Area from'}">
        <input name="maxArea" type="number" min="0" class="form-control" placeholder="${isRtl?'مساحة إلى':'Area to'}">
        <select name="managementType" class="form-control"><option value="all">${isRtl?'كل أنواع الإدارة':'All management types'}</option><option value="full">${isRtl?'إدارة كاملة':'Full'}</option><option value="supervision">${isRtl?'إشراف':'Supervision'}</option><option value="consulting">${isRtl?'استشارات':'Consulting'}</option></select>
        <select name="experience" class="form-control"><option value="all">${isRtl?'كل الخبرات':'All experience'}</option><option value="beginner">${isRtl?'مبتدئ':'Beginner'}</option><option value="expert">${isRtl?'خبير':'Expert'}</option><option value="specialist">${isRtl?'متخصص':'Specialist'}</option></select>
        <select name="sort" class="form-control"><option value="newest">${isRtl?'الأحدث':'Newest'}</option><option value="area_asc">${isRtl?'المساحة من الأقل':'Area low-high'}</option><option value="area_desc">${isRtl?'المساحة من الأعلى':'Area high-low'}</option></select>
        <button class="btn btn--primary btn--sm">${isRtl?'فلترة':'Filter'}</button>
      </form>

      <div class="stack" style="gap: var(--space-4);">
        ${requests.map(r => `
          <div class="card stack" style="padding: var(--space-5); gap: var(--space-3); background: #ffffff;">
            <div class="cluster" style="justify-content: space-between; align-items: flex-start;">
              <div>
                <span class="badge badge--success" style="margin-bottom: 6px;">${isRtl ? 'طلب مفتوح' : 'Open for Proposals'}</span>
                <h3 style="font-size: 1.25rem; font-weight: 700; margin: 0;">
                  ${escapeHtml(isRtl ? r.title_ar : r.title_en)}
                </h3>
                <div class="cluster" style="font-size: 0.88rem; color: var(--color-text-muted); margin-top: 4px; gap: 8px;">
                  <span>📍 ${escapeHtml(isRtl ? (r.gov_name_ar || r.gov_name_en) : r.gov_name_en)}</span>
                  <span>•</span>
                  <span>🌾 ${r.area_feddan} ${isRtl ? 'فدان' : 'Feddan'}</span>
                  <span>•</span>
                  <span>🍊 ${escapeHtml(r.crops_activity || '')}</span>
                </div>
              </div>

              <div style="text-align: ${isRtl ? 'left' : 'right'};">
                <span class="badge badge--info">${r.proposals_count} ${isRtl ? 'عروض مقدمة' : 'proposals'}</span>
                <div style="font-size: 0.85rem; color: var(--color-text-muted); margin-top: 4px;">
                  ${escapeHtml(r.budget_range || '')}
                </div>
              </div>
            </div>

            <p style="color: var(--color-text-secondary); line-height: 1.6; margin: 0; font-size: 0.95rem;">
              ${escapeHtml(r.details || '')}
            </p>

            <div style="border-top: 1px solid var(--color-border); padding-top: var(--space-3); display: flex; justify-content: space-between; align-items: center;">
              <span style="font-size: 0.85rem; color: var(--color-text-muted);">
                ${isRtl ? 'المعلن:' : 'Owner:'} ${escapeHtml(r.contact_name)}
              </span>
              <button type="button" class="btn btn--sm btn--primary submit-proposal-btn" data-req-id="${r.id}" data-req-title="${escapeHtml(isRtl ? r.title_ar : r.title_en)}">
                ${isRtl ? 'تقديم عرض إدارة' : 'Submit Proposal'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>

    <!-- Management Request Modal -->
    <div id="mgmt-modal" class="modal" hidden style="position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto;">
      <div class="modal__dialog" style="max-inline-size: 640px; width: 100%; background: #ffffff !important; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45); padding: 24px; position: relative; z-index: 10000; margin: auto;">
        <div class="modal__header cluster" style="justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-border); padding-bottom: var(--space-3); margin-bottom: var(--space-4);">
          <div class="cluster" style="gap: 10px; align-items: center;">
            <div style="width: 38px; height: 38px; border-radius: 8px; background: rgba(30, 86, 49, 0.1); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-size: 1.25rem;">
              🚜
            </div>
            <div>
              <h3 style="margin: 0; font-size: 1.3rem; font-weight: 800; color: var(--color-secondary);">
                ${isRtl ? 'طلب إدارة وتشغيل مزرعة' : 'Request Farm Management'}
              </h3>
              <p style="margin: 2px 0 0; font-size: 0.85rem; color: var(--color-text-muted);">
                ${isRtl ? 'أدخل تفاصيل مزرعتك ليتواصل معك نخبة من مديري المزارع والمهندسين المعتمدين' : 'Enter your farm details to receive operational proposals from certified farm managers'}
              </p>
            </div>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" id="close-mgmt-modal" aria-label="Close" style="font-size: 1.6rem; line-height: 1; padding: 4px 10px; cursor: pointer; color: var(--color-text-muted);">&times;</button>
        </div>
        <form id="mgmt-req-form" class="stack" style="gap: var(--space-4);">
          <div class="form-group" style="margin: 0;">
            <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
              ${isRtl ? 'عنوان الطلب' : 'Request Title'} <span style="color: var(--color-danger);">*</span>
            </label>
            <input type="text" name="title" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="${isRtl ? 'مثال: إدارة وتشغيل مزرعة نخيل وموالح 50 فدان' : 'e.g. Full operations for 50 feddan palm & citrus farm'}">
          </div>
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'المحافظة' : 'Governorate'} <span style="color: var(--color-danger);">*</span>
              </label>
              <select name="governorateId" class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;">
                ${locations.map(loc => `<option value="${loc.id}">${isRtl ? loc.name_ar : loc.name_en}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'المساحة (فدان)' : 'Area (Feddan)'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="number" name="areaFeddan" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="50">
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
              ${isRtl ? 'المحاصيل القائمة أو المستهدفة' : 'Crops / Target Activity'}
            </label>
            <input type="text" name="crops" class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="${isRtl ? 'موالح، نخيل مجدول، خضروات' : 'Citrus, Palms, Vegetables'}">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
              ${isRtl ? 'المقابل المالي المقترح / الميزانية' : 'Budget / Compensation'}
            </label>
            <input type="text" name="budget" class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="${isRtl ? 'مثال: 30,000 جنيه شهرياً + نسبة أرباح' : 'e.g. 30,000 EGP / month + profit share'}">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
              ${isRtl ? 'تفاصيل الطلب' : 'Project Details'}
            </label>
            <textarea name="details" rows="3" class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="${isRtl ? 'صف طبيعة الأرض، نظام الري، السكن المتاح، وأي شروط خاصة...' : 'Describe irrigation system, available housing, expectations...'}"></textarea>
          </div>
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'اسم المالك / المسؤول' : 'Contact Name'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="text" name="contactName" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'رقم الهاتف / الواتساب' : 'Phone Number'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="tel" name="contactPhone" required class="form-control" dir="ltr" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px; text-align: ${isRtl ? 'right' : 'left'};" placeholder="+201004491026">
            </div>
          </div>
          <div class="cluster" style="justify-content: flex-end; gap: var(--space-3); margin-top: var(--space-2); border-top: 1px solid var(--color-border); padding-top: var(--space-4);">
            <button type="button" class="btn btn--secondary" id="cancel-mgmt-modal" style="height: 44px; padding-inline: var(--space-4); font-weight: 600;">
              ${isRtl ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" class="btn btn--primary" style="height: 44px; padding-inline: var(--space-6); font-weight: 700;">
              ${isRtl ? 'نشر طلب الإدارة' : 'Publish Request'}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Proposal Submission Modal -->
    <div id="proposal-modal" class="modal" hidden style="position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 16px; overflow-y: auto;">
      <div class="modal__dialog" style="max-inline-size: 580px; width: 100%; background: #ffffff !important; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.45); padding: 24px; position: relative; z-index: 10000; margin: auto;">
        <div class="modal__header cluster" style="justify-content: space-between; align-items: center; border-bottom: 1px solid var(--color-border); padding-bottom: var(--space-3); margin-bottom: var(--space-4);">
          <div class="cluster" style="gap: 10px; align-items: center;">
            <div style="width: 38px; height: 38px; border-radius: 8px; background: rgba(30, 86, 49, 0.1); color: var(--color-primary); display: flex; align-items: center; justify-content: center; font-size: 1.25rem;">
              📋
            </div>
            <div>
              <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800; color: var(--color-secondary);">
                ${isRtl ? 'تقديم عرض إدارة وتشغيل' : 'Submit Management Proposal'}
              </h3>
              <p id="proposal-target-title" style="margin: 2px 0 0; font-size: 0.85rem; color: var(--color-text-muted); font-weight: 600;"></p>
            </div>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" id="close-proposal-modal" aria-label="Close" style="font-size: 1.6rem; line-height: 1; padding: 4px 10px; cursor: pointer; color: var(--color-text-muted);">&times;</button>
        </div>
        <form id="proposal-form" class="stack" style="gap: var(--space-4);">
          <input type="hidden" name="requestId" id="proposal-req-id">
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'اسم المهندس / المدير الزراعي' : 'Manager / Engineer Name'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="text" name="managerName" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'رقم الهاتف / الواتساب' : 'Phone / WhatsApp'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="tel" name="managerPhone" required class="form-control" dir="ltr" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px; text-align: ${isRtl ? 'right' : 'left'};" placeholder="+201004491026">
            </div>
          </div>
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'المقابل المالي المقترح (جنيه)' : 'Proposed Fee (EGP)'} <span style="color: var(--color-danger);">*</span>
              </label>
              <input type="number" name="proposedFee" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="25000">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
                ${isRtl ? 'نوع الأتعاب' : 'Fee Type'}
              </label>
              <select name="feeType" class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;">
                <option value="fixed_monthly">${isRtl ? 'راتب شهري ثابت' : 'Fixed Monthly'}</option>
                <option value="fixed_plus_percentage">${isRtl ? 'شهري ثابت + نسبة أرباح' : 'Fixed + % Profit Share'}</option>
                <option value="percentage_only">${isRtl ? 'نسبة من صافي الأرباح فقط' : 'Profit Share Only'}</option>
              </select>
            </div>
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label" style="font-weight: 700; color: var(--color-text); margin-bottom: 6px; display: block;">
              ${isRtl ? 'تفاصيل العرض الفني والتشغيلي وخبراتك' : 'Technical & Operational Proposal Details'} <span style="color: var(--color-danger);">*</span>
            </label>
            <textarea name="experienceSpecialization" rows="2" class="form-control" placeholder="${isRtl?'الخبرة والتخصص':'Experience and specialization'}"></textarea>
            <textarea name="previousFarms" rows="2" class="form-control" placeholder="${isRtl?'مزارع أدرتها سابقًا':'Previously managed farms'}"></textarea>
            <input name="availability" class="form-control" placeholder="${isRtl?'الإتاحة وموعد البدء':'Availability and start date'}">
            <textarea name="references" rows="2" class="form-control" placeholder="${isRtl?'مراجع':'References'}"></textarea>
            <textarea name="details" rows="3" required class="form-control" style="background: #ffffff; color: var(--color-text); border: 1px solid #cbd5e1; font-size: 0.95rem; border-radius: 8px; padding: 10px 14px;" placeholder="${isRtl ? 'اذكر خطة العمل المقترحة، عدد الزيارات، والخبرة السابقة في نفس المحصول...' : 'Outline your operational plan, scheduled visits, crop experience...'}"></textarea>
          </div>
          <div class="cluster" style="justify-content: flex-end; gap: var(--space-3); margin-top: var(--space-2); border-top: 1px solid var(--color-border); padding-top: var(--space-4);">
            <button type="button" class="btn btn--secondary" id="cancel-proposal-modal" style="height: 44px; padding-inline: var(--space-4); font-weight: 600;">
              ${isRtl ? 'إلغاء' : 'Cancel'}
            </button>
            <button type="submit" class="btn btn--primary" style="height: 44px; padding-inline: var(--space-6); font-weight: 700;">
              ${isRtl ? 'إرسال العرض' : 'Submit Proposal'}
            </button>
          </div>
        </form>
      </div>
    </div>

    <script>
      const mgmtModal = document.getElementById('mgmt-modal');
      const proposalModal = document.getElementById('proposal-modal');

      document.getElementById('open-mgmt-req-btn')?.addEventListener('click', () => {
        mgmtModal.hidden = false;
      });
      document.getElementById('close-mgmt-modal')?.addEventListener('click', () => {
        mgmtModal.hidden = true;
      });
      document.getElementById('cancel-mgmt-modal')?.addEventListener('click', () => {
        mgmtModal.hidden = true;
      });
      mgmtModal?.addEventListener('click', (e) => {
        if (e.target === mgmtModal) mgmtModal.hidden = true;
      });

      // Proposal modal bindings
      document.querySelectorAll('.submit-proposal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const reqId = btn.getAttribute('data-req-id');
          const reqTitle = btn.getAttribute('data-req-title');
          document.getElementById('proposal-req-id').value = reqId;
          document.getElementById('proposal-target-title').textContent = reqTitle;
          proposalModal.hidden = false;
        });
      });
      document.getElementById('close-proposal-modal')?.addEventListener('click', () => {
        proposalModal.hidden = true;
      });
      document.getElementById('cancel-proposal-modal')?.addEventListener('click', () => {
        proposalModal.hidden = true;
      });
      proposalModal?.addEventListener('click', (e) => {
        if (e.target === proposalModal) proposalModal.hidden = true;
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (mgmtModal) mgmtModal.hidden = true;
          if (proposalModal) proposalModal.hidden = true;
        }
      });
      
      document.getElementById('mgmt-req-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(this).entries());
        try {
          const res = await window.farminnFetch('/api/management', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          if (res.ok) {
            alert('${isRtl ? 'تم نشر طلب الإدارة بنجاح' : 'Management request published successfully'}');
            window.location.reload();
          } else {
            const err = await res.json();
            alert(err.error || 'Failed to submit');
          }
        } catch (e) {
          alert(e.message);
        }
      });

      document.getElementById('proposal-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(this).entries());
        const reqId = data.requestId;
        try {
          const res = await window.farminnFetch('/api/management/requests/' + reqId + '/proposals', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          if (res.ok) {
            alert('${isRtl ? 'تم إرسال عرض الإدارة بنجاح' : 'Management proposal submitted successfully'}');
            window.location.reload();
          } else {
            const err = await res.json();
            alert(err.error || 'Failed to submit proposal');
          }
        } catch (e) {
          alert(e.message);
        }
      });
    </script>
  `;
}

export function renderPartnershipsPage({ lang, partnerships = [], locations = [], filters = new URLSearchParams() }) {
  const isRtl = lang === 'ar';

  return `
    <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #ffffff; padding-block: var(--space-10);">
      <div class="container cluster" style="justify-content: space-between; align-items: center;">
        <div style="max-inline-size: 700px;">
          <h1 style="font-size: 2.4rem; font-weight: 800; color: #ffffff; margin: 0 0 8px;">
            ${isRtl ? 'سوق الشراكات والاستثمار الزراعي' : 'Agricultural Partnerships & Investment'}
          </h1>
          <p style="color: #94a3b8; margin: 0; font-size: 1.1rem; line-height: 1.6;">
            ${isRtl ? 'فرص استثمارية موثقة للشراكة مع ملاك أراضٍ أو مستثمرين ماليين وتشغيليين في مشاريع زراعية وإنتاج حيواني.' : 'Explore verified agricultural joint ventures, capital investor requests, and operating land partnerships.'}
          </p>
        </div>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-6);">
      <div class="cluster" style="justify-content:space-between"><h2>${isRtl?'فرص الشراكة':'Partnership opportunities'}</h2><a class="btn btn--primary btn--sm" href="/${lang}/my/partnerships/new">${isRtl?'انشر فرصة شراكة':'Post partnership'}</a></div>
      <form method="GET" class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.75rem">
        <select name="gov" class="form-control"><option value="all">${isRtl?'كل المحافظات':'All governorates'}</option>${locations.map(l=>`<option value="${escapeHtml(l.slug)}">${escapeHtml(isRtl?l.name_ar:l.name_en)}</option>`).join('')}</select>
        <select name="activity" class="form-control"><option value="all">${isRtl?'كل الأنشطة':'All activities'}</option>${[['vegetable','خضروات','Vegetables'],['fruit','فاكهة','Fruit'],['livestock','إنتاج حيواني','Livestock'],['mixed','مختلطة','Mixed'],['poultry','دواجن','Poultry']].map(([v,ar,en])=>`<option value="${v}">${isRtl?ar:en}</option>`).join('')}</select>
        <input name="minArea" type="number" class="form-control" placeholder="${isRtl?'مساحة من':'Area from'}"><input name="maxArea" type="number" class="form-control" placeholder="${isRtl?'مساحة إلى':'Area to'}">
        <select name="goal" class="form-control"><option value="all">${isRtl?'كل الأهداف':'All goals'}</option><option value="expansion">${isRtl?'توسع':'Expansion'}</option><option value="operations">${isRtl?'تشغيل':'Operations'}</option><option value="investment">${isRtl?'استثمار':'Investment'}</option></select>
        <select name="partnerType" class="form-control"><option value="all">${isRtl?'كل الشركاء':'All partner types'}</option><option value="capital">${isRtl?'ممول':'Capital'}</option><option value="operator">${isRtl?'مشغل':'Operator'}</option><option value="both">${isRtl?'تمويل وتشغيل':'Both'}</option></select>
        <select name="sort" class="form-control"><option value="newest">${isRtl?'الأحدث':'Newest'}</option><option value="area_asc">${isRtl?'المساحة من الأقل':'Area low-high'}</option><option value="area_desc">${isRtl?'المساحة من الأعلى':'Area high-low'}</option></select>
        <button class="btn btn--primary btn--sm">${isRtl?'فلترة':'Filter'}</button>
      </form>
      <div class="grid grid--cols-2" style="gap: var(--space-6);">
        ${partnerships.map(p => `
          <div class="card" style="padding: var(--space-6); background: #ffffff; border-top: 4px solid var(--color-accent); display: flex; flex-direction: column; height: 100%; gap: var(--space-4);">
            <div class="cluster" style="justify-content: space-between;">
              <span class="badge badge--warning">
                ${p.partnership_type === 'capital_investor' ? (isRtl ? 'مطلوب شريك ممول' : 'Capital Investor Needed') : (isRtl ? 'مطلوب شريك تشغيلي' : 'Operating Partner')}
              </span>
              <span style="font-size: 0.85rem; color: var(--color-text-muted);">
                📍 ${escapeHtml(isRtl ? (p.gov_name_ar || p.gov_name_en) : p.gov_name_en)}
              </span>
            </div>

            <h3 style="font-size: 1.35rem; font-weight: 700; color: var(--color-secondary); margin: 0; min-height: 2.6em; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${escapeHtml(isRtl ? p.title_ar : p.title_en)}
            </h3>

            <div class="grid grid--cols-2" style="background: var(--color-surface-alt); padding: var(--space-3); border-radius: 8px;">
              <div>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">${isRtl ? 'رأس المال المطلوب' : 'Required Capital'}</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: var(--color-primary);">${formatEgp(p.required_capital)} EGP</div>
              </div>
              <div>
                <div style="font-size: 0.8rem; color: var(--color-text-muted);">${isRtl ? 'الحصة المعروضة' : 'Offered Equity'}</div>
                <div style="font-size: 1.25rem; font-weight: 800; color: var(--color-accent);">${p.equity_share_percent}%</div>
              </div>
            </div>

            <p style="color: var(--color-text-secondary); line-height: 1.6; margin: 0; font-size: 0.95rem; flex: 1 1 auto; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${escapeHtml(isRtl ? p.objectives_ar : p.objectives_en)}
            </p>

            <div style="margin-top: auto; border-top: 1px solid var(--color-border); padding-top: var(--space-4); display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <span style="font-size: 0.85rem; color: var(--color-text-muted); display: inline-flex; align-items: center; gap: 4px;">
                ${isRtl ? 'المسؤول:' : 'Contact:'} ${escapeHtml(p.contact_name)} (<span dir="ltr" class="phone-number" style="direction: ltr !important; unicode-bidi: isolate !important; display: inline-block;">&lrm;${escapeHtml(p.contact_phone)}</span>)
              </span>
              <span><a href="/${lang}/partnerships/${p.id}" class="btn btn--outline btn--sm">${isRtl?'التفاصيل والتقديم':'Details & apply'}</a>
              <a href="https://wa.me/${(p.contact_whatsapp || '').replace(/[^0-9]/g, '')}" target="_blank" class="whatsapp-btn btn btn--sm" style="border-radius: 6px;">
                ${isRtl ? 'تواصل للشراكة' : 'Discuss Partnership'}
              </a></span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderQuickBuyPage({ lang, locations = [] }) {
  const isRtl = lang === 'ar';

  return `
    <div class="container" style="padding-block: var(--space-10); max-inline-size: 750px;">
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-5); background: #ffffff;">
        <div>
          <span class="badge badge--info">${isRtl ? 'خدمة للمشترين والمستثمرين' : 'For Qualified Buyers'}</span>
          <h1 style="font-size: 2rem; font-weight: 800; color: var(--color-secondary); margin: 8px 0 4px;">
            ${isRtl ? 'شراء سريع مع أصول ومبادلة' : 'Quick Buy with Assets'}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0; line-height: 1.6;">
            ${isRtl ? 'سجل مواصفات المزرعة التي تبحث عنها وميزانيتك النقدية، مع إمكانية مبادلة أصول عقارية أو سيارات أو معدات ثقيلة.' : 'Submit your target farm criteria and cash budget. Optionally trade in real estate, vehicles, or equipment.'}
          </p>
        </div>

        <form id="quick-buy-form" class="stack" style="gap: var(--space-4);">
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'الاسم بالكامل' : 'Full Name'}</label>
              <input type="text" name="fullName" required class="form-control" placeholder="${isRtl ? 'محمد عبد الله' : 'Full Name'}">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'رقم الهاتف / الواتساب' : 'Mobile Number'}</label>
              <input type="tel" name="mobile" required class="form-control" placeholder="+20 100 000 0000">
            </div>
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'السيولة النقدية المتاحة (جنيه)' : 'Available Cash Budget (EGP)'}</label>
            <input type="number" name="cashAmount" required class="form-control" placeholder="10000000">
          </div>

          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'المحافظة المفضلة' : 'Preferred Governorate'}</label>
              <select name="governorateId" class="form-control">
                <option value="">${isRtl ? 'أي محافظة مناسبة' : 'Any Suitable Location'}</option>
                ${locations.map(loc => `<option value="${loc.id}">${isRtl ? loc.name_ar : loc.name_en}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'المساحة المطلوبة (فدان تقريباً)' : 'Target Area (Feddans approx)'}</label>
              <input type="number" name="minArea" class="form-control" placeholder="25">
            </div>
          </div>

          <div class="form-group" style="margin:0"><label class="form-label">${isRtl?'تفاصيل المزرعة المطلوبة':'Desired farm details'}</label>
            <textarea name="desiredDetails" rows="3" class="form-control"></textarea></div>
          <div style="border-top:1px solid var(--color-border);padding-top:var(--space-4)">
            <strong>${isRtl?'أصول للمبادلة':'Exchange assets'}</strong>
            <div id="asset-groups"></div>
            <div class="cluster" style="gap:.5rem;margin-top:.75rem">
              <button type="button" class="btn btn--outline btn--sm" data-add-asset="real_estate">+ ${isRtl?'عقار':'Real estate'}</button>
              <button type="button" class="btn btn--outline btn--sm" data-add-asset="industrial">+ ${isRtl?'أصل صناعي':'Industrial asset'}</button>
              <button type="button" class="btn btn--outline btn--sm" data-add-asset="vehicle">+ ${isRtl?'مركبة':'Vehicle'}</button>
            </div>
            <p><strong>${isRtl?'عدد الأصول':'Asset count'}:</strong> <span id="asset-count">0</span> · <strong>${isRtl?'الإجمالي الفرعي':'Subtotal'}:</strong> <span id="asset-subtotal">0</span> EGP</p>
          </div>
          <label><input type="checkbox" name="acceptsInstallments" value="true"> ${isRtl?'أقبل الشراء بالتقسيط':'I accept installments'}</label>
          <label><input type="checkbox" name="acceptsExchange" value="true"> ${isRtl?'أقبل المبادلة':'I accept exchange'}</label>
          <p style="color:var(--color-text-muted)">${isRtl?'طلب مساعدة فقط: لا يُنشر في السوق ولا يضمن توفر مزرعة أو إتمام صفقة.':'Assisted request only: not published in the marketplace and does not guarantee a farm or transaction.'}</p>

          <button type="submit" class="btn btn--primary" style="height: 48px; font-weight: 700; font-size: 1rem; margin-top: 8px;">
            ${isRtl ? 'إرسال طلب الشراء السريع' : 'Submit Quick Buy Request'}
          </button>
        </form>
      </div>
    </div>

    <script>
      const assetGroups=document.getElementById('asset-groups');
      function refreshAssets(){const rows=[...document.querySelectorAll('[data-asset-row]')];document.getElementById('asset-count').textContent=rows.length;document.getElementById('asset-subtotal').textContent=rows.reduce((sum,row)=>sum+Number(row.querySelector('[data-asset-value]').value||0),0).toLocaleString();}
      document.querySelectorAll('[data-add-asset]').forEach(btn=>btn.addEventListener('click',()=>{const row=document.createElement('div');row.dataset.assetRow=btn.dataset.addAsset;row.style.cssText='display:grid;grid-template-columns:1fr 160px auto;gap:.5rem;margin-top:.5rem';row.innerHTML='<input class="form-control" data-asset-description placeholder="${isRtl?'وصف الأصل':'Asset description'}"><input class="form-control" data-asset-value type="number" min="0" placeholder="${isRtl?'القيمة التقديرية':'Estimated value'}"><button type="button" class="btn btn--ghost btn--sm">${isRtl?'حذف':'Delete'}</button>';row.querySelector('button').onclick=()=>{row.remove();refreshAssets()};row.querySelector('[data-asset-value]').oninput=refreshAssets;assetGroups.appendChild(row);refreshAssets();}));
      document.getElementById('quick-buy-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(this).entries());
        data.acceptsInstallments = Boolean(data.acceptsInstallments); data.acceptsExchange = Boolean(data.acceptsExchange);
        data.assets = [...document.querySelectorAll('[data-asset-row]')].map(row => ({type:row.dataset.assetRow,description:row.querySelector('[data-asset-description]').value,estimatedValue:Number(row.querySelector('[data-asset-value]').value||0)}));
        try {
          const res = await window.farminnFetch('/api/quick-buy', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          if (res.ok) {
            alert(resData.message || 'Submitted successfully');
            this.reset();
          } else {
            alert(resData.error || 'Error submitting');
          }
        } catch (e) {
          alert(e.message);
        }
      });
    </script>
  `;
}

export function renderQuickSellPage({ lang, locations = [] }) {
  const isRtl = lang === 'ar';

  return `
    <div class="container" style="padding-block: var(--space-10); max-inline-size: 750px;">
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-5); background: #ffffff;">
        <div>
          <span class="badge badge--warning">${isRtl ? 'خدمة لملاك المزارع' : 'For Farm Owners'}</span>
          <h1 style="font-size: 2rem; font-weight: 800; color: var(--color-secondary); margin: 8px 0 4px;">
            ${isRtl ? 'بيع سريع بمساعدة إدارة فارم إن' : 'Quick Sell Assisted'}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0; line-height: 1.6;">
            ${isRtl ? 'اعرض مزرعتك للبيع السريع مع مساعدة الإدارة في المعاينة ومطابقة المشترين الجادين، مع إمكانية التقسيط أو المبادلة بأصول.' : 'Sell your farm quickly with administrative assistance, matching qualified buyers, with flexible installment or exchange options.'}
          </p>
        </div>

        <form id="quick-sell-form" class="stack" style="gap: var(--space-4);">
          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'اسم المالك بالكامل' : 'Full Name'}</label>
              <input type="text" name="fullName" required class="form-control" placeholder="${isRtl ? 'محمد عبد الله' : 'Full Name'}">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'رقم الهاتف / الواتساب' : 'Mobile Number'}</label>
              <input type="tel" name="mobile" required class="form-control" placeholder="+20 100 000 0000">
            </div>
          </div>

          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'اسم أو وصف المزرعة' : 'Farm Reference Name'}</label>
              <input type="text" name="farmName" required class="form-control" placeholder="${isRtl ? 'مزرعة زيتون بطريق العلمين' : 'Olive farm Alamein road'}">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'المحافظة' : 'Governorate'}</label>
              <select name="governorateId" class="form-control">
                ${locations.map(loc => `<option value="${loc.id}">${isRtl ? loc.name_ar : loc.name_en}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid grid--cols-2" style="gap: var(--space-4);">
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'المساحة (فدان)' : 'Area (Feddan)'}</label>
              <input type="number" name="areaFeddan" required class="form-control" placeholder="50">
            </div>
            <div class="form-group" style="margin: 0;">
              <label class="form-label">${isRtl ? 'السعر المطلوب (جنيه)' : 'Asking Price (EGP)'}</label>
              <input type="number" name="askingPrice" required class="form-control" placeholder="15000000">
            </div>
          </div>

          <div class="cluster" style="gap: var(--space-6); padding-block: 4px;">
            <label class="cluster" style="gap: 8px; cursor: pointer;">
              <input type="checkbox" name="installments" value="true">
              <span style="font-weight: 600;">${isRtl ? 'أقبل البيع بالتقسيط' : 'Accept Installments'}</span>
            </label>
            <label class="cluster" style="gap: 8px; cursor: pointer;">
              <input type="checkbox" name="exchange" value="true">
              <span style="font-weight: 600;">${isRtl ? 'أقبل المبادلة بأصول' : 'Accept Asset Exchange'}</span>
            </label>
          </div>

          <div class="grid grid--cols-2" style="gap:var(--space-4)">
            <label>${isRtl?'النشاط الرئيسي':'Main activity'}<select name="activityType" class="form-control">${[['vegetable','خضروات','Vegetables'],['fruit','فاكهة','Fruit'],['livestock','إنتاج حيواني','Livestock'],['mixed','مختلطة','Mixed'],['poultry','دواجن','Poultry']].map(([v,ar,en])=>`<option value="${v}">${isRtl?ar:en}</option>`).join('')}</select></label>
            <label>${isRtl?'مصدر المياه':'Water source'}<select name="waterSource" class="form-control"><option value="well">${isRtl?'بئر':'Well'}</option><option value="canal">${isRtl?'ترعة':'Canal'}</option><option value="nile">${isRtl?'نيل':'Nile'}</option><option value="artesian_well">${isRtl?'بئر ارتوازي':'Artesian well'}</option></select></label>
          </div>
          <p style="color:var(--color-text-muted)">${isRtl?'طلب مساعدة فقط: لا تُنشر المزرعة ولا يضمن وجود مشترٍ.':'Assisted request only: the farm is not published and no buyer is guaranteed.'} <a href="/${lang}/my/farms/new">${isRtl?'أو اعرضها في السوق':'Or list it in the marketplace'}</a></p>
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'تفاصيل المزرعة ومصادر المياه والري' : 'Farm Details (Water, power, trees)'}</label>
            <textarea name="farmDetails" rows="3" class="form-control" placeholder="${isRtl ? 'بئر ارتوازي، شبكة ري، نوع الشجر...' : 'Well specs, irrigation, trees...'}"></textarea>
          </div>

          <button type="submit" class="btn btn--primary" style="height: 48px; font-weight: 700; font-size: 1rem; margin-top: 8px;">
            ${isRtl ? 'إرسال طلب البيع للمعاينة' : 'Submit Assisted Sell Request'}
          </button>
        </form>
      </div>
    </div>

    <script>
      document.getElementById('quick-sell-form')?.addEventListener('submit', async function(e) {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(this).entries());
        data.installments = !!data.installments;
        data.exchange = !!data.exchange;
        try {
          const res = await window.farminnFetch('/api/quick-sell', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          if (res.ok) {
            alert(resData.message || 'Submitted successfully');
            this.reset();
          } else {
            alert(resData.error || 'Error submitting');
          }
        } catch (e) {
          alert(e.message);
        }
      });
    </script>
  `;
}

export function renderSuppliersPage({ lang, suppliers = [], categories = [], filters = new URLSearchParams() }) {
  const isRtl = lang === 'ar';

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-8);">
      <div class="container">
        <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 8px;">
          ${isRtl ? 'دليل الشركات والموردين الزراعيين' : 'Agricultural Suppliers Directory'}
        </h1>
        <p style="color: var(--color-text-muted); margin: 0; font-size: 1.05rem;">
          ${isRtl ? 'شركات موثوقة في شبكات الري، الطاقة الشمسية، التقاوي، الأسمدة، والميكنة الزراعية' : 'Certified vendors for modern irrigation, solar pumping, certified seedlings, and fertilizers'}
        </p>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-6);">
      <div class="cluster" style="justify-content:space-between"><strong>${suppliers.length} ${isRtl?'مورد معتمد':'approved suppliers'}</strong><a class="btn btn--primary btn--sm" href="/${lang}/suppliers/apply">${isRtl?'انضم كمورد':'Apply as supplier'}</a></div>
      <form method="GET" class="card" style="display:grid;grid-template-columns:2fr 1fr auto;gap:.75rem">
        <input name="q" value="${escapeHtml(filters.get('q') || '')}" class="form-control" placeholder="${isRtl?'ابحث عن مورد أو منتج':'Search suppliers or products'}">
        <select name="category" class="form-control"><option value="all">${isRtl?'كل الفئات':'All categories'}</option>${[['fertilizers','أسمدة','Fertilizers'],['seeds','تقاوي وشتلات','Seeds'],['irrigation-equipment','معدات ري','Irrigation equipment'],['machinery','ميكنة','Machinery'],['animal-feed','أعلاف','Animal feed'],['pesticides-protection','مبيدات ووقاية','Pesticides & protection']].map(([v,ar,en])=>`<option value="${v}" ${filters.get('category')===v?'selected':''}>${isRtl?ar:en}</option>`).join('')}</select>
        <button class="btn btn--primary btn--sm">${isRtl?'بحث':'Search'}</button>
      </form>
      <div class="grid grid--cols-3" style="gap: var(--space-6); align-items: stretch;">
        ${suppliers.map(s => {
          const cleanPhone = (s.phone || '').replace(/[^0-9]/g, '');
          const cleanWhatsapp = (s.whatsapp || '').replace(/[^0-9]/g, '');
          const fallbackImg = s.category_slug === 'solar-energy'
            ? 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=600&q=80'
            : s.category_slug === 'fertilizers'
            ? 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80'
            : 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=600&q=80';
          return `
          <div class="card" style="display: flex; flex-direction: column; height: 100%; padding: 0; overflow: hidden; background: #ffffff; border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); transition: transform 0.2s ease, box-shadow 0.2s ease;">
            <!-- Supplier Cover Image with Verified Badge -->
            <div style="position: relative; width: 100%; height: 175px; background: var(--color-surface-alt); overflow: hidden;">
              <img src="${escapeHtml(s.logo_url || fallbackImg)}" alt="${escapeHtml(isRtl ? s.company_name_ar : s.company_name_en)}" style="width: 100%; height: 100%; object-fit: cover; display: block;" onerror="this.onerror=null; this.src='${fallbackImg}';">
              <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 100%);"></div>
              <span class="badge badge--success" style="position: absolute; top: 12px; inset-inline-end: 12px; font-size: 0.75rem; padding: 4px 10px; background: #166534; color: #ffffff; font-weight: 700; border: none; box-shadow: 0 2px 4px rgba(0,0,0,0.25);">
                ✔ ${isRtl ? 'مورد معتمد' : 'Verified Vendor'}
              </span>
            </div>

            <!-- Card Content Body -->
            <div style="padding: var(--space-5); display: flex; flex-direction: column; flex: 1 1 auto; gap: var(--space-3);">
              <h3 style="font-size: 1.15rem; font-weight: 800; color: var(--color-secondary); margin: 0; line-height: 1.4; min-height: 2.8em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${escapeHtml(isRtl ? s.company_name_ar : s.company_name_en)}
              </h3>

              <p style="font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; min-height: 4.8em; flex: 1 1 auto; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                ${escapeHtml(isRtl ? s.description_ar : s.description_en)}
              </p>

              <!-- Bottom Action Bar Fixed to Bottom -->
              <div style="margin-top: auto; padding-top: var(--space-4); border-top: 1px solid var(--color-border); display: flex; justify-content: space-between; align-items: center; gap: 8px;">
                <a href="tel:${cleanPhone}" style="text-decoration: none; font-size: 0.88rem; font-weight: 600; color: var(--color-text-muted); display: inline-flex; align-items: center; gap: 6px;">
                  <span style="font-size: 0.95rem;">📞</span>
                  <span dir="ltr" class="phone-number" style="direction: ltr !important; unicode-bidi: isolate !important; display: inline-block;">&lrm;${escapeHtml(s.phone)}</span>
                </a>
                <a href="https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(isRtl ? `مرحباً، أطلب عرض أسعار من ${s.company_name_ar}` : `Hello, inquiring about products from ${s.company_name_en}`)}" target="_blank" rel="noopener" class="whatsapp-btn btn btn--sm" style="border-radius: 6px; padding: 7px 16px; font-weight: 700;">
                  ${isRtl ? 'طلب تسعير' : 'Get Quote'}
                </a>
              </div>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderHumanResourcesPage({ lang, specialists = [], categories = [], filters = new URLSearchParams() }) {
  const isRtl = lang === 'ar';

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-8);">
      <div class="container">
        <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 8px;">
          ${isRtl ? 'الكوادر والخبراء الزراعيين' : 'Agricultural Human Resources'}
        </h1>
        <p style="color: var(--color-text-muted); margin: 0; font-size: 1.05rem;">
          ${isRtl ? 'نخبة المهندسين الزراعيين ومديري المزارع واستشاريي الثروة الحيوانية' : 'Certified agronomists, farm general managers, irrigation specialists, and veterinarians'}
        </p>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-6);">
      <div class="cluster" style="justify-content:space-between"><strong>${specialists.length} ${isRtl?'ملف منشور بموافقة صاحبه':'public profiles with consent'}</strong><a class="btn btn--primary btn--sm" href="/${lang}/human-resources/apply">${isRtl?'انضم للكوادر':'Apply to HR'}</a></div>
      <form method="GET" class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:.75rem">
        <input name="q" value="${escapeHtml(filters.get('q') || '')}" class="form-control" placeholder="${isRtl?'بحث':'Search'}">
        <select name="category" class="form-control"><option value="all">${isRtl?'كل الفئات':'All categories'}</option>${[['veterinarian','طبيب بيطري','Veterinarian'],['consultant','استشاري','Consultant'],['agricultural-engineer','مهندس زراعي','Agricultural engineer'],['labor','عمالة','Labor'],['contractor','مقاول','Contractor']].map(([v,ar,en])=>`<option value="${v}" ${filters.get('category')===v?'selected':''}>${isRtl?ar:en}</option>`).join('')}</select>
        <select name="employmentType" class="form-control"><option value="all">${isRtl?'دائم أو مؤقت':'Permanent or temporary'}</option><option value="permanent">${isRtl?'دائم':'Permanent'}</option><option value="temporary">${isRtl?'مؤقت':'Temporary'}</option></select>
        <select name="minYears" class="form-control"><option value="0">${isRtl?'أي خبرة':'Any experience'}</option><option value="3">3+ ${isRtl?'سنوات':'years'}</option><option value="5">5+ ${isRtl?'سنوات':'years'}</option><option value="10">10+ ${isRtl?'سنوات':'years'}</option></select>
        <button class="btn btn--primary btn--sm">${isRtl?'فلترة':'Filter'}</button>
      </form>
      <div class="grid grid--cols-3" style="gap: var(--space-6);">
        ${specialists.map(sp => {
          const cleanPhone = (sp.phone || '').replace(/[^0-9]/g, '');
          const cleanWhatsapp = (sp.whatsapp || '').replace(/[^0-9]/g, '');
          return `
          <div class="card" style="padding: var(--space-5); display: flex; flex-direction: column; height: 100%; gap: var(--space-3); background: #ffffff; border: 1px solid var(--color-border); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);">
            <div class="cluster" style="gap: 12px; align-items: center;">
              <img src="${escapeHtml(sp.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80')}" alt="${escapeHtml(sp.full_name_en)}" style="width: 56px; height: 56px; border-radius: 50%; object-fit: cover; flex-shrink: 0;">
              <div>
                <h3 style="font-size: 1.15rem; font-weight: 700; margin: 0; min-height: 1.4em;">
                  ${escapeHtml(isRtl ? sp.full_name_ar : sp.full_name_en)}
                </h3>
                <span style="font-size: 0.85rem; color: var(--color-primary); font-weight: 600; display: block;">
                  ${escapeHtml(isRtl ? sp.title_ar : sp.title_en)}
                </span>
              </div>
            </div>

            <div class="cluster" style="gap: 6px;">
              <span class="spec-pill"><strong>${sp.experience_years}</strong> ${isRtl ? 'سنوات خبرة' : 'Years Exp'}</span>
              <span class="badge badge--success" style="font-size: 0.72rem;">✔ ${isRtl ? 'مؤهل معتمد' : 'Verified'}</span>
            </div>

            <p style="font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; flex: 1 1 auto; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${escapeHtml(isRtl ? sp.bio_ar : sp.bio_en)}
            </p>

            <div style="margin-top: auto; border-top: 1px solid var(--color-border); padding-top: var(--space-3); display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <a href="tel:${cleanPhone}" style="text-decoration: none; font-size: 0.85rem; color: var(--color-text-muted); display: inline-flex; align-items: center; gap: 4px;">
                <span>📞</span>
                <span dir="ltr" class="phone-number" style="direction: ltr !important; unicode-bidi: isolate !important; display: inline-block;">&lrm;${escapeHtml(sp.phone)}</span>
              </a>
              <a href="https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(isRtl ? `مرحباً، أستفسر بخصوص التعاون مع ${sp.full_name_ar}` : `Inquiring regarding cooperation with ${sp.full_name_en}`)}" target="_blank" class="btn btn--sm btn--primary" style="border-radius: 6px;">
                ${isRtl ? 'طلب توظيف' : 'Hire / Contact'}
              </a>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderSignInPage({ lang }) {
  const isRtl = lang === 'ar';

  return `
    <div class="container" style="padding-block: var(--space-12); max-inline-size: 460px;">
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-5); background: #ffffff;">
        <div style="text-align: center;">
          <img src="/public/assets/farminn-logo.svg" alt="Farm INN" width="117" height="82" style="inline-size:96px;block-size:auto;aspect-ratio:117 / 82;object-fit:contain;margin-inline:auto">
          <h1 style="font-size: 1.8rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 6px;">
            ${isRtl ? 'تسجيل الدخول إلى فارم إن' : 'Sign In to FARMINN'}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0; font-size: 0.95rem;">
            ${isRtl ? 'أو أنشئ حساباً جديداً لإدارة مزارعك واستثماراتك' : 'Access your personal dashboard & listings'}
          </p>
        </div>


        <!-- Tabs -->
        <div class="cluster" style="border-bottom: 2px solid var(--color-border); gap: 0;">
          <button type="button" id="tab-login-btn" class="btn btn--ghost" style="flex: 1; border-radius: 0; border-bottom: 2px solid var(--color-primary); font-weight: 700; color: var(--color-primary);">
            ${isRtl ? 'تسجيل الدخول' : 'Sign In'}
          </button>
          <button type="button" id="tab-register-btn" class="btn btn--ghost" style="flex: 1; border-radius: 0; font-weight: 600; color: var(--color-text-muted);">
            ${isRtl ? 'إنشاء حساب جديد' : 'Register'}
          </button>
        </div>

        <!-- Login Form -->
        <form id="login-form" class="stack" style="gap: var(--space-4);">
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
            <input type="email" name="email" required class="form-control" placeholder="user@example.com">
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'كلمة المرور' : 'Password'}</label>
            <input type="password" name="password" required class="form-control" placeholder="••••••••">
          </div>

          <div class="cluster" style="justify-content: space-between; font-size: 0.85rem;">
            <label class="cluster" style="gap: 6px; cursor: pointer;">
              <input type="checkbox" name="rememberMe" value="true">
              <span>${isRtl ? 'تذكرني' : 'Remember me'}</span>
            </label>
          </div>

          <button type="submit" class="btn btn--primary" style="height: 46px; font-weight: 700;">
            ${isRtl ? 'دخول' : 'Sign In'}
          </button>
        </form>

        <div style="text-align: center; font-size: 0.9rem;">
          <a href="#" id="forgot-toggle">${isRtl ? 'نسيت كلمة المرور؟' : 'Forgot your password?'}</a>
        </div>

        <!-- Forgot Password Form (hidden initially) -->
        <form id="forgot-form" class="stack" style="gap: var(--space-4); display: none;">
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
            <input type="email" name="email" required class="form-control" placeholder="user@example.com">
          </div>
          <button type="submit" class="btn btn--primary" style="height: 46px; font-weight: 700;">
            ${isRtl ? 'أرسل رابط إعادة التعيين' : 'Send Reset Link'}
          </button>
          <p style="color: var(--color-text-muted); margin: 0; font-size: 0.85rem; text-align: center;">
            ${isRtl ? 'إذا كان البريد مسجلاً لدينا، ستصلك تعليمات إعادة التعيين.' : 'If the email is registered, reset instructions will be sent to it.'}
          </p>
        </form>

        <!-- Register Form (hidden initially) -->
        <form id="register-form" class="stack" style="gap: var(--space-4); display: none;">
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'الاسم بالكامل' : 'Full Name'}</label>
            <input type="text" name="fullName" required class="form-control" placeholder="${isRtl ? 'أحمد منصور' : 'Your Name'}">
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'البريد الإلكتروني' : 'Email Address'}</label>
            <input type="email" name="email" required class="form-control" placeholder="user@example.com">
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'رقم الهاتف / الواتساب' : 'Mobile Number'}</label>
            <input type="tel" name="mobile" required class="form-control" placeholder="+20 100 000 0000">
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'نوع الحساب' : 'Account Type'}</label>
            <select name="accountType" class="form-control">
              <option value="buyer">${isRtl ? 'مشتري / مستثمر زراعي' : 'Buyer / Investor'}</option>
              <option value="farm_owner">${isRtl ? 'مالك مزرعة' : 'Farm Owner'}</option>
              <option value="farm_manager">${isRtl ? 'مهندس / مدير مزرعة' : 'Agronomist / Farm Manager'}</option>
              <option value="supplier">${isRtl ? 'شركة توريدات زراعية' : 'Agricultural Supplier'}</option>
            </select>
          </div>

          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'كلمة المرور' : 'Password'}</label>
            <input type="password" name="password" required class="form-control" placeholder="••••••••">
          </div>

          <button type="submit" class="btn btn--primary" style="height: 46px; font-weight: 700;">
            ${isRtl ? 'إنشاء الحساب' : 'Create Account'}
          </button>
        </form>

        <div id="auth-msg" style="font-size: 0.9rem; text-align: center; display: none;"></div>
      </div>
    </div>

    <script>
      const tabLogin = document.getElementById('tab-login-btn');
      const tabReg = document.getElementById('tab-register-btn');
      const formLogin = document.getElementById('login-form');
      const formReg = document.getElementById('register-form');
      const msgBox = document.getElementById('auth-msg');

      tabLogin.addEventListener('click', () => {
        formLogin.style.display = 'flex';
        formReg.style.display = 'none';
        tabLogin.style.borderColor = 'var(--color-primary)';
        tabLogin.style.color = 'var(--color-primary)';
        tabReg.style.borderColor = 'transparent';
        tabReg.style.color = 'var(--color-text-muted)';
      });

      tabReg.addEventListener('click', () => {
        formLogin.style.display = 'none';
        formReg.style.display = 'flex';
        tabReg.style.borderColor = 'var(--color-primary)';
        tabReg.style.color = 'var(--color-primary)';
        tabLogin.style.borderColor = 'transparent';
        tabLogin.style.color = 'var(--color-text-muted)';
      });

      formLogin.addEventListener('submit', async function(e) {
        e.preventDefault();
        msgBox.style.display = 'none';
        const data = Object.fromEntries(new FormData(this).entries());
        try {
          const res = await window.farminnFetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          if (res.ok) {
            window.location.href = '/${lang}/my';
          } else {
            msgBox.style.display = 'block';
            msgBox.style.color = 'var(--color-danger)';
            msgBox.innerText = resData.error || 'Login failed';
          }
        } catch (e) {
          msgBox.style.display = 'block';
          msgBox.style.color = 'var(--color-danger)';
          msgBox.innerText = e.message;
        }
      });

      formReg.addEventListener('submit', async function(e) {
        e.preventDefault();
        msgBox.style.display = 'none';
        const data = Object.fromEntries(new FormData(this).entries());
        try {
          const res = await window.farminnFetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          if (res.ok) {
            window.location.href = '/${lang}/my';
          } else {
            msgBox.style.display = 'block';
            msgBox.style.color = 'var(--color-danger)';
            msgBox.innerText = resData.error || 'Registration failed';
          }
        } catch (e) {
          msgBox.style.display = 'block';
          msgBox.style.color = 'var(--color-danger)';
          msgBox.innerText = e.message;
        }
      });

      const forgotToggle = document.getElementById('forgot-toggle');
      const formForgot = document.getElementById('forgot-form');
      forgotToggle.addEventListener('click', (e) => {
        e.preventDefault();
        const show = formForgot.style.display === 'none';
        formForgot.style.display = show ? 'flex' : 'none';
        formLogin.style.display = show ? 'none' : 'flex';
        formReg.style.display = 'none';
      });

      formForgot.addEventListener('submit', async function(e) {
        e.preventDefault();
        msgBox.style.display = 'none';
        const data = Object.fromEntries(new FormData(this).entries());
        try {
          const res = await window.farminnFetch('/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const resData = await res.json();
          msgBox.style.display = 'block';
          msgBox.style.color = 'var(--color-success)';
          msgBox.innerText = resData.message || '${isRtl ? 'إذا كان البريد مسجلاً لدينا، ستصلك تعليمات إعادة التعيين.' : 'If the email is registered, reset instructions will be sent to it.'}';
          formForgot.style.display = 'none';
          formLogin.style.display = 'flex';
        } catch (e) {
          msgBox.style.display = 'block';
          msgBox.style.color = 'var(--color-danger)';
          msgBox.innerText = e.message;
        }
      });
    </script>
  `;
}

export function renderResetPasswordPage({ lang, token = '' }) {
  const isRtl = lang === 'ar';

  return `
    <div class="container" style="padding-block: var(--space-12); max-inline-size: 460px;">
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-5); background: #ffffff;">
        <div style="text-align: center;">
          <img src="/public/assets/farminn-logo.svg" alt="Farm INN" width="117" height="82" style="inline-size:96px;block-size:auto;aspect-ratio:117 / 82;object-fit:contain;margin-inline:auto">
          <h1 style="font-size: 1.8rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 6px;">
            ${isRtl ? 'تعيين كلمة مرور جديدة' : 'Set a New Password'}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0; font-size: 0.95rem;">
            ${isRtl ? 'الرابط صالح لمدة 30 دقيقة ويُستخدم مرة واحدة فقط' : 'The link is valid for 30 minutes and can be used once'}
          </p>
        </div>

        ${token ? `
        <form id="reset-form" class="stack" style="gap: var(--space-4);">
          <input type="hidden" name="token" value="${escapeHtml(token)}">
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'كلمة المرور الجديدة' : 'New Password'}</label>
            <input type="password" name="newPassword" required minlength="8" class="form-control" placeholder="••••••••">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'تأكيد كلمة المرور' : 'Confirm New Password'}</label>
            <input type="password" name="confirmPassword" required minlength="8" class="form-control" placeholder="••••••••">
          </div>
          <button type="submit" class="btn btn--primary" style="height: 46px; font-weight: 700;">
            ${isRtl ? 'تعيين كلمة المرور' : 'Reset Password'}
          </button>
        </form>
        <div style="text-align: center; font-size: 0.9rem;">
          <a href="/${lang}/sign-in">${isRtl ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}</a>
        </div>
        ` : `
        <p style="text-align: center; color: var(--color-danger);">
          ${isRtl ? 'رابط إعادة التعيين غير صالح. اطلب رابطاً جديداً من صفحة تسجيل الدخول.' : 'This reset link is invalid. Please request a new one from the sign-in page.'}
        </p>
        <div style="text-align: center; font-size: 0.9rem;">
          <a href="/${lang}/sign-in">${isRtl ? 'العودة لتسجيل الدخول' : 'Back to Sign In'}</a>
        </div>
        `}

        <div id="reset-msg" style="font-size: 0.9rem; text-align: center; display: none;"></div>
      </div>
    </div>

    <script>
      const resetForm = document.getElementById('reset-form');
      const resetMsg = document.getElementById('reset-msg');
      resetForm?.addEventListener('submit', async function(e) {
        e.preventDefault();
        resetMsg.style.display = 'none';
        const data = Object.fromEntries(new FormData(this).entries());
        if (data.newPassword !== data.confirmPassword) {
          resetMsg.style.display = 'block';
          resetMsg.style.color = 'var(--color-danger)';
          resetMsg.textContent = '${isRtl ? 'كلمتا المرور غير متطابقتين' : 'Passwords do not match'}';
          return;
        }
        try {
          const res = await window.farminnFetch('/api/auth/reset-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: data.token, newPassword: data.newPassword })
          });
          const resData = await res.json();
          resetMsg.style.display = 'block';
          if (res.ok) {
            resetMsg.style.color = 'var(--color-success)';
            resetMsg.textContent = resData.message || '${isRtl ? 'تم تعيين كلمة المرور، يمكنك تسجيل الدخول الآن' : 'Password reset. You can now sign in.'}';
            resetForm.style.display = 'none';
          } else {
            resetMsg.style.color = 'var(--color-danger)';
            resetMsg.textContent = resData.error || 'Reset failed';
          }
        } catch (e) {
          resetMsg.style.display = 'block';
          resetMsg.style.color = 'var(--color-danger)';
          resetMsg.textContent = e.message;
        }
      });
    </script>
  `;
}

export function renderUserDashboardPage({ lang, user, data = {} }) {
  const isRtl = lang === 'ar';
  const stats = data.stats || {};
  const farms = data.farms || [];

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-8);">
      <div class="container cluster" style="justify-content: space-between; align-items: center;">
        <div>
          <span class="badge badge--primary">${roleLabel(user.role_slug || user.account_type, isRtl)}</span>
          <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin: 6px 0 2px;">
            ${isRtl ? 'مرحباً،' : 'Welcome,'} ${escapeHtml(user.full_name)}
          </h1>
          <p style="color: var(--color-text-muted); margin: 0;">${escapeHtml(user.mobile_number || user.email || '')}</p>
          <nav style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
            <a href="/${lang}/my/farms/new">${isRtl?'اعرض مزرعة':'List farm'}</a><a href="/${lang}/my/management/new">${isRtl?'طلب إدارة':'Management request'}</a>
            <a href="/${lang}/my/partnerships/new">${isRtl?'شراكة':'Partnership'}</a><a href="/${lang}/my/professional">${isRtl?'ملفي المهني':'Professional profile'}</a>
            <a href="/${lang}/my/favorites">${isRtl?'المفضلة':'Favorites'}</a><a href="/${lang}/my/compare">${isRtl?'المقارنة':'Compare'}</a>
            <a href="/${lang}/my/alerts">${isRtl?'التنبيهات':'Alerts'}</a><a href="/${lang}/my/notifications">${isRtl?'الإشعارات':'Notifications'}</a>
            <a href="/${lang}/my/management">${isRtl?'طلبات الإدارة وعروضها':'Management proposals'}</a>
          </nav>
        </div>
        <button type="button" class="btn btn--primary" id="open-new-farm-btn">
          + ${isRtl ? 'إضافة مزرعة جديدة' : 'List New Farm'}
        </button>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-8); gap: var(--space-8);">
      <!-- Stats Overview -->
      <div class="grid grid--cols-4" style="gap: var(--space-4);">
        <div class="card" style="text-align: center; padding: var(--space-4);">
          <div style="font-size: 1.8rem; font-weight: 800; color: var(--color-primary);">${stats.farms || 0}</div>
          <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'مزارعي المعروضة' : 'My Listings'}</div>
        </div>
        <div class="card" style="text-align: center; padding: var(--space-4);">
          <div style="font-size: 1.8rem; font-weight: 800; color: var(--color-accent);">${stats.managementRequests || 0}</div>
          <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'طلبات الإدارة' : 'Mgmt Requests'}</div>
        </div>
        <div class="card" style="text-align: center; padding: var(--space-4);">
          <div style="font-size: 1.8rem; font-weight: 800; color: #0369a1;">${stats.proposals || 0}</div>
          <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'عروض الإدارة' : 'Proposals'}</div>
        </div>
        <div class="card" style="text-align: center; padding: var(--space-4);">
          <div style="font-size: 1.8rem; font-weight: 800; color: #059669;">${stats.quickRequests || 0}</div>
          <div style="font-size: 0.85rem; color: var(--color-text-muted);">${isRtl ? 'طلبات الشراء والبيع' : 'Quick Requests'}</div>
        </div>
      </div>

      <!-- User Listings Table -->
      <div class="card stack" style="gap: var(--space-4); padding: var(--space-6); background: #ffffff;">
        <h2 style="font-size: 1.3rem; font-weight: 700; margin: 0;">
          ${isRtl ? 'المزارع المسجلة باسمك' : 'Your Farm Listings'}
        </h2>

        ${farms.length === 0 ? `
          <p style="color: var(--color-text-muted); margin: 0;">
            ${isRtl ? 'لم تقم بإضافة أي مزارع بعد. اضغط على الزر بالأعلى لإضافة مزرعتك الأولى.' : 'You have not listed any farms yet. Click the button above to add your first listing.'}
          </p>
        ` : `
          <table class="table">
            <thead>
              <tr>
                <th>${isRtl ? 'المزرعة' : 'Farm'}</th>
                <th>${isRtl ? 'المساحة' : 'Area'}</th>
                <th>${isRtl ? 'السعر' : 'Price'}</th>
                <th>${isRtl ? 'الحالة' : 'Status'}</th>
                <th>${isRtl ? 'المشاهدات' : 'Views'}</th>
              </tr>
            </thead>
            <tbody>
              ${farms.map(f => `
                <tr>
                  <td>
                    <strong>${escapeHtml(isRtl ? (f.title_ar || f.title_en) : f.title_en)}</strong>
                    <div style="font-size: 0.8rem; color: var(--color-text-muted);">${escapeHtml(f.gov_name_en)}</div>
                  </td>
                  <td>${f.area_feddan} ${isRtl ? 'فدان' : 'Feddan'}</td>
                  <td>${formatEgp(f.price)} EGP</td>
                  <td>
                    <span class="badge ${f.status === 'approved' ? 'badge--success' : 'badge--warning'}">
                      ${statusLabel(f.status, isRtl)}
                    </span>
                  </td>
                  <td>${f.view_count || 0}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </div>
  `;
}

export function renderAboutPage({ lang }) {
  const isRtl = lang === 'ar';

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-10);">
      <div class="container" style="max-inline-size: 800px;">
        <h1 style="font-size: 2.4rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 10px;">
          ${isRtl ? 'عن منصة فارم إن' : 'About FARMINN'}
        </h1>
        <p style="font-size: 1.15rem; color: var(--color-text-muted); margin: 0; line-height: 1.6;">
          ${isRtl ? 'المنصة الرائدة في جمهورية مصر العربية المتخصصة حصرياً في الاستثمار العقاري الزراعي وإدارة وتشغيل المزارع وفق أعلى المعايير الهندسية والقانونية.' : "Egypt's premier marketplace dedicated exclusively to agricultural real estate, professional farm operations, and vetted agribusiness investments."}
        </p>
      </div>
    </div>

    <div class="container stack" style="padding-block: var(--space-10); max-inline-size: 800px; gap: var(--space-6); font-size: 1.05rem; line-height: 1.7; color: var(--color-text-secondary);">
      <h2 style="font-size: 1.6rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
        ${isRtl ? 'رؤيتنا ورسالتنا' : 'Our Vision & Core Standards'}
      </h2>
      <p>
        ${isRtl ? 'تأسست فارم إن لمعالجة التحديات التاريخية في القطاع الزراعي: غياب المعاينة الدقيقة، تضارب أوراق الملكية، وصعوبة إيجاد كوادر إدارة وتشغيل موثوقة للأراضي المستصلحة. نجمع كافة أطراف المنظومة في بيئة رقمية محكمة تضمن أمان الاستثمار.' : 'FARMINN was established to resolve the historical hurdles in Egyptian agricultural investment: lack of agronomic validation, murky land tenure, and operational bottlenecks. We unite land owners, institutional investors, agronomists, and suppliers in a verified ecosystem.'}
      </p>

      <div class="card grid grid--cols-2" style="gap: var(--space-4); background: #ffffff; padding: var(--space-6); margin-block: var(--space-4);">
        <div>
          <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--color-primary); margin: 0 0 6px;">
            ${isRtl ? 'توثيق قانوني وفني صارم' : 'Rigorous Legal & Technical Due Diligence'}
          </h3>
          <p style="font-size: 0.9rem; margin: 0; color: var(--color-text-muted);">
            ${isRtl ? 'كل مزرعة تخضع لمراجعة سجلات الشهر العقاري، ملوحة المياه، ومصدر الطاقة قبل النشر.' : 'Every property undergoes official title deed checks, water salinity validation, and soil suitability scans.'}
          </p>
        </div>
        <div>
          <h3 style="font-size: 1.15rem; font-weight: 700; color: var(--color-accent); margin: 0 0 6px;">
            ${isRtl ? 'إشراف هندسي متكامل' : 'Full-Spectrum Farm Management'}
          </h3>
          <p style="font-size: 0.9rem; margin: 0; color: var(--color-text-muted);">
            ${isRtl ? 'نساعد الملاك والمستثمرين على التعاقد مع استشاريين زراعيين لإدارة التربة والمحاصيل والتصدير.' : 'We connect investors with proven agronomists to manage irrigation, nutrition, and export harvests.'}
          </p>
        </div>
      </div>
    </div>
  `;
}

export function renderContactPage({ lang, settings = {} }) {
  const isRtl = lang === 'ar';
  const phone = settings.contact_phone || '+201004491026';
  const whatsapp = settings.whatsapp_number || '+201004491026';
  const cleanWhatsapp = whatsapp.replace(/[^0-9]/g, '');
  const email = settings.contact_email || 'info@farminn.com';
  const address = isRtl ? (settings.address_ar || 'طريق مصر إسكندرية الصحراوي، الجيزة، مصر') : (settings.address_en || 'Cairo-Alexandria Desert Road, Giza, Egypt');

  return `
    <div style="background: var(--color-surface-alt); border-bottom: 1px solid var(--color-border); padding-block: var(--space-8);">
      <div class="container">
        <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin: 0 0 8px;">
          ${isRtl ? 'اتصل بنا وفريق المعاينة' : 'Contact Us & Field Visits'}
        </h1>
        <p style="color: var(--color-text-muted); margin: 0; font-size: 1.05rem;">
          ${isRtl ? 'فريقنا متاح للرد على استفساراتكم وترتيب مواعيد المعاينات الميدانية' : 'Our agricultural advisors are available for inquiries and field inspections'}
        </p>
      </div>
    </div>

    <div class="container grid" style="grid-template-columns: 1fr 1fr; gap: var(--space-8); padding-block: var(--space-10);">
      <!-- Contact Details -->
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-5); background: #ffffff;">
        <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
          ${isRtl ? 'المقر الرئيسي وقنوات التواصل' : 'Headquarters & Channels'}
        </h2>

        <div class="stack" style="gap: var(--space-3); font-size: 1rem; color: var(--color-text-secondary);">
          <div>
            <strong>${isRtl ? 'المقر الميداني:' : 'Field Office:'}</strong><br>
            ${escapeHtml(address)}
          </div>
          <div>
            <strong>${isRtl ? 'البريد الإلكتروني:' : 'Email Address:'}</strong><br>
            ${escapeHtml(email)}
          </div>
          <div>
            <strong>${isRtl ? 'الهاتف المباشر:' : 'Direct Phone:'}</strong><br>
            <span dir="ltr" class="phone-number" style="direction: ltr !important; unicode-bidi: isolate !important; display: inline-block;">&lrm;${escapeHtml(phone)}</span>
          </div>
        </div>

        <a href="https://wa.me/${cleanWhatsapp}" target="_blank" class="whatsapp-btn btn" style="height: 48px; border-radius: 8px;">
          ${isRtl ? 'مراسلتنا فوراً عبر واتساب' : 'Chat via WhatsApp'}
        </a>
      </div>

      <!-- Message Form -->
      <div class="card stack" style="padding: var(--space-8); gap: var(--space-4); background: #ffffff;">
        <h2 style="font-size: 1.4rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
          ${isRtl ? 'أرسل لنا استفسارك' : 'Send an Inquiry'}
        </h2>

        <form id="contact-form" class="stack" style="gap: var(--space-3);">
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'الاسم بالكامل' : 'Full Name'}</label>
            <input type="text" name="name" required class="form-control">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'البريد الإلكتروني' : 'Email'}</label>
            <input type="email" name="email" required class="form-control">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'رقم الهاتف' : 'Phone'}</label>
            <input type="tel" name="phone" required class="form-control">
          </div>
          <div class="form-group" style="margin: 0;">
            <label class="form-label">${isRtl ? 'الرسالة' : 'Message'}</label>
            <textarea name="message" rows="3" required class="form-control"></textarea>
          </div>
          <button type="submit" class="btn btn--primary" style="height: 44px; margin-top: 6px;">
            ${isRtl ? 'إرسال الرسالة' : 'Send Message'}
          </button>
          <div id="contact-status" role="status"></div>
        </form>
        <script>document.getElementById('contact-form')?.addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));const res=await window.farminnFetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});document.getElementById('contact-status').textContent=res.ok?'${isRtl?'تم إرسال رسالتك':'Message sent'}':(await res.json().catch(()=>({}))).error||'Error'})</script>
      </div>
    </div>
  `;
}

export function renderTermsPage({ lang }) {
  const isRtl = lang === 'ar';

  return `
    <div class="container stack" style="padding-block: var(--space-10); max-inline-size: 800px; gap: var(--space-6);">
      <h1 style="font-size: 2.2rem; font-weight: 800; color: var(--color-secondary); margin: 0;">
        ${isRtl ? 'الشروط والأحكام وسياسة الخصوصية' : 'Terms of Use & Privacy Policy'}
      </h1>
      <p style="color: var(--color-text-muted); margin: 0;">
        ${isRtl ? 'تاريخ التحديث: نوفمبر 2026' : 'Last updated: November 2026'}
      </p>

      <div class="card stack" style="padding: var(--space-6); gap: var(--space-4); background: #ffffff; line-height: 1.7; color: var(--color-text-secondary);">
        <h2 style="font-size: 1.25rem; font-weight: 700; color: var(--color-secondary); margin: 0;">
          ${isRtl ? '1. شروط استخدام منصة فارم إن' : '1. Terms of Service'}
        </h2>
        <p>
          ${isRtl ? 'تعتبر منصة فارم إن وسيطاً تقنياً موثقاً يربط بين المشترين والبائعين ومديري المزارع. تخضع جميع العروض المنشورة للمراجعة الإدارية ولا تعتبر المنصة طرفاً في العقود المباشرة ما لم يتم التعاقد عبر خدمة إدارة الصفقات المعتمدة.' : 'FARMINN provides a verified platform connecting buyers, sellers, farm managers, and vendors. All public listings undergo review, and direct transactions are governed by legal agreements executed between the respective parties.'}
        </p>

        <h2 style="font-size: 1.25rem; font-weight: 700; color: var(--color-secondary); margin: 0;">
          ${isRtl ? '2. الخصوصية وحماية البيانات' : '2. Privacy & Data Protection'}
        </h2>
        <p>
          ${isRtl ? 'نلتزم بحماية البيانات الشخصية ومستندات الملكية المشهرة. لا يتم مشاركة المستندات الرسمية أو عقود الملكية إلا مع المستثمرين الجادين بعد موافقة إدارة المنصة والمالك.' : 'We protect all personal data and property deeds. Official land title deeds are shared strictly with verified qualified buyers following administrative clearance.'}
        </p>
      </div>
    </div>
  `;
}


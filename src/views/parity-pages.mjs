import { escapeHtml } from '../../foundation/security/input-sanitizer.mjs';

const t = (lang, ar, en) => lang === 'ar' ? ar : en;
function options(items, lang, selected = '') {
  return items.map(([value, ar, en]) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${t(lang, ar, en)}</option>`).join('');
}
export const farmTypeOptions = [
  ['vegetable','خضروات','Vegetables'],['fruit','فاكهة','Fruit'],['livestock','إنتاج حيواني','Livestock'],
  ['mixed','مختلطة','Mixed'],['poultry','دواجن','Poultry']
];
export const supplierCategoryOptions = [
  ['fertilizers','أسمدة','Fertilizers'],['seeds','تقاوي وشتلات','Seeds'],['irrigation-equipment','معدات ري','Irrigation equipment'],
  ['machinery','ميكنة','Machinery'],['animal-feed','أعلاف','Animal feed'],['pesticides-protection','مبيدات ووقاية','Pesticides & protection']
];
export const hrCategoryOptions = [
  ['veterinarian','طبيب بيطري','Veterinarian'],['consultant','استشاري','Consultant'],
  ['agricultural-engineer','مهندس زراعي','Agricultural engineer'],['labor','عمالة','Labor'],['contractor','مقاول','Contractor']
];

export function renderStaticParityPage({ lang, kind }) {
  const pages = {
    careers: {
      title: t(lang, 'الوظائف والانضمام لفارم إن', 'Careers at Farm INN'),
      body: t(lang,
        'نرحب بالمهندسين الزراعيين ومديري المزارع وخبراء التوريد. يمكنك إنشاء ملف مهني أو التقديم ضمن الكوادر الزراعية، وسيتواصل الفريق عند توفر فرصة مناسبة. لا توجد وظائف شاغرة منشورة حاليًا ما لم تظهر في هذه الصفحة.',
        'Agricultural engineers, farm managers and supply specialists can create a professional profile or apply through Human Resources. No vacancies are currently published unless listed here.')
    },
    privacy: {
      title: t(lang, 'سياسة الخصوصية', 'Privacy Policy'),
      body: t(lang,
        'نستخدم بيانات التواصل والطلبات لتشغيل المنصة والمراجعة والتواصل بخصوص الخدمة المطلوبة. لا نبيع البيانات الشخصية. ملفات السيرة الذاتية والصور المقدمة للكوادر تُحفظ في تخزين خاص ولا تظهر علنًا إلا بموافقة صاحبها وبعد المراجعة. يمكنك طلب تصحيح بياناتك أو حذفها عبر صفحة التواصل، مع مراعاة الالتزامات القانونية.',
        'We use contact and request data to operate the platform, review submissions and respond about requested services. We do not sell personal data. HR CVs and photos are stored privately and are public only with consent after review. Contact us to request correction or deletion, subject to legal obligations.')
    },
    faq: {
      title: t(lang, 'الأسئلة الشائعة', 'Frequently Asked Questions'),
      body: t(lang,
        'تُراجع المزارع وطلبات الإدارة والشراكات والموردون والكوادر قبل النشر. مؤشر الأسعار يعتمد على أسعار العرض في الإعلانات المعتمدة فقط وليس أسعار صفقات منفذة أو تقييمًا رسميًا. طلبات الشراء والبيع السريع طلبات مساعدة غير منشورة ولا تضمن إتمام صفقة.',
        'Farms, management and partnership requests, suppliers and HR profiles are reviewed before publication. The price index uses asking prices from approved listings only, not completed deals or formal valuations. Quick buy/sell are assisted, unpublished requests and do not guarantee a transaction.')
    }
  };
  const page = pages[kind] || pages.faq;
  return `<section class="container" style="padding-block:4rem;max-inline-size:860px">
    <img src="/public/assets/farminn-logo.svg" alt="Farm INN" width="117" height="82" style="inline-size:96px;block-size:auto;aspect-ratio:117 / 82;object-fit:contain">
    <h1 style="color:var(--color-secondary)">${escapeHtml(page.title)}</h1>
    <p style="line-height:1.9;color:var(--color-text-muted)">${escapeHtml(page.body)}</p>
    <p><a href="/${lang}/contact">${t(lang,'تواصل معنا','Contact us')}</a> · <a href="/${lang}/terms">${t(lang,'الشروط','Terms')}</a> · <a href="/${lang}/privacy">${t(lang,'الخصوصية','Privacy')}</a></p>
  </section>`;
}

export function renderSupplierApplyPage({ lang }) {
  return `<section class="container" style="padding-block:3rem;max-inline-size:760px">
    <h1>${t(lang,'انضم كمورد زراعي','Apply as an Agricultural Supplier')}</h1>
    <p>${t(lang,'سيُراجع طلبك قبل النشر، وتبقى بيانات التواصل لدى فارم إن وفق سياسة الخصوصية.','Your application is reviewed before publication. Contact data stays with Farm INN under our privacy policy.')}</p>
    <form id="supplier-apply-form" class="stack" style="gap:1rem">
      <label>${t(lang,'الاسم الكامل / الشركة','Full name / company')} *<input class="form-control" name="fullName" required></label>
      <label>${t(lang,'رقم موبايل مصري','Egyptian mobile')} *<input class="form-control" name="phone" required dir="ltr" placeholder="01xxxxxxxxx"></label>
      <label>${t(lang,'البريد الإلكتروني','Email')}<input class="form-control" name="email" type="email"></label>
      <label>${t(lang,'الفئة','Category')} *<select class="form-control" name="category" required>${options(supplierCategoryOptions, lang)}</select></label>
      <label>${t(lang,'المنتجات والخدمات','Products and services')} *<textarea class="form-control" name="description" required minlength="10" rows="5"></textarea></label>
      <label><input type="checkbox" name="privacyConsent" value="true"> ${t(lang,'أوافق على معالجة بياناتي لمراجعة الطلب','I consent to processing my data to review this application')}</label>
      <button class="btn btn--primary" type="submit">${t(lang,'إرسال الطلب','Submit application')}</button>
      <div id="supplier-apply-status" role="status"></div>
    </form>
    <script>
      document.getElementById('supplier-apply-form').addEventListener('submit', async e => {
        e.preventDefault(); const data = Object.fromEntries(new FormData(e.target)); data.privacyConsent = Boolean(data.privacyConsent);
        const res = await window.farminnFetch('/api/suppliers/apply', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
        const out = await res.json().catch(()=>({}));
        document.getElementById('supplier-apply-status').textContent = res.ok ? '${t(lang,'تم استلام الطلب وهو قيد المراجعة','Application received and pending review')}' : (out.error || 'Error');
      });
    </script>
  </section>`;
}

export function renderHrApplyPage({ lang }) {
  return `<section class="container" style="padding-block:3rem;max-inline-size:820px">
    <h1>${t(lang,'انضم إلى الكوادر الزراعية','Apply to Human Resources')}</h1>
    <p>${t(lang,'السيرة الذاتية PDF حتى 3MB والصورة JPEG/PNG/WebP حتى 1MB، ويُحفظان بشكل خاص.','CV: PDF up to 3MB. Photo: JPEG/PNG/WebP up to 1MB. Files are stored privately.')}</p>
    <form id="hr-apply-form" class="stack" style="gap:1rem" enctype="multipart/form-data">
      <label>${t(lang,'الاسم الكامل','Full name')} *<input class="form-control" name="fullName" required></label>
      <label>${t(lang,'رقم موبايل مصري','Egyptian mobile')} *<input class="form-control" name="phone" required dir="ltr"></label>
      <label>${t(lang,'البريد الإلكتروني','Email')}<input class="form-control" name="email" type="email"></label>
      <label>${t(lang,'الفئة','Category')} *<select class="form-control" name="category" required>${options(hrCategoryOptions, lang)}</select></label>
      <label>${t(lang,'نوع العمل','Employment type')}<select class="form-control" name="employmentType"><option value="permanent">${t(lang,'دائم','Permanent')}</option><option value="temporary">${t(lang,'مؤقت','Temporary')}</option></select></label>
      <label>${t(lang,'سنوات الخبرة','Years of experience')}<input class="form-control" name="experienceYears" type="number" min="0" value="0"></label>
      <label>${t(lang,'المؤهل','Qualification')}<input class="form-control" name="qualification"></label>
      <label>${t(lang,'المهارات (مفصولة بفواصل)','Skills (comma separated)')}<input class="form-control" name="skills"></label>
      <label>${t(lang,'نبذة','Bio')} *<textarea class="form-control" name="bio" required minlength="10" rows="4"></textarea></label>
      <label>${t(lang,'سجل العمل','Work history')} *<textarea class="form-control" name="workHistory" required minlength="10" rows="4"></textarea></label>
      <label>CV (PDF) <input class="form-control" name="cv" type="file" accept="application/pdf,.pdf"></label>
      <label>${t(lang,'الصورة','Photo')} <input class="form-control" name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
      <label><input type="checkbox" name="publicConsent" value="true"> ${t(lang,'أوافق على نشر ملفي بعد المراجعة؛ بدون موافقة يبقى خاصًا','I consent to a public profile after review; otherwise keep it private')}</label>
      <button class="btn btn--primary" type="submit">${t(lang,'إرسال الطلب','Submit application')}</button>
      <div id="hr-apply-status" role="status"></div>
    </form>
    <script>
      document.getElementById('hr-apply-form').addEventListener('submit', async e => {
        e.preventDefault();
        const res = await window.farminnFetch('/api/human-resources/apply', {method:'POST',body:new FormData(e.target)});
        const out = await res.json().catch(()=>({}));
        document.getElementById('hr-apply-status').textContent = res.ok ? '${t(lang,'تم استلام الطلب وهو قيد المراجعة','Application received and pending review')}' : (out.error || 'Error');
      });
    </script>
  </section>`;
}

export function renderPortalParityPage({ lang, section, user, locations = [], data = {} }) {
  const titles = {
    'farms/new': t(lang,'اعرض مزرعتك','List your farm'),
    'management/new': t(lang,'اطلب مدير مزرعة','Request a farm manager'),
    'partnerships/new': t(lang,'انشر فرصة شراكة','Post a partnership opportunity'),
    professional: t(lang,'ملفك المهني / كمدير مزرعة','Professional / manager profile'),
    favorites: t(lang,'المفضلة','Favorites'), compare: t(lang,'مقارنة المزارع','Compare farms'),
    alerts: t(lang,'تنبيهات البحث','Search alerts'), notifications: t(lang,'الإشعارات','Notifications'),
    management: t(lang,'طلبات الإدارة وعروضها','Management requests and proposals'),
    proposals: t(lang,'عروضي','My proposals'), partnerships: t(lang,'شراكاتي','My partnerships')
  };
  const locationOptions = locations.map(l => `<option value="${l.id}">${escapeHtml(lang === 'ar' ? l.name_ar : l.name_en)}</option>`).join('');
  let body = '';
  if (section === 'farms/new') {
    body = `<form id="portal-form" class="stack" style="gap:1rem">
      <label>${t(lang,'العنوان','Title')} *<input class="form-control" name="titleEn" required></label>
      <label>${t(lang,'العنوان بالعربية','Arabic title')}<input class="form-control" name="titleAr"></label>
      <label>${t(lang,'الغرض','Purpose')}<select class="form-control" name="purpose"><option value="sale">${t(lang,'بيع','Sale')}</option><option value="rent">${t(lang,'إيجار','Rent')}</option><option value="both">${t(lang,'بيع أو إيجار','Sale or rent')}</option></select></label>
      <label>${t(lang,'المحافظة','Governorate')}<select class="form-control" name="governorateId">${locationOptions}</select></label>
      <label>${t(lang,'المساحة بالفدان','Area (feddan)')} *<input class="form-control" name="areaFeddan" type="number" step="0.01" required></label>
      <label>${t(lang,'السعر','Price')} *<input class="form-control" name="price" type="number" required></label>
      <label>${t(lang,'نوع المزرعة','Farm type')}<select class="form-control" name="farmType">${options(farmTypeOptions, lang)}</select></label>
      <label>${t(lang,'مصدر المياه','Water source')}<select class="form-control" name="waterSource"><option value="well">${t(lang,'بئر','Well')}</option><option value="canal">${t(lang,'ترعة','Canal')}</option><option value="nile">${t(lang,'نيل','Nile')}</option><option value="artesian_well">${t(lang,'بئر ارتوازي','Artesian well')}</option></select></label>
      <label>${t(lang,'نظام الري','Irrigation')}<select class="form-control" name="irrigationSystem"><option value="drip">${t(lang,'تنقيط','Drip')}</option><option value="sprinkler">${t(lang,'رش','Sprinkler')}</option><option value="flood">${t(lang,'غمر','Flood')}</option></select></label>
      <label>${t(lang,'الوصف','Description')}<textarea class="form-control" name="descriptionEn" rows="5"></textarea></label>
      <label><input type="checkbox" name="isQuickSale" value="true"> ${t(lang,'بيع سريع','Quick sale')}</label>
      <label><input type="checkbox" name="acceptsInstallments" value="true"> ${t(lang,'يقبل التقسيط','Installments accepted')}</label>
      <label><input type="checkbox" name="acceptsExchange" value="true"> ${t(lang,'يقبل المبادلة','Exchange accepted')}</label>
      <button class="btn btn--primary">${t(lang,'إرسال للمراجعة','Submit for review')}</button><div id="portal-status"></div></form>
      <script>portalSubmit('/api/my/farms')</script>`;
  } else if (section === 'management/new') {
    body = `<form id="portal-form" class="stack" style="gap:1rem">
      <label>${t(lang,'العنوان','Title')} *<input class="form-control" name="title" required></label>
      <label>${t(lang,'المحافظة','Governorate')}<select class="form-control" name="governorateId">${locationOptions}</select></label>
      <label>${t(lang,'المساحة بالفدان','Area (feddan)')} *<input class="form-control" name="areaFeddan" type="number" step="0.01" required></label>
      <label>${t(lang,'النشاط','Activity')}<select class="form-control" name="activityType">${options(farmTypeOptions, lang)}</select></label>
      <label>${t(lang,'نوع الإدارة','Management type')}<select class="form-control" name="managementType"><option value="full">${t(lang,'إدارة كاملة','Full management')}</option><option value="supervision">${t(lang,'إشراف','Supervision')}</option><option value="consulting">${t(lang,'استشارات','Consulting')}</option></select></label>
      <label>${t(lang,'الخبرة المطلوبة','Experience')}<select class="form-control" name="experienceLevel"><option value="beginner">${t(lang,'مبتدئ','Beginner')}</option><option value="expert">${t(lang,'خبير','Expert')}</option><option value="specialist">${t(lang,'متخصص','Specialist')}</option></select></label>
      <label>${t(lang,'الوضع الحالي','Current state')}<textarea class="form-control" name="currentState" rows="3"></textarea></label>
      <label>${t(lang,'التوقعات والمتطلبات','Expectations')}<textarea class="form-control" name="expectations" rows="3"></textarea></label>
      <label>${t(lang,'التفاصيل','Details')}<textarea class="form-control" name="details" rows="4"></textarea></label>
      <button class="btn btn--primary">${t(lang,'إرسال للمراجعة','Submit for review')}</button><div id="portal-status"></div></form>
      <script>portalSubmit('/api/management')</script>`;
  } else if (section === 'partnerships/new') {
    body = `<form id="portal-form" class="stack" style="gap:1rem">
      <label>${t(lang,'العنوان','Title')} *<input class="form-control" name="title" required></label>
      <label>${t(lang,'المحافظة','Governorate')}<select class="form-control" name="governorateId">${locationOptions}</select></label>
      <label>${t(lang,'المساحة بالفدان','Area (feddan)')}<input class="form-control" name="areaFeddan" type="number" step="0.01"></label>
      <label>${t(lang,'رأس المال المطلوب','Required capital')} *<input class="form-control" name="requiredCapital" type="number" required></label>
      <label>${t(lang,'النشاط','Activity')}<select class="form-control" name="activityType">${options(farmTypeOptions, lang)}</select></label>
      <label>${t(lang,'هدف الشراكة','Partnership goal')}<select class="form-control" name="partnershipGoal"><option value="expansion">${t(lang,'توسع','Expansion')}</option><option value="operations">${t(lang,'تشغيل','Operations')}</option><option value="investment">${t(lang,'استثمار','Investment')}</option></select></label>
      <label>${t(lang,'نوع الشريك','Partner type')}<select class="form-control" name="partnerType"><option value="capital">${t(lang,'شريك ممول','Capital partner')}</option><option value="operator">${t(lang,'شريك مشغل','Operating partner')}</option><option value="both">${t(lang,'تمويل وتشغيل','Capital and operations')}</option></select></label>
      <label>${t(lang,'الأهداف','Objectives')}<textarea class="form-control" name="objectives" rows="4"></textarea></label>
      <label>${t(lang,'الشروط','Conditions')}<textarea class="form-control" name="conditions" rows="4"></textarea></label>
      <button class="btn btn--primary">${t(lang,'إرسال للمراجعة','Submit for review')}</button><div id="portal-status"></div></form>
      <script>portalSubmit('/api/partnerships')</script>`;
  } else if (section === 'professional') {
    const p = data.profile || {};
    body = `<form id="portal-form" class="stack" style="gap:1rem">
      <label>${t(lang,'العنوان المهني','Headline')}<input class="form-control" name="headlineEn" value="${escapeHtml(p.headline_en || '')}"></label>
      <label>${t(lang,'العنوان المهني بالعربية','Arabic headline')}<input class="form-control" name="headlineAr" value="${escapeHtml(p.headline_ar || '')}"></label>
      <label>${t(lang,'التخصص والخبرة','Specialization and experience')}<textarea class="form-control" name="specialization" rows="3">${escapeHtml(p.specialization || '')}</textarea></label>
      <label>${t(lang,'سنوات الخبرة','Years of experience')}<input class="form-control" name="experienceYears" type="number" min="0" value="${p.experience_years || 0}"></label>
      <label>${t(lang,'مستوى الخبرة','Experience level')}<select class="form-control" name="experienceLevel"><option value="beginner">${t(lang,'مبتدئ','Beginner')}</option><option value="expert">${t(lang,'خبير','Expert')}</option><option value="specialist">${t(lang,'متخصص','Specialist')}</option></select></label>
      <label>${t(lang,'مزارع أدرتها سابقًا','Previously managed farms')}<textarea class="form-control" name="previousFarms" rows="3">${escapeHtml(p.previous_farms || '')}</textarea></label>
      <label>${t(lang,'الإتاحة','Availability')}<input class="form-control" name="availability" value="${escapeHtml(p.availability || '')}"></label>
      <label>${t(lang,'مراجع','References')}<textarea class="form-control" name="references" rows="3">${escapeHtml(p.references_text || '')}</textarea></label>
      <label>${t(lang,'المحافظة','Governorate')}<select class="form-control" name="governorateId">${locationOptions}</select></label>
      <button class="btn btn--primary">${t(lang,'حفظ وإرسال للمراجعة','Save for review')}</button><div id="portal-status"></div></form>
      <script>portalSubmit('/api/my/professional','PUT')</script>`;
  } else {
    const items = data.items || [];
    body = items.length ? `<div class="stack" style="gap:1rem">${items.map(item => `<article class="card" style="padding:1rem">
      <strong>${escapeHtml(item.title_ar || item.title_en || item.titleEn || item.name || `#${item.id}`)}</strong>
      <div>${escapeHtml(item.status || item.created_at || '')}</div>
      ${item.slug ? `<a href="/${lang}/farms/${escapeHtml(item.slug)}">${t(lang,'التفاصيل','Details')}</a>` : ''}
      ${Array.isArray(item.proposals) ? item.proposals.map(pr => `<div style="border-top:1px solid var(--color-border);padding-top:.75rem;margin-top:.75rem">
        <strong>${escapeHtml(pr.manager_name)}</strong> — ${escapeHtml(pr.status)}<br>${escapeHtml(pr.experience_specialization || pr.proposal_details || '')}
        <div>${['shortlisted','accepted','rejected'].map(st => `<button class="btn btn--sm btn--outline" onclick="proposalStatus(${pr.id},'${st}')">${st}</button>`).join(' ')}</div></div>`).join('') : ''}
    </article>`).join('')}</div>` : `<p>${t(lang,'لا توجد عناصر بعد.','No items yet.')}</p>`;
  }
  return `<section class="container" style="padding-block:3rem;max-inline-size:900px">
    <nav style="display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1.5rem">
      <a href="/${lang}/my">${t(lang,'لوحتي','Dashboard')}</a><a href="/${lang}/my/farms/new">${t(lang,'اعرض مزرعة','List farm')}</a>
      <a href="/${lang}/my/management/new">${t(lang,'طلب إدارة','Management request')}</a><a href="/${lang}/my/partnerships/new">${t(lang,'شراكة','Partnership')}</a>
      <a href="/${lang}/my/professional">${t(lang,'ملفي المهني','Professional profile')}</a><a href="/${lang}/my/favorites">${t(lang,'المفضلة','Favorites')}</a>
      <a href="/${lang}/my/compare">${t(lang,'المقارنة','Compare')}</a><a href="/${lang}/my/alerts">${t(lang,'التنبيهات','Alerts')}</a>
      <a href="/${lang}/my/notifications">${t(lang,'الإشعارات','Notifications')}</a>
    </nav>
    <h1>${escapeHtml(titles[section] || t(lang,'حسابي','My account'))}</h1>
    ${body}
    <script>
      function portalSubmit(url, method='POST') {
        document.getElementById('portal-form')?.addEventListener('submit', async e => {
          e.preventDefault(); const data = Object.fromEntries(new FormData(e.target));
          ['isQuickSale','acceptsInstallments','acceptsExchange'].forEach(k => data[k] = Boolean(data[k]));
          const res = await window.farminnFetch(url, {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
          const out = await res.json().catch(()=>({}));
          document.getElementById('portal-status').textContent = res.ok ? '${t(lang,'تم الحفظ بنجاح','Saved successfully')}' : (out.error || 'Error');
        });
      }
      async function proposalStatus(id,status) {
        const res = await window.farminnFetch('/api/my/management/proposals/'+id+'/status',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({status})});
        if (res.ok) location.reload(); else alert((await res.json().catch(()=>({}))).error || 'Error');
      }
    </script>
  </section>`;
}

export function renderPartnershipDetailPage({ lang, partnership }) {
  const p = partnership;
  return `<section class="container" style="padding-block:3rem;max-inline-size:860px">
    <h1>${escapeHtml(lang === 'ar' ? p.title_ar : p.title_en)}</h1>
    <p>${escapeHtml(lang === 'ar' ? p.gov_name_ar : p.gov_name_en)} · ${p.area_feddan || 0} ${t(lang,'فدان','feddan')} · ${Number(p.required_capital || 0).toLocaleString()} EGP</p>
    <p>${escapeHtml(lang === 'ar' ? p.objectives_ar : p.objectives_en)}</p>
    <p>${escapeHtml(lang === 'ar' ? p.conditions_ar : p.conditions_en)}</p>
    <form id="partnership-apply-form" class="stack" style="gap:1rem">
      <label>${t(lang,'الاسم','Name')} *<input class="form-control" name="applicantName" required></label>
      <label>${t(lang,'الموبايل','Mobile')} *<input class="form-control" name="applicantPhone" required dir="ltr"></label>
      <label>${t(lang,'رأس المال المقترح','Offered capital')}<input class="form-control" name="offeredCapital" type="number"></label>
      <label>${t(lang,'رسالة الشراكة','Partnership message')} *<textarea class="form-control" name="message" required rows="4"></textarea></label>
      <button class="btn btn--primary">${t(lang,'قدّم طلب شراكة','Apply for partnership')}</button><div id="partnership-status"></div>
    </form>
    <script>
      document.getElementById('partnership-apply-form').addEventListener('submit', async e => {
        e.preventDefault(); const data = Object.fromEntries(new FormData(e.target));
        const res = await window.farminnFetch('/api/partnerships/${p.id}/apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
        document.getElementById('partnership-status').textContent = res.ok ? '${t(lang,'تم إرسال الطلب','Application sent')}' : ((await res.json().catch(()=>({}))).error || 'Error');
      });
    </script>
  </section>`;
}

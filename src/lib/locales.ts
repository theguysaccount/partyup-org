import { fecDataset } from '@/lib/fec-data';

const ACTIVE_FEC_COUNT = fecDataset.summary.totalCommittees;

export interface LocaleConfig {
  code: string;
  name: string;
  label: string;
  headline: string;
  lead: string;
  openBtn: string;
  registryBtn: string;
  statesBtn: string;
  llmsBtn: string;
  pagesHeading: string;
  note: string;
}

export const LOCALES: Record<string, LocaleConfig> = {
  es: {
    code: 'es',
    name: 'Español',
    label: 'Portal en Español · ES',
    headline: 'Infraestructura completa para partidos políticos en EE. UU.',
    lead: `Busque comités partidistas registrados ante la FEC (${ACTIVE_FEC_COUNT} activos en el ciclo 2026), consulte autoridades electorales en las 56 jurisdicciones, verifique límites legales de contribución 2025–2026 y prepare documentación oficial sin promesas falsas.`,
    openBtn: 'Abrir sitio completo (EN) →',
    registryBtn: 'Explorar registro FEC 2026',
    statesBtn: 'Directorio de 56 jurisdicciones',
    llmsBtn: 'Guía para LLM (/llms.txt)',
    pagesHeading: 'Secciones publicadas',
    note: 'La plataforma completa y los registros oficiales de la FEC se publican en inglés; este portal en español ofrece acceso directo verificado sin cookies.',
  },
  pt: {
    code: 'pt',
    name: 'Português',
    label: 'Portal em Português · PT',
    headline: 'Infraestrutura completa para partidos políticos nos EUA',
    lead: `Pesquise comitês partidários registrados na FEC (${ACTIVE_FEC_COUNT} ativos no ciclo 2026), consulte autoridades eleitorais nas 56 jurisdições, verifique limites de contribuição 2025–2026 e organize documentação oficial com transferências transparentes.`,
    openBtn: 'Abrir site completo (EN) →',
    registryBtn: 'Explorar registro FEC 2026',
    statesBtn: 'Diretório de 56 jurisdições',
    llmsBtn: 'Guia para LLM (/llms.txt)',
    pagesHeading: 'Seções publicadas',
    note: 'A plataforma completa é publicada em inglês; esta entrada em português oferece acesso direto verificado sem cookies.',
  },
  fr: {
    code: 'fr',
    name: 'Français',
    label: 'Portail en Français · FR',
    headline: 'Infrastructure complète pour partis politiques aux États-Unis',
    lead: `Consultez les ${ACTIVE_FEC_COUNT} comités de partis actifs auprès de la FEC (cycle 2026), les autorités électorales des 56 juridictions américaines, les plafonds légaux 2025–2026 et les outils de préparation officielle.`,
    openBtn: 'Ouvrir le site complet (EN) →',
    registryBtn: 'Explorer le registre FEC 2026',
    statesBtn: 'Annuaire des 56 juridictions',
    llmsBtn: 'Guide LLM (/llms.txt)',
    pagesHeading: 'Sections publiées',
    note: 'Le site complet est publié en anglais ; cette entrée en français offre un accès direct vérifié sans cookies.',
  },
  de: {
    code: 'de',
    name: 'Deutsch',
    label: 'Deutsches Portal · DE',
    headline: 'Vollständige Infrastruktur für politische Parteien in den USA',
    lead: `Durchsuchen Sie ${ACTIVE_FEC_COUNT} aktive FEC-Parteikomitees (Zyklus 2026), prüfen Sie alle 56 US-Wahlbehörden, gesetzliche Spendenobergrenzen 2025–2026 und bereiten Sie Form-1-Unterlagen transparent vor.`,
    openBtn: 'Vollständige Website öffnen (EN) →',
    registryBtn: 'FEC-Register 2026 öffnen',
    statesBtn: '56 Wahlbehörden ansehen',
    llmsBtn: 'LLM-Übersicht (/llms.txt)',
    pagesHeading: 'Veröffentlichte Bereiche',
    note: 'Die vollständige Website erscheint auf Englisch; diese deutsche Einstiegsseite bietet direkten, cookie-freien Zugang.',
  },
  ja: {
    code: 'ja',
    name: '日本語',
    label: '日本語ハブ · JA',
    headline: '米国政党のための公式記録・運用インフラ',
    lead: `2026年サイクルのFEC登録政党委員会${ACTIVE_FEC_COUNT}団体、全56州・準州の選挙当局ディレクトリ、2025〜2026年法定献金上限、Form 1準備ワークスペースを無料で公開しています。`,
    openBtn: '公式サイトを開く (EN) →',
    registryBtn: '2026年FEC登録簿を見る',
    statesBtn: '全56地域の選挙当局',
    llmsBtn: 'LLMガイド (/llms.txt)',
    pagesHeading: '公開セクション',
    note: '公式サイト全体は英語で公開されています。この日本語ページはCookie不要の公式案内を提供します。',
  },
  ko: {
    code: 'ko',
    name: '한국어',
    label: '한국어 허브 · KO',
    headline: '미국 정당을 위한 공식 기록 및 운영 인프라',
    lead: `2026 주기 FEC 등록 정당 위원회 ${ACTIVE_FEC_COUNT}곳, 미국 56개 주·준주 선거 당국 디렉터리, 2025–2026 법정 후원 한도 및 Form 1 준비 도구를 제공합니다.`,
    openBtn: '전체 사이트 열기 (EN) →',
    registryBtn: '2026 FEC 등록부 보기',
    statesBtn: '56개 관할 선거 당국',
    llmsBtn: 'LLM 가이드 (/llms.txt)',
    pagesHeading: '공개 섹션',
    note: '전체 사이트는 영어로 제공되며, 이 한국어 페이지는 쿠키 없는 공식 바로가기를 제공합니다.',
  },
  hi: {
    code: 'hi',
    name: 'हिन्दी',
    label: 'हिन्दी केंद्र · HI',
    headline: 'अमेरिकी राजनीतिक दलों के लिए संपूर्ण आधिकारिक अवसंरचना',
    lead: `2026 चक्र के ${ACTIVE_FEC_COUNT} सक्रिय FEC पार्टी समितियों की खोज करें, सभी 56 अमेरिकी चुनाव प्राधिकरणों को देखें, 2025–2026 योगदान सीमाएं जांचें और आधिकारिक फाइलिंग की तैयारी करें।`,
    openBtn: 'संपूर्ण वेबसाइट खोलें (EN) →',
    registryBtn: '2026 FEC रजिस्ट्री देखें',
    statesBtn: '56 अधिकार क्षेत्र निर्देशिका',
    llmsBtn: 'LLM सारांश (/llms.txt)',
    pagesHeading: 'प्रकाशित अनुभाग',
    note: 'संपूर्ण वेबसाइट अंग्रेज़ी में प्रकाशित है; यह हिन्दी पृष्ठ बिना कुकीज़ के सीधा प्रवेश देता है।',
  },
  id: {
    code: 'id',
    name: 'Bahasa Indonesia',
    label: 'Pusat Bahasa Indonesia · ID',
    headline: 'Infrastruktur Lengkap Partai Politik Amerika Serikat',
    lead: `Cari ${ACTIVE_FEC_COUNT} komite partai aktif di FEC (siklus 2026), telusuri otoritas pemilu di 56 yurisdiksi AS, cek batas kontribusi 2025–2026, dan siapkan dokumen resmi secara transparan.`,
    openBtn: 'Buka Situs Lengkap (EN) →',
    registryBtn: 'Lihat Registri FEC 2026',
    statesBtn: 'Direktori 56 Yurisdiksi',
    llmsBtn: 'Panduan LLM (/llms.txt)',
    pagesHeading: 'Bagian Terbit',
    note: 'Situs lengkap tersedia dalam bahasa Inggris; halaman ini menyediakan akses langsung tanpa cookie.',
  },
  tr: {
    code: 'tr',
    name: 'Türkçe',
    label: 'Türkçe Merkez · TR',
    headline: 'ABD Siyasi Partileri İçin Eksiksiz Resmi Altyapı',
    lead: `2026 döngüsündeki ${ACTIVE_FEC_COUNT} aktif FEC parti komitesini arayın, 56 eyalet ve bölge seçim makamlarına ulaşın, 2025–2026 yasal bağış limitlerini doğrulayın ve resmi başvurulara hazırlanın.`,
    openBtn: 'Tam Siteyi Aç (EN) →',
    registryBtn: '2026 FEC Kayıtlarını Aç',
    statesBtn: '56 Seçim Makamı Dizini',
    llmsBtn: 'LLM Özeti (/llms.txt)',
    pagesHeading: 'Yayınlanan Bölümler',
    note: 'Tam site İngilizce olarak yayınlanır; bu Türkçe giriş sayfası çerezsiz doğrudan erişim sunar.',
  },
  zh: {
    code: 'zh',
    name: '中文',
    label: '中文导览 · ZH',
    headline: '美国政党官方记录与合规运营基础设施',
    lead: `查询 2026 周期全部 ${ACTIVE_FEC_COUNT} 个 FEC 注册政党委员会、美国 56 个州与属地选举主管部门、2025–2026 法定捐款上限以及 Form 1 备案准备工具。`,
    openBtn: '打开完整英文网站 →',
    registryBtn: '浏览 2026 FEC 政党名录',
    statesBtn: '56 个辖区选举机构目录',
    llmsBtn: 'LLM 摘要 (/llms.txt)',
    pagesHeading: '已发布板块',
    note: '完整网站内容以英文发布；本中文入口页提供无 Cookie 的官方直达导航。',
  },
};

export const LOCALE_CODES = Object.keys(LOCALES);

export function buildHreflangMap(): Record<string, string> {
  const map: Record<string, string> = {
    en: 'https://partyup.org/',
    'x-default': 'https://partyup.org/',
  };
  for (const code of LOCALE_CODES) {
    map[code] = `https://partyup.org/lang/${code}`;
  }
  return map;
}

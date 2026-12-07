import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { Share2, Check, ShieldCheck, Clock } from 'lucide-react';

const STORAGE_PROFILES = [
  {
    id: 'fresh_meals_biryani',
    priority: 100,
    keywords: [
      'biryani',
      'catering biryani',
      'catering meals',
      'thali',
      'veg meal',
      'non-veg meal',
      'roti',
      'dal',
      'salan',
      'raita',
      'executive meal pass'
    ],
    guideline: {
      title: 'DIRECTIONS: FRESH MEALS & BIRYANI',
      shelfLife: 'Consume within 2–4 Hours',
      steps: [
        'Best enjoyed hot immediately upon delivery.',
        'If storing for later, refrigerate below 5°C within 2 hours of arrival.',
        'Reheat thoroughly in a microwave (1–2 mins) or covered pan on medium heat prior to serving.'
      ]
    }
  },
  {
    id: 'finger_foods',
    priority: 90,
    keywords: [
      'sandwich',
      'pockets',
      'falafel',
      'cutlets',
      'finger foods',
      'coleslaw',
      'masala',
      'tikka'
    ],
    guideline: {
      title: 'DIRECTIONS: FINGER FOODS & SNACKS',
      shelfLife: 'Best within 2–4 Hours (up to 24 hrs refrigerated)',
      steps: [
        'Enjoy fresh upon arrival for crispness and texture.',
        'Keep covered in an airtight container if holding briefly; refrigerate if kept overnight.',
        'Crisp up briefly in an air fryer, OTG, or dry pan rather than microwaving soggy pastries or breads.'
      ]
    }
  },
  {
    id: 'festive_indulgence',
    priority: 112,
    keywords: [
      'festive indulgence',
      'snowfall',
      'dark velvet',
      'winter mosaic'
    ],
    guideline: {
      title: 'DIRECTIONS: FESTIVE INDULGENCE & CARE',
      shelfLife: '25–30 Days',
      steps: [
        'Keep tightly wrapped in cling film or stored in an airtight container to lock in moisture and aroma.',
        'Store in a cool, dry place away from direct heat and sunlight. Do not refrigerate, as cold air can dry out the texture.'
      ]
    }
  },
  {
    id: 'plum_cake',
    priority: 110,
    keywords: [
      'plum cake',
      'traditional rich plum'
    ],
    guideline: {
      title: 'DIRECTIONS: TRADITIONAL RICH PLUM CAKE',
      shelfLife: '25–30 Days',
      steps: [
        'Keep tightly wrapped in cling film or in an airtight container to preserve moisture.',
        'Store in a cool, dry place. Do not refrigerate, as cold air dries out the crumb.',
        'Optionally brush lightly with wine or orange juice periodically to retain deep moisture.',
        'Warm in a microwave (20–30 sec) or preheated OTG (120°C for 3–4 mins) for optimal warmth and aroma.'
      ]
    }
  },
  {
    id: 'christmas_treats_bakes',
    priority: 80,
    keywords: [
      'kulkul',
      'rose cookies',
      'shortbreads',
      'oat meal',
      'almond florentines',
      'christmas assorted box',
      'christmas treats',
      'cookies'
    ],
    guideline: {
      title: 'DIRECTIONS: BAKERY TREATS & COOKIES',
      shelfLife: '2–4 Weeks in Airtight Storage',
      steps: [
        'Store in a clean, dry, airtight container at room temperature away from moisture and direct sunlight.',
        'Avoid refrigeration unless specified, as condensation can soften crisp textures.',
        'Seal the lid promptly after each serving to retain crunch and aroma.'
      ]
    }
  },
  {
    id: 'frosted_and_loaf_cakes',
    priority: 75,
    keywords: [
      'birthday cake',
      'wedding cake',
      'banana cake loaf',
      'frosting',
      'sponge cake'
    ],
    guideline: {
      title: 'DIRECTIONS: CAKES & LOAVES',
      shelfLife: '2–4 Days (Refrigerated for frosted cakes)',
      steps: [
        'Keep frosted cakes refrigerated in a covered box and bring to room temperature 20–30 minutes before serving.',
        'Store loaf items wrapped or in an airtight container in a cool spot.',
        'Use a clean, dry knife when slicing and reseal any remaining portion.'
      ]
    }
  },
  {
    id: 'achar_jams_spreads',
    priority: 70,
    keywords: [
      'achar',
      'thokku',
      'jam',
      'chutney',
      'mango jam',
      'strawberry jam',
      'guava jam',
      'ripe mango chutney',
      'strawberry chutney'
    ],
    guideline: {
      title: 'DIRECTIONS: ACHAR, JAMS & SPREADS',
      shelfLife: 'Check jar label / refrigerate after opening',
      steps: [
        'Always use a clean, completely dry spoon—never wet utensils—to prevent spoilage.',
        'For achar and thokku, ensure the oil layer covers the contents and close the lid tightly after use.',
        'Refrigerate jams and chutneys after opening and keep away from direct heat.'
      ]
    }
  },
  {
    id: 'beverages',
    priority: 65,
    keywords: [
      'grape wine',
      'wine'
    ],
    guideline: {
      title: 'DIRECTIONS: CRAFT BEVERAGES',
      shelfLife: 'Consume promptly once opened',
      steps: [
        'Store upright in a cool, dark place away from direct sunlight.',
        'Chill lightly before serving if desired, and refrigerate any opened bottle.'
      ]
    }
  }
];

const GENERAL_FALLBACK_GUIDELINE = {
  title: 'DIRECTIONS: FRESHLY CRAFTED CARE',
  shelfLife: 'Best enjoyed fresh',
  steps: [
    'Crafted in small batches with zero preservatives—check pack or order notes for specific serving guidance.',
    'Store in a clean, covered container away from direct heat, moisture, and sunlight.',
    'Warm gently only if appropriate for the item.'
  ]
};

function normalizeInput(inputOrName, category, subCategory, description) {
  if (inputOrName && typeof inputOrName === 'object') {
    return {
      itemName:
        inputOrName.itemName ||
        inputOrName.Item_Name ||
        inputOrName.name ||
        '',
      category:
        inputOrName.category ||
        inputOrName.Category ||
        '',
      subCategory:
        inputOrName.subCategory ||
        inputOrName.Sub_Category ||
        inputOrName.sub_category ||
        '',
      description:
        inputOrName.description ||
        inputOrName.Description ||
        ''
    };
  }

  return {
    itemName: inputOrName || '',
    category: category || '',
    subCategory: subCategory || '',
    description: description || ''
  };
}

export function getStorageGuideline(inputOrName = '', category = '', subCategory = '', description = '') {
  const {
    itemName,
    category: cat,
    subCategory: subCat,
    description: desc
  } = normalizeInput(inputOrName, category, subCategory, description);

  const haystack = [itemName, subCat, cat, desc]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (!haystack.trim()) {
    return GENERAL_FALLBACK_GUIDELINE;
  }

  let bestMatch = null;
  let bestScore = -1;

  for (const profile of STORAGE_PROFILES) {
    let matchCount = 0;
    let longestKeywordLen = 0;

    for (const kw of profile.keywords) {
      const cleanKw = kw.toLowerCase().trim();
      if (!cleanKw) continue;

      if (haystack.includes(cleanKw)) {
        matchCount += 1;
        if (cleanKw.length > longestKeywordLen) {
          longestKeywordLen = cleanKw.length;
        }
      }
    }

    if (matchCount > 0) {
      const score = profile.priority + matchCount * 10 + longestKeywordLen;
      if (score > bestScore) {
        bestScore = score;
        bestMatch = profile.guideline;
      }
    }
  }

  return bestMatch || GENERAL_FALLBACK_GUIDELINE;
}

export default function StorageGuidelineModal({ 
  isOpen = false, 
  onClose = () => {}, 
  guideline = null, 
  itemName = '',
  theme = {} 
}) {
  const [isShared, setIsShared] = useState(false);
  const shareTimerRef = useRef(null);

  // Lock background body scroll when active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    
    return () => {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
      window.removeEventListener('keydown', handleKeyDown);
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !guideline) return null;

  const brandColor = theme?.brand || '#FF5958';
  const textTheme = theme?.text || '#1A1816';

const APP_URL = 'https://lyte-bytes.vercel.app';

const handleShare = async () => {
  const formattedSteps = (guideline.steps || [])
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n');

  const cleanTitle = (guideline.title || '').trim();
  const normalizedItem = (itemName || '').trim().toLowerCase();
  const titleAlreadyHasItem =
    normalizedItem && cleanTitle.toLowerCase().includes(normalizedItem);

  const headingLine = itemName
    ? `*${itemName}*${!titleAlreadyHasItem && cleanTitle ? ` — ${cleanTitle}` : ''}\n`
    : cleanTitle
      ? `*${cleanTitle}*\n`
      : '';

  const baseBody =
    `*Lyte Bytes — Storage & Care Guide*\n` +
    headingLine +
    (guideline.shelfLife ? `*Shelf Life:* ${guideline.shelfLife}\n` : '') +
    `\n*Care Instructions:*\n${formattedSteps}\n\n` +
    `Crafted fresh with zero preservatives.`;

  const fullTextWithLink = `${baseBody}\nOrder or explore more at Lyte Bytes: ${APP_URL}`;

  try {
    if (navigator.share) {
      await navigator.share({
        title: itemName ? `${itemName} — Storage Guidelines` : cleanTitle || 'Storage Guidelines',
        text: baseBody,
        url: APP_URL
      });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(fullTextWithLink);
      setIsShared(true);
      if (shareTimerRef.current) clearTimeout(shareTimerRef.current);
      shareTimerRef.current = setTimeout(() => setIsShared(false), 1800);
    } else {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(fullTextWithLink)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  } catch (err) {
    // User dismissed native share sheet
  }
};

  const modalContent = (
    /* 1. Full-Viewport Edge-to-Edge Backdrop anchored to bottom */
    <div 
      onClick={onClose}
      style={{
        position: 'fixed', 
        inset: 0,
        width: '100vw',
        height: '100dvh',
        backgroundColor: 'rgba(20, 15, 12, 0.8)', 
        backdropFilter: 'blur(8px)', 
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex', 
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 99999, 
        padding: 'clamp(16px, 4vw, 22px)',
        boxSizing: 'border-box',
        cursor: 'pointer',
        fontFamily: "'Plus Jakarta Sans', sans-serif"
      }}
    >
      <style>{`
        @keyframes slideUpSheet {
          0% { opacity: 0; transform: translateY(100%); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* 2. Bottom Sheet Container */}
      <div 
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, #FFFDF9 0%, #FAF4EB 100%)', 
          borderTopLeftRadius: 'clamp(20px, 5vw, 28px)', 
          borderTopRightRadius: 'clamp(20px, 5vw, 28px)',
          borderBottomLeftRadius: '0px',
          borderBottomRightRadius: '0px',
          padding: 'clamp(16px, 4vw, 22px)', 
          maxWidth: '520px', 
          width: '100%', 
          maxHeight: '82vh',
          boxSizing: 'border-box',
          position: 'relative', 
          boxShadow: '0 25px 50px rgba(0,0,0,0.35)',
          border: '1px solid rgba(197, 160, 89, 0.5)',
          display: 'flex', 
          flexDirection: 'column', 
          overflow: 'hidden',
          animation: 'slideUpSheet 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          cursor: 'default'
        }}
      >
        {/* Drag Handle Indicator */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '10px', flexShrink: 0 }}>
          <div style={{ width: '40px', height: '4px', backgroundColor: 'rgba(197, 160, 89, 0.4)', borderRadius: '4px' }} />
        </div>

        {/* Header with Title & Share Button */}
        <div style={{
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          paddingBottom: '14px',
          marginBottom: '10px',
          borderBottom: '1px solid rgba(197, 160, 89, 0.25)',
          flexShrink: 0,
          gap: '12px',
          minWidth: 0
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <div style={{ background: 'rgba(255, 89, 88, 0.1)', padding: '6px', borderRadius: '10px', flexShrink: 0 }}>
              <ShieldCheck size={18} color={brandColor} />
            </div>
            <h3 style={{ 
              fontFamily: "'Cormorant Garamond', serif", 
              fontSize: 'clamp(18px, 4.5vw, 22px)', 
              fontWeight: '700', 
              color: brandColor, 
              margin: 0,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minWidth: 0
            }}>
              {guideline.title}
            </h3>
          </div>

          <button 
            type="button"
            onClick={handleShare}
            aria-label="Share Storage Guidelines"
            title="Share Storage Guidelines"
            style={{ 
              background: isShared ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255, 255, 255, 0.8)', 
              border: isShared ? '1px solid #10B981' : '1px solid rgba(197, 160, 89, 0.3)', 
              borderRadius: '50%', 
              width: '32px', 
              height: '32px', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              cursor: 'pointer', 
              padding: 0, 
              flexShrink: 0, 
              boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
              transition: 'all 0.2s ease'
            }}
          >
            {isShared ? <Check size={15} color="#059669" /> : <Share2 size={15} color={textTheme} />}
          </button>
        </div>

        {/* Scrollable Content Body with Dashed Cards */}
        <div style={{ 
          overflowY: 'auto', 
          display: 'flex', 
          flexDirection: 'column', 
          gap: '12px',
          boxSizing: 'border-box',
          textAlign: 'left',
          fontSize: 'clamp(12px, 3.5vw, 14px)', 
          color: '#2a2827',
          lineHeight: '1.4',
          paddingRight: '4px',
          paddingBottom: '12px',
          minWidth: 0
        }}>
          {/* Shelf Life Highlight Banner */}
          {guideline.shelfLife && (
            <div style={{
              background: 'rgba(197, 160, 89, 0.12)',
              border: '1px dashed rgba(197, 160, 89, 0.5)',
              borderRadius: '12px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxSizing: 'border-box'
            }}>
              <Clock size={16} color={brandColor} style={{ flexShrink: 0 }} />
              <div style={{ fontSize: 'var(--font-caption)', color: textTheme, fontWeight: '600', minWidth: 0 }}>
                Recommended Shelf Life: <span style={{ color: brandColor, fontWeight: '800' }}>{guideline.shelfLife}</span>
              </div>
            </div>
          )}

          {/* Instructions List Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {guideline.steps.map((instruction, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                background: '#FFFFFF',
                border: '1.5px dashed rgba(197, 160, 89, 0.45)',
                padding: '10px 12px',
                borderRadius: '12px',
                boxSizing: 'border-box'
              }}>
                <div style={{
                  background: 'rgba(255, 89, 88, 0.1)',
                  color: brandColor,
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px',
                  fontWeight: '700',
                  flexShrink: '0',
                  marginTop: '1px'
                }}>
                  {index + 1}
                </div>
                <div style={{
                  color: '#57534E',
                  lineHeight: '1.5',
                  fontWeight: '500',
                  fontSize: 'var(--font-body)',
                  flex: 1,
                  minWidth: 0
                }}>
                  {instruction}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button Footer */}
        <div style={{ padding: '12px 0 4px 0', background: 'transparent', borderTop: '1px solid rgba(197, 160, 89, 0.25)', flexShrink: 0 }}>
          <button 
            type="button"
            onClick={onClose}
            style={{
              width: '100%', padding: '13px', background: `linear-gradient(135deg, ${brandColor} 0%, #E11D48 100%)`, 
              color: '#FFFFFF', border: 'none', borderRadius: '14px', fontWeight: '700', fontSize: 'var(--font-body)', 
              cursor: 'pointer', boxShadow: '0 4px 14px rgba(255, 89, 88, 0.3)'
            }}
          >
            Got it!
          </button>
        </div>

      </div>
    </div>
  );

  return ReactDOM.createPortal(modalContent, document.body);
}
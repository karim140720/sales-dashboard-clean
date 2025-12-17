/**
 * Example: Help Page with Media Content
 * 
 * This is an example implementation showing how to use audio/video content
 * in help pages with Google Drive integration.
 * 
 * Usage:
 * 1. Upload your media file to Google Drive KBase folder
 * 2. Get the file ID from the sharing link
 * 3. Configure the media section as shown below
 * 4. Enable the feature by setting enabled: true
 */

import React from 'react'
import CIcon from '@coreui/icons-react'
import { cilMediaPlay, cilPlayCircle } from '@coreui/icons'
import HelpPageTemplate from './HelpPageTemplate'

const MediaExample = () => {
  const sections = [
    {
      title: {
        ar: 'مقدمة'
      },
      description: {
        ar: 'مرحباً بك في دليل الفيديو التعليمي'
      },
      content: {
        ar: `
          <h3>🎥 تعلم معنا</h3>
          <p>
            يوفر هذا القسم محتوى تعليمي على شكل فيديو يوضح كيفية استخدام النظام 
            بشكل صحيح والاستفادة من جميع الميزات المتاحة.
          </p>
        `
      }
    },
    {
      title: {
        ar: 'فيديو تعليمي: كيفية إنشاء عميل جديد'
      },
      description: {
        ar: 'شاهد هذا الفيديو التعليمي للتعرف على كيفية إضافة عميل جديد'
      },
      type: 'media',
      media: {
        // Enable this feature by setting to true
        enabled: false, // Set to true and add your file ID
        
        // Get this from Google Drive sharing link
        // Example: https://drive.google.com/file/d/FILE_ID/view
        fileId: 'YOUR_FILE_ID_HERE',
        
        // Media type: 'video', 'audio', or 'image'
        type: 'video',
        
        // Optional: Custom title
        title: {
          ar: 'كيفية إضافة عميل جديد'
        },
        
        // Optional: Description
        description: {
          ar: 'مدة الفيديو: 5 دقائق'
        },
        
        // Player options
        controls: true,   // Show video controls
        autoplay: false,  // Don't auto-play (better for UX)
        loop: false,       // Don't loop the video
        muted: false,      // Don't start muted
      }
    },
    {
      title: {
        ar: 'ملخص الخطوات'
      },
      content: {
        ar: `
          <h3>📋 الخطوات الرئيسية</h3>
          <p>بعد مشاهدة الفيديو، تأكد من فهمك للخطوات التالية:</p>
          <ol>
            <li>افتح صفحة العملاء من القائمة الرئيسية</li>
            <li>اضغط على زر "إضافة عميل جديد"</li>
            <li>املأ جميع المعلومات المطلوبة</li>
            <li>احفظ العميل الجديد</li>
            <li>ابدأ في إضافة زيارات للعميل</li>
          </ol>
        `
      }
    },
    {
      title: {
        ar: 'مثال صوتي: أخلاقيات المكالمات'
      },
      description: {
        ar: 'استمع إلى مثال على مكالمة عمل احترافية'
      },
      type: 'media',
      media: {
        enabled: false, // Set to true to enable
        fileId: 'YOUR_AUDIO_FILE_ID',
        type: 'audio',
        title: {
          ar: 'أخلاقيات المكالمات الهاتفية'
        },
        description: {
          ar: 'مدة التسجيل: 3 دقائق'
        },
        controls: true,
        autoplay: false,
      }
    },
    {
      title: {
        ar: 'صورة مرجعية'
      },
      description: {
        ar: 'شاهد هذه الصورة لفهم الواجهة بشكل أفضل'
      },
      type: 'media',
      media: {
        enabled: false, // Set to true to enable
        fileId: 'YOUR_IMAGE_FILE_ID',
        type: 'image',
        title: {
          ar: 'نظرة عامة على لوحة التحكم'
        },
        description: {
          ar: 'صورة توضح جميع الأقسام الرئيسية'
        }
      }
    }
  ]

  const relatedTopics = [
    {
      title: { ar: 'دليل البدء' },
      path: '/help/getting-started',
      icon: cilPlayCircle,
    },
  ]

  return (
    <HelpPageTemplate
      title={{ ar: 'محتوى تعليمي - مثال' }}
      subtitle={{ ar: 'استكشف المحتوى التعليمي المتقدم مع الفيديو والصوت' }}
      heroIcon={cilMediaPlay}
      sections={sections}
      relatedTopics={relatedTopics}
    />
  )
}

export default MediaExample

/**
 * USAGE INSTRUCTIONS:
 * 
 * 1. To use this page, create a route in your routes.js:
 *    import MediaExample from './views/help/MediaExample'
 *    { path: '/help/media-example', element: <MediaExample /> }
 * 
 * 2. Upload your media files to Google Drive:
 *    - Go to: https://drive.google.com
 *    - Find folder: KBase (ID: 1gOh3CVUts_rluL30mqf7TjAj1mmoKaEx)
 *    - Upload your video/audio files
 *    - Right-click → Share → Get link → Set to "Anyone with the link"
 *    - Copy the file ID from the URL
 * 
 * 3. Replace 'YOUR_FILE_ID_HERE' with your actual file ID
 * 
 * 4. Set enabled: true to activate the media section
 * 
 * 5. Test the page to ensure media loads correctly
 * 
 * IMPORTANT NOTES:
 * - Media files must be publicly accessible
 * - File IDs are typically 28-33 characters
 * - Supported formats: MP4 (video), MP3 (audio), JPG/PNG (images)
 * - For large files, consider compression
 */

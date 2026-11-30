import type { JSONContent } from '@tiptap/react';
import type { CardProps } from '@/types/card';

// TEMPORARY preview articles, shown while the backend has none, so the article list and the article
// pages (rich-text body, plain paragraphs, an article with no cover) can be seen and styled. They are
// swapped for the real ones as soon as the backend returns at least one article. Delete this file
// (and its use in lib/content.ts) once real articles exist.

const COVER = '/image/karvita/cover-en.webp';

type Part = string | JSONContent;
type Mark = NonNullable<JSONContent['marks']>[number];

const text = (value: string, marks?: Mark[]): JSONContent => ({
  type: 'text',
  text: value,
  ...(marks ? { marks } : {}),
});
const bold = (value: string) => text(value, [{ type: 'bold' }]);
const italic = (value: string) => text(value, [{ type: 'italic' }]);
const code = (value: string) => text(value, [{ type: 'code' }]);
const mark = (value: string) => text(value, [{ type: 'highlight' }]);
const link = (value: string, href: string) => text(value, [{ type: 'link', attrs: { href } }]);

const parts = (items: Part[]): JSONContent[] =>
  items.map((item) => (typeof item === 'string' ? text(item) : item));

const p = (...items: Part[]): JSONContent => ({ type: 'paragraph', content: parts(items) });
const h = (level: 2 | 3 | 4, value: string): JSONContent => ({
  type: 'heading',
  attrs: { level },
  content: [text(value)],
});
const list = (kind: 'bulletList' | 'orderedList', items: Part[][]): JSONContent => ({
  type: kind,
  content: items.map((item) => ({ type: 'listItem', content: [p(...item)] })),
});
const ul = (...items: Part[][]) => list('bulletList', items);
const ol = (...items: Part[][]) => list('orderedList', items);
const quote = (...items: Part[]): JSONContent => ({ type: 'blockquote', content: [p(...items)] });
const codeBlock = (source: string, language: string): JSONContent => ({
  type: 'codeBlock',
  attrs: { language },
  content: [text(source)],
});
const image = (alt: string): JSONContent => ({ type: 'image', attrs: { src: COVER, alt } });
const rule = (): JSONContent => ({ type: 'horizontalRule' });
const doc = (...content: JSONContent[]): JSONContent => ({ type: 'doc', content });

export const FAKE_ARTICLES: CardProps[] = [
  {
    id: 'fake-article-1',
    type: 'article',
    href: '/articles/fake-article-1',
    title: 'چرا CSS Modules رو به Tailwind خام ترجیح می‌دم',
    summary: 'مقایسه‌ی تجربه‌ی نگهداری و خوانایی بین دو روش استایل‌دهی در یه پروژه‌ی واقعی.',
    image: COVER,
    date: '1404/08/10',
    readTime: '6 دقیقه',
    content: doc(
      h(2, 'مقدمه'),
      p(
        'بعد از چند سال کار با هر دو روش، تو این مقاله از تجربه‌ی واقعی نگهداری استایل در یه پروژه‌ی نسبتاً بزرگ می‌گم. هدفم ',
        bold('جنگ ابزار'),
        ' نیست؛ می‌خوام بگم هر کدوم کجا برام جواب داد و کجا اذیتم کرد.',
      ),
      p(
        'اگه عجله داری، خلاصه‌اش اینه: ',
        mark('مرز کامپوننت رو با ماژول می‌بندم، و فاصله‌گذاری سریع رو با توکن‌ها.'),
      ),
      h(2, 'محدودیت‌های کلاس سراسری'),
      p(
        'وقتی همه‌چیز utility می‌شود، پیدا کردن منبع یک استایل خاص گاهی از خود تغییر سخت‌تر است. یک دکمه‌ی ساده می‌تواند ',
        italic('بیست کلاس'),
        ' پشت هم داشته باشد و هیچ‌کدوم به‌تنهایی معنی روشنی نده.',
      ),
      codeBlock(
        `<button className="inline-flex items-center gap-2 rounded-xl border border-blue-500/30 bg-black px-6 py-2.5 font-semibold text-white transition hover:border-cyan-400 hover:shadow-lg">
  Send
</button>`,
        'tsx',
      ),
      p('همین دکمه با CSS Modules یک نام معنادار و یک فایل استایل دارد:'),
      codeBlock(
        `.button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.5rem;
  border-radius: 0.75rem;
  background: var(--color-surface-canvas);
  color: var(--color-text-primary);
}`,
        'css',
      ),
      h(3, 'چیزی که در بازبینی کد می‌بینم'),
      p(
        'در بازبینی، نام کلاس به من می‌گوید نویسنده چه قصدی داشته. با utility باید قصد را از روی ترکیب حدس بزنم.',
      ),
      quote('کدی که قصدش را بگوید، نیمی از مستندات خودش را دارد.'),
      image('نمونه‌ی کاور'),
      h(2, 'کجا Tailwind می‌درخشد'),
      p(
        'برای پروتوتایپ سریع و فاصله‌گذاری یکنواخت هنوز Tailwind را دوست دارم. فقط مرز کامپوننت را با ماژول حفظ می‌کنم. این‌ها جاهایی‌اند که Tailwind برایم بهتر کار می‌کند:',
      ),
      ul(
        [bold('پروتوتایپ:'), ' وقتی هنوز نمی‌دانم کامپوننت قرار است چه شکلی بگیرد.'],
        [bold('چیدمان‌های یک‌بار مصرف:'), ' ردیف‌ها و گریدهایی که جای دیگری تکرار نمی‌شوند.'],
        [bold('پنل ادمین:'), ' جایی که سرعت از ظرافت مهم‌تر است.'],
      ),
      h(2, 'قرارداد تیمی'),
      p('وقتی ماژول‌ها را انتخاب کردم، چند قانون ساده نگه داشتم تا تیم گم نشود:'),
      ol(
        ['هر کامپوننت یک فایل ', code('.module.css'), ' کنار خودش دارد.'],
        [
          'رنگ و فاصله فقط از توکن‌های ',
          code('colors.css'),
          ' و ',
          code('spacing.css'),
          ' می‌آید.',
        ],
        ['نام کلاس بر اساس نقش است، نه ظاهر: ', code('.submit'), ' نه ', code('.blueBox'), '.'],
      ),
      rule(),
      h(2, 'جمع‌بندی'),
      p(
        'انتخاب ابزار باید به اندازه‌ی تیم و عمر محصول وابسته باشد، نه مد روز. اگر دوست داری بیشتر بخوانی، ',
        link('مستندات CSS Modules', 'https://github.com/css-modules/css-modules'),
        ' نقطه‌ی شروع خوبی است.',
      ),
    ),
  },
  {
    id: 'fake-article-2',
    type: 'article',
    href: '/articles/fake-article-2',
    title: 'ساخت افکت‌های اسکرول-محور با CSS خالص',
    summary: 'استفاده از animation-timeline و view() برای ساخت حرکت‌های وابسته به اسکرول بدون JS.',
    image: COVER,
    date: '1404/07/28',
    readTime: '9 دقیقه',
    content: doc(
      h(2, 'چرا CSS'),
      p(
        'برای حرکت‌های وابسته به اسکرول، اگر مرورگر پشتیبانی کند، CSS می‌تواند سبک‌تر از listenerهای جاوااسکریپت باشد، چون روی ترد اصلی اجرا نمی‌شود.',
      ),
      image('تصویر نمونه داخل مقاله'),
      h(2, 'timeline و view'),
      p(
        'با ',
        code('animation-timeline'),
        ' و تابع ',
        code('view()'),
        ' می‌شود پیشرفت انیمیشن را به موقعیت عنصر در صفحه گره زد:',
      ),
      codeBlock(
        `.card {
  animation: rise linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}

@keyframes rise {
  from { opacity: 0; transform: translateY(2rem); }
  to   { opacity: 1; transform: none; }
}`,
        'css',
      ),
      h(3, 'محدوده‌ی انیمیشن'),
      p(
        'با ',
        code('animation-range'),
        ' مشخص می‌کنی انیمیشن از کجا شروع و کجا تمام شود. مقادیر رایج:',
      ),
      ul(
        [code('entry'), ': از لحظه‌ای که عنصر وارد دید می‌شود.'],
        [code('cover'), ': تا وقتی که عنصر کامل دیده شده.'],
        [code('exit'), ': وقتی از دید بیرون می‌رود.'],
      ),
      h(2, 'محدودیت‌ها'),
      quote('پشتیبانی هنوز یکنواخت نیست؛ همیشه یک مسیر جایگزین ساده برای کاهش حرکت داشته باش.'),
      p(
        'با ',
        code('@supports (animation-timeline: view())'),
        ' می‌توانی افکت را فقط جایی روشن کنی که کار می‌کند، و در بقیه‌جاها صفحه همان‌طور ایستا و کامل بماند.',
      ),
      h(2, 'جمع‌بندی'),
      p(
        'اول تجربه را درست کن، بعد افکت را روی آن لایه‌بندی کن. افکت باید ',
        bold('کمک به فهم'),
        ' باشد، نه جایگزین آن.',
      ),
    ),
  },
  {
    id: 'fake-article-3',
    type: 'article',
    href: '/articles/fake-article-3',
    title: 'معماری Feature-Sliced برای پروژه‌های Next.js',
    summary: 'چطور یه پروژه‌ی Next.js رو طوری تقسیم کنیم که هر فیچر مستقل و قابل نگهداری بمونه.',
    image: COVER,
    date: '1404/07/02',
    readTime: '11 دقیقه',
    body: [
      '## ایده',
      'فیچرها نباید به هم وابسته شوند؛ مسیر ایمپورت را طوری ببند که فقط به لایه‌های پایین‌تر برود. این یک قانون ساده است که بعد از چند ماه جلوی بدترین گره‌های کد را می‌گیرد.',
      '## ساختار پوشه‌ها',
      'app فقط پوسته‌ی مسیر است؛ منطق در features و اجزای مشترک در components و hooks می‌مانند. هر فیچر پوشه‌ی خودش را دارد: کامپوننت‌ها، توابع کمکی، تست‌ها و استایل‌ها کنار هم.',
      'نتیجه این است که برای حذف یک فیچر، فقط یک پوشه را پاک می‌کنی و بقیه‌ی پروژه همان‌طور کار می‌کند.',
      '![تصویر نمونه داخل مقاله](/image/karvita/cover-en.webp)',
      '## مرزها',
      'اگر دو فیچر به هم نیاز دارند، اشتراک را به shared ببر — نه اینکه مستقیم ایمپورت ضربدری بزنی. ایمپورت ضربدری اولین قدم به سمت وابستگی حلقوی است.',
      '## داده و سرور',
      'دریافت داده را تا جای ممکن در سرور کامپوننت‌ها انجام بده و نتیجه را به‌صورت پراپ پایین بفرست. فیچر نباید بداند داده از کجا آمده، فقط باید شکلش را بشناسد.',
      '## تست',
      'تست‌ها کنار کدی هستند که آن را می‌پوشانند. وقتی فیچر جابه‌جا شود، تستش هم با آن می‌آید و هیچ مسیر قدیمی‌ای جا نمی‌ماند.',
      '## چه زمانی بیش از حد است',
      'برای یک پروژه‌ی کوچک با سه صفحه، این ساختار شاید زیادی باشد. وقتی تعداد فیچرها از حدود پنج تا بیشتر شد، سودش خودش را نشان می‌دهد.',
      '## جمع‌بندی',
      'معماری خوب یعنی تغییر یک بخش، بقیه‌ی سایت را نلرزاند. با یک قانون ساده شروع کن و فقط وقتی دردی حس کردی قانون جدید اضافه کن.',
    ],
  },
  {
    id: 'fake-article-4',
    type: 'article',
    href: '/articles/fake-article-4',
    title: 'ترنزیشن صفحه با Canvas به‌جای فریمورک انیمیشن',
    summary: 'چرا برای ترنزیشن صفحه سمت کلاینت، Canvas رو به کتابخونه‌های آماده ترجیح دادم.',
    image: COVER,
    date: '1404/06/14',
    readTime: '7 دقیقه',
    body: [
      '## مسئله',
      'ترنزیشن تمام‌صفحه با DOM سنگین می‌شود؛ Canvas کنترل پیکسل و زمان‌بندی دقیق‌تری می‌دهد. وقتی صفحه پر از عنصر است، تغییر شکل همه‌ی آن‌ها هم‌زمان فریم‌ها را می‌کشد.',
      '## کنترل هزینه',
      'با یک لایه‌ی canvas می‌شود انیمیشن را جدا از درخت ری‌اکت نگه داشت و روی موبایل باجت فریم را بهتر مدیریت کرد. هر فریم یک عکس از صفحه است و هزینه‌اش به تعداد عناصر وابسته نیست.',
      '## یک اسنپ‌شات از صفحه‌ی فعلی',
      'قبل از رفتن به صفحه‌ی بعد، یک تصویر از آنچه روی صفحه است روی canvas کشیده می‌شود. بقیه‌ی انیمیشن روی همین تصویر اجرا می‌شود و صفحه‌ی بعدی پشت آن آماده می‌شود.',
      '## دسترس‌پذیری',
      'برای prefers-reduced-motion باید مسیر فوری و بدون افکت هم داشته باشی. کاربری که حرکت را خاموش کرده، نباید برای رفتن به صفحه‌ی بعد منتظر بماند.',
      '![تصویر نمونه داخل مقاله](/image/karvita/cover-en.webp)',
      '## نکات عملی',
      'اندازه‌ی canvas را به رزولوشن واقعی صفحه نبند؛ نسبت پیکسل را محدود کن. روی گوشی‌های با تراکم بالا، رزولوشن کامل فقط باتری را می‌خورد.',
      '## جمع‌بندی',
      'ابزار را از نیاز انتخاب کن؛ Canvas جادو نیست، فقط برای این مسئله مناسب‌تر بود.',
    ],
  },
  {
    id: 'fake-article-5',
    type: 'article',
    href: '/articles/fake-article-5',
    title: 'یادداشتی کوتاه درباره‌ی اینکه چرا هر چیزی نیاز به افکت ندارد',
    summary: 'یک مقاله‌ی بدون کاور و خیلی کوتاه، برای دیدن صفحه‌ی مقاله با کمترین محتوا.',
    date: '1404/05/20',
    readTime: '2 دقیقه',
    body: [
      '## یک پاراگراف',
      'گاهی بهترین تصمیم طراحی، چیزی است که اضافه نکرده‌ای. این مقاله عمداً کوتاه است تا ببینی صفحه با کمترین متن و بدون تصویر کاور چطور به نظر می‌رسد.',
    ],
  },
];

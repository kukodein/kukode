export interface LabTool {
  title: string;
  descriptionId: string;
  descriptionEn: string;
  image: string;
  url: string;
  category: string;
}

export const labTools: LabTool[] = [
  {
    title: 'Invoice Generator',
    descriptionId: 'Buat invoice profesional dengan cepat dan mudah langsung dari browser tanpa login.',
    descriptionEn: 'Generate professional invoices quickly and easily right from your browser.',
    image: '/image/tools/invoice-generator.webp',
    url: 'https://lab.kukode.my.id/invoice-generator/',
    category: 'Business',
  },
  {
    title: 'Font Previewer',
    descriptionId: 'Pratinjau kombinasi Google Fonts untuk website atau proyek desain UI/UX Anda.',
    descriptionEn: 'Preview Google Font combinations for your website or UI/UX design project.',
    image: '/image/tools/font-previewer.webp',
    url: 'https://lab.kukode.my.id/font-previewer/',
    category: 'Design',
  },
  {
    title: 'Thread Splitter',
    descriptionId: 'Pecah teks panjang menjadi utas (thread) Twitter/X secara otomatis dan rapi.',
    descriptionEn: 'Automatically split long text into clean, ready-to-post Twitter/X threads.',
    image: '/image/tools/thread-splitter.webp',
    url: 'https://lab.kukode.my.id/thread-splitter/',
    category: 'Social Media',
  },
  {
    title: 'Convert Case',
    descriptionId: 'Ubah format huruf teks (UPPERCASE, lowercase, Title Case) hanya dengan satu klik.',
    descriptionEn: 'Convert text casing (UPPERCASE, lowercase, Title Case) with a single click.',
    image: '/image/tools/convert-case.webp',
    url: 'https://lab.kukode.my.id/convert-case/',
    category: 'Writing',
  },
  {
    title: 'YouTube Thumbnail Downloader',
    descriptionId: 'Unduh gambar thumbnail video YouTube dalam berbagai resolusi dengan mudah.',
    descriptionEn: 'Download YouTube video thumbnails in multiple resolutions effortlessly.',
    image: '/image/tools/yt-thumbnail-downloader.webp',
    url: 'https://lab.kukode.my.id/yt-thumbnail-downloader/',
    category: 'Media',
  },
  {
    title: 'Pixelizer',
    descriptionId: 'Ubah gambar biasa menjadi gaya pixel art dengan ukuran piksel dan palet warna kustom.',
    descriptionEn: 'Convert images into pixel art style with adjustable pixel size and color palette.',
    image: '/image/tools/pixelizer.webp',
    url: 'https://lab.kukode.my.id/pixelizer/',
    category: 'Design',
  },
  {
    title: "Al-Ma'tsurat",
    descriptionId: "Baca dzikir pagi dan petang Al-Ma'tsurat online dengan tampilan bersih dan nyaman.",
    descriptionEn: "Read Al-Ma'tsurat morning and evening prayers online with a clean interface.",
    image: '/image/tools/almatsurat.webp',
    url: 'https://lab.kukode.my.id/almatsurat/',
    category: 'Utility',
  },
];

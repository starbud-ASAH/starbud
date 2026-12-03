"use client";

import { HeroSlidesEditor } from "@/components/admin/HeroSlidesEditor";
import {
  SettingsFormPage,
  type SettingsSection,
} from "@/components/admin/SettingsFormPage";
import { StoryStepsEditor } from "@/components/admin/StoryStepsEditor";
import {
  DEFAULT_SITE_SETTINGS,
  HERO_SLIDES,
} from "@/lib/data";
import { useHeroSlides } from "@/lib/storage";

export default function AdminStoryPage() {
  const slides = useHeroSlides();
  const activeSlides = slides.filter((slide) => slide.aktif);
  const coverImages = (
    activeSlides.length
      ? activeSlides
      : HERO_SLIDES.map((slide, index) => ({
          ...slide,
          id: index + 1,
          urutan: index + 1,
          aktif: true,
        }))
  )
    .slice(0, 3)
    .map((slide) => slide.src);

  const sections: SettingsSection[] = [
    {
      title: "Pengaturan Hero Cerita Sejarah",
      description:
        "Kelola pengantar cerita dan foto cover yang tampil di halaman Cerita Kopi.",
      badge: "HALAMAN CERITA KOPI",
      previewImages: coverImages,
      fields: [
        {
          key: "s1",
          label: "Judul Cerita Utama",
          defaultValue: DEFAULT_SITE_SETTINGS.s1,
        },
        {
          key: "s2",
          label: "Kutipan Falsafah",
          defaultValue: DEFAULT_SITE_SETTINGS.s2,
        },
        {
          key: "s3",
          label: "Isi Cerita Singkat",
          defaultValue: DEFAULT_SITE_SETTINGS.s3,
          multiline: true,
        },
      ],
      rightContent: <HeroSlidesEditor embedded />,
    },
    {
      title: "Tahapan Proses Penyangraian",
      description:
        "Atur urutan, teks, dan foto pada setiap tahapan perjalanan kopi.",
      badge: "TAHAPAN CERITA",
      fields: [],
      content: <StoryStepsEditor embedded />,
    },
    {
      title: "Penutup Cerita",
      description: "",
      variant: "closing",
      imageActionInHeader: true,
      icon: (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      ),
      fields: [
        {
          key: "s7",
          label: "Foto Penutup Cerita",
          defaultValue: DEFAULT_SITE_SETTINGS.s7,
          type: "image",
        },
        {
          key: "s5",
          label: "Slogan Penutup",
          defaultValue: DEFAULT_SITE_SETTINGS.s5,
        },
        {
          key: "s6",
          label: "Deskripsi Singkat Penutup",
          defaultValue: DEFAULT_SITE_SETTINGS.s6,
          multiline: true,
          rows: 2,
        },
      ],
    },
  ];

  return (
    <SettingsFormPage
      title="Kelola Cerita Kopi"
      subtitle="Kelola narasi, foto, dan tahapan proses kopi yang tampil di halaman Cerita."
      sections={sections}
      publicLink
      saveAtBottom
    />
  );
}

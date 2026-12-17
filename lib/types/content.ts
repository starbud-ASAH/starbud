export interface GalleryRecord {
  id: number;
  src: string;
  title: string;
  time: string;
  aspect: string;
  rotate: string;
  urutan: number;
  aktif: boolean;
}

export interface StoryStepRecord {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  footer: string;
  mediaUrl: string;
  urutan: number;
}

export interface HeroSlideRecord {
  id: number;
  src: string;
  alt: string;
  urutan: number;
  aktif: boolean;
}

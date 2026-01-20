/**
 * News Status Enum
 * Yangilik holatlari
 */
export enum NewsStatus {
  /**
   * Qoralama - hali nashr qilinmagan
   * Draft - not yet published
   */
  DRAFT = "DRAFT",

  /**
   * Rejalashtirilgan - belgilangan vaqtda nashr qilinadi
   * Scheduled - will be published at specified time
   */
  SCHEDULED = "SCHEDULED",

  /**
   * Nashr qilingan - foydalanuvchilar ko'ra oladi
   * Published - visible to users
   */
  PUBLISHED = "PUBLISHED",

  /**
   * Arxivlangan - endi ko'rsatilmaydi
   * Archived - no longer shown
   */
  ARCHIVED = "ARCHIVED",
}

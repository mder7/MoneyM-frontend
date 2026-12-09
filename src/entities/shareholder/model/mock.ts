import type { Shareholder } from './types'
import { DEFAULT_IMAGE, DEFAULT_VIDEO } from '../../../shared/config/routes'

// На GitHub Pages используется всегда, локально — при недоступности веб-сервиса.
// Изображения и видео поставляются с приложением, без MinIO и внешних адресов.
export const SHAREHOLDERS_MOCK: Shareholder[] = [
  {
    id: 1,
    fullName: 'Александр Чачава',
    shortDescription: 'Крупнейший индивидуальный акционер компании',
    imageUrl: DEFAULT_IMAGE,
    videoUrl: DEFAULT_VIDEO,
    ownershipShare: 19.69,
    preferredShare: 10,
    likesCount: 3,
    isLiked: false,
    isMine: 0,
  },
  {
    id: 2,
    fullName: 'Команда менеджеров (FMP)',
    shortDescription: 'Менеджмент компании',
    imageUrl: DEFAULT_IMAGE,
    videoUrl: DEFAULT_VIDEO,
    ownershipShare: 16.3,
    preferredShare: 4,
    likesCount: 3,
    isLiked: false,
    isMine: 0,
  },
  {
    id: 3,
    fullName: 'Каталитик Пипл',
    shortDescription: 'Институциональный инвестор',
    imageUrl: DEFAULT_IMAGE,
    videoUrl: DEFAULT_VIDEO,
    ownershipShare: 9.89,
    preferredShare: 12,
    likesCount: 2,
    isLiked: false,
    isMine: 0,
  },
  {
    id: 4,
    fullName: 'Администраторы программы мотивации',
    shortDescription: 'Программа мотивации сотрудников',
    imageUrl: DEFAULT_IMAGE,
    videoUrl: DEFAULT_VIDEO,
    ownershipShare: 3.62,
    preferredShare: 0,
    likesCount: 2,
    isLiked: false,
    isMine: 0,
  },
]

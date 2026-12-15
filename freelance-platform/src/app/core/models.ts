export type Role = 'customer' | 'freelancer' | 'admin';

export const ROLE_LABELS: Record<Role, string> = {
  customer: 'Заказчик',
  freelancer: 'Исполнитель',
  admin: 'Администратор'
};

export interface User {
  id?: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  bio?: string;
  skills?: string[];
}

/** Пользователь в сессии: без пароля */
export type SessionUser = Omit<User, 'password'>;

export type OrderStatus =
  | 'draft' | 'published' | 'in_progress' | 'review' | 'revision' | 'done' | 'cancelled';

export interface Order {
  id?: number;
  title: string;
  description: string;
  category: string;
  budget: number;
  customerId: number;
  customerName: string;
  status: OrderStatus;
  freelancerId?: number | null;
  freelancerName?: string | null;
  createdAt: string;
}

export type BidStatus = 'sent' | 'accepted' | 'rejected';

export interface Bid {
  id?: number;
  orderId: number;
  freelancerId: number;
  freelancerName: string;
  price: number;
  message: string;
  status: BidStatus;
  createdAt: string;
  order?: Order; // заполняется json-server при ?_expand=order
}

export const CATEGORIES = [
  'Разработка', 'Дизайн', 'Тексты', 'Маркетинг', 'Видео и анимация', 'Другое'
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  draft: 'Черновик',
  published: 'Опубликован',
  in_progress: 'В работе',
  review: 'На проверке',
  revision: 'На доработке',
  done: 'Завершён',
  cancelled: 'Отменён'
};

export const BID_STATUS_LABELS: Record<BidStatus, string> = {
  sent: 'Отправлен',
  accepted: 'Принят',
  rejected: 'Отклонён'
};

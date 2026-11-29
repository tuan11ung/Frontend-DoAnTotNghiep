import type { Metadata } from 'next';
import { PublicLayout } from '@/src/shared/components/layout/PublicLayout';
import { MedicalChatLanding } from '@/src/features/medical-chat/MedicalChatLanding';

export const metadata: Metadata = {
  title: 'Chatbot y tế | MedConnect',
  description: 'Tra cứu tài liệu y tế và xem nguồn tham khảo.',
};

export default function ChatbotPage() {
  return <PublicLayout><MedicalChatLanding /></PublicLayout>;
}

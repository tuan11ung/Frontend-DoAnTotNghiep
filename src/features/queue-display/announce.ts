const LANGUAGE = 'vi-VN';

/** Đọc một câu qua loa bằng giọng của trình duyệt. Trình duyệt không hỗ trợ thì bỏ qua. */
export function speak(text: string): void {
  if (!('speechSynthesis' in window)) {
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = LANGUAGE;
  const voices = window.speechSynthesis.getVoices();
  const vietnameseVoice = voices.find(voice => voice.lang.toLowerCase().startsWith('vi'));
  if (vietnameseVoice) {
    utterance.voice = vietnameseVoice;
  }
  window.speechSynthesis.speak(utterance);
}

export function speakQueueNumber(queueNumber: number, roomName: string): void {
  speak(`Mời số ${queueNumber} vào ${roomName}`);
}

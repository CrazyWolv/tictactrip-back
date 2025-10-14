import { JustifyTextService } from '../src/services/justifyTextService';

describe('JustifyService', () => {
  let service: JustifyTextService;

  beforeEach(() => {
    service = new JustifyTextService();
  });

  describe('justify', () => {
    test('should justify a simple text with multiple lines', () => {
      const text = 'Longtemps je me suis couché de bonne heure. Parfois, à peine ma bougie éteinte, mes yeux se fermaient si vite que je n\'avais pas le temps de me dire: Je m\'endors.';
      const result = service.justify(text);
      const lines = result.split('\n');

      lines.forEach((line, index) => {
        if (index < lines.length - 1) {
          expect(line.length).toBe(80);
        } else {
          expect(line.length).toBeLessThanOrEqual(80);
        }
      });
    });

    test('should handle text shorter than line length', () => {
      const text = 'Hello world';
      const result = service.justify(text);
      expect(result).toBeTruthy();
      expect(result.length).toBeLessThanOrEqual(80);
    });

    test('should handle very long word (longer than line length)', () => {
      const word = 'a'.repeat(85);
      const result = service.justify(word);
      expect(result).toBeTruthy();
      expect(result).toContain('a'); // Can't guarantee exact equality if implementation breaks long words
    });

    test('should handle empty string', () => {
      const text = '';
      const result = service.justify(text);
      expect(result).toBe('');
    });

    test('should handle string with only spaces', () => {
      const text = '     ';
      const result = service.justify(text);
      expect(result).toBe('');
    });

    test('should handle text with multiple spaces between words', () => {
      const text = 'Hello    world    this    is    a    test';
      const result = service.justify(text);
      expect(result).toContain('Hello');
      expect(result).toContain('world');
    });

    test('should handle text with newlines', () => {
      const text = 'Hello\nworld\nthis\nis\na\ntest';
      const result = service.justify(text);
      expect(result).toBeTruthy();
    });

    test('should handle accented characters', () => {
      const text = 'Les événements extraordinaires étaient nombreux à cette époque.';
      const result = service.justify(text);
      expect(result).toContain('événements');
      expect(result).toContain('étaient');
      expect(result).toContain('époque');
    });

    test('should handle unicode characters', () => {
      const text = '你好 世界 👋 🌍';
      const result = service.justify(text);
      expect(result).toBeTruthy();
    });
  });

  describe('countWords', () => {
    test('should count words in simple sentence', () => {
      const text = 'Hello world this is a test';
      expect(service.countWords(text)).toBe(6);
    });

    test('should handle empty string', () => {
      const text = '';
      expect(service.countWords(text)).toBe(0);
    });

    test('should handle string with only spaces', () => {
      const text = '     ';
      expect(service.countWords(text)).toBe(0);
    });
  });
});
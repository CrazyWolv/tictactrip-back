export class JustifyTextService {
  private readonly LINE_LENGTH = 80;

  // Méthode pour justifier le texte en fonction de la longueur de ligne définie
  justify(text: string): string {
    const words = text.trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine: string[] = [];
    let currentLength = 0;

    for (const word of words) {
      if (currentLength + word.length + currentLine.length > this.LINE_LENGTH) {
        lines.push(this.justifyLine(currentLine, this.LINE_LENGTH));
        currentLine = [word];
        currentLength = word.length;
      } else {
        currentLine.push(word);
        currentLength += word.length;
      }
    }

    // Dernière ligne non justifiée
    if (currentLine.length > 0) {
      lines.push(currentLine.join(" "));
    }

    return lines.join("\n");
  }

  // Méthode privée pour justifier une ligne en fonction de la longueur cible
  private justifyLine(words: string[], targetLength: number): string {
    if (words.length === 1 && words[0].length > targetLength) return words[0];

    const totalWordsLength = words.reduce((sum, word) => sum + word.length, 0);
    const totalSpaces = targetLength - totalWordsLength;
    const gaps = words.length - 1;
    const spacesPerGap = Math.floor(totalSpaces / gaps);
    const extraSpaces = totalSpaces % gaps;

    let result = "";
    for (let i = 0; i < words.length - 1; i++) {
      result += words[i];
      result += " ".repeat(spacesPerGap + (i < extraSpaces ? 1 : 0));
    }
    result += words[words.length - 1];

    return result;
  }

  // Méthode pour compter le nombre de mots dans le texte
  countWords(text: string): number {
    return text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
  }
}

// Stockage en mémoire des personnages (remplacer par DB en prod)
interface Character {
  id: string;
  name: string;
  basePrompt: string;
  seed: number;
  style: string;
  images: string[];
}

const characters = new Map<string, Character>();

export const storage = {
  save: (character: Character) => {
    characters.set(character.id, character);
  },
  get: (id: string) => {
    return characters.get(id);
  },
  addImage: (id: string, imageUrl: string) => {
    const char = characters.get(id);
    if (char) {
      char.images.push(imageUrl);
    }
  }
};

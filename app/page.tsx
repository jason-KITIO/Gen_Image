'use client';

import { useState } from 'react';

interface Character {
  characterId: string;
  name: string;
  imageUrl: string;
  seed: number;
  images: string[];
}

const EXAMPLE_PROMPTS = [
  "A 30-year-old woman with long auburn hair, green eyes, wearing a elegant black dress, confident expression",
  "A rugged 40-year-old man with short grey beard, blue eyes, leather jacket, mysterious smile",
  "A young asian woman with short black hair, brown eyes, cyberpunk outfit with neon accents, futuristic look"
];

const CONTEXTS = [
  "standing in a cyberpunk city at night with neon lights",
  "sitting in a luxury car interior",
  "walking on a beach at sunset",
  "in a modern office with glass windows",
  "portrait close-up with dramatic lighting"
];

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('cinematic realistic');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [character, setCharacter] = useState<Character | null>(null);
  const [additionalImages, setAdditionalImages] = useState<string[]>([]);

  const createCharacter = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/character/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style, name }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || 'Erreur lors de la génération');
        setLoading(false);
        return;
      }
      
      setCharacter({ ...data, images: [data.imageUrl] });
      setAdditionalImages([]);
    } catch (error) {
      alert('Erreur lors de la génération');
    }
    setLoading(false);
  };

  const generateMore = async (context: string) => {
    if (!character) return;
    setLoading(true);
    try {
      const res = await fetch('/api/character/more', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: character.characterId, context }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        alert(data.error || 'Erreur lors de la génération');
        setLoading(false);
        return;
      }
      
      setAdditionalImages(prev => [...prev, data.imageUrl]);
    } catch (error) {
      alert('Erreur lors de la génération');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 bg-grid text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-4xl md:text-6xl font-bold mb-3 gradient-text animate-glow">
            ✨ Générateur de Personnages IA
          </h1>
          <p className="text-slate-400 text-lg">Créez des personnages ultra-réalistes et cohérents avec l'IA</p>
        </div>

        <div className="glass-card p-6 mb-8 animate-fade-in">
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2 text-slate-300">💫 Nom du personnage</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              placeholder="Ex: Sarah Chen"
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2 text-slate-300">🎨 Description du personnage</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="input-field h-28 resize-none"
              placeholder="Décrivez votre personnage en détail..."
            />
            <div className="flex gap-2 mt-3 flex-wrap">
              {EXAMPLE_PROMPTS.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(ex)}
                  className="text-xs bg-slate-700/60 hover:bg-slate-600/80 px-3 py-1.5 rounded-full transition-all hover:scale-105"
                >
                  💡 Exemple {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2 text-slate-300">🎬 Style</label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="input-field cursor-pointer"
            >
              <option value="cinematic realistic">Cinématique Réaliste</option>
              <option value="photorealistic">Photo Réaliste</option>
              <option value="dramatic">Dramatique</option>
              <option value="fashion photography">Photo de Mode</option>
            </select>
          </div>

          <button
            onClick={createCharacter}
            disabled={loading || !prompt}
            className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            {loading ? '⏳ Génération en cours...' : '✨ Générer le personnage'}
          </button>
        </div>

        {character && (
          <div className="space-y-6 animate-fade-in">
            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl md:text-3xl font-bold gradient-text">👤 {character.name}</h2>
                <span className="text-xs bg-purple-900/50 px-3 py-1 rounded-full border border-purple-700">Seed: {character.seed}</span>
              </div>
              <div className="image-card mb-4">
                <img
                  src={character.imageUrl}
                  alt={character.name}
                  className="w-full"
                />
              </div>
              
              <div className="border-t border-slate-700/50 pt-5">
                <h3 className="font-semibold mb-3 text-slate-300">🎭 Générer plus d'images de {character.name}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CONTEXTS.map((ctx, i) => (
                    <button
                      key={i}
                      onClick={() => generateMore(ctx)}
                      disabled={loading}
                      className="btn-secondary disabled:opacity-50 text-left text-sm"
                    >
                      📸 {ctx}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {additionalImages.length > 0 && (
              <div className="glass-card p-6 animate-fade-in">
                <h3 className="text-xl font-bold mb-4 gradient-text">🖼️ Images supplémentaires ({additionalImages.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {additionalImages.map((img, i) => (
                    <div key={i} className="image-card">
                      <img
                        src={img}
                        alt={`${character.name} ${i + 1}`}
                        className="w-full"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

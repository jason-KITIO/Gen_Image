'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Sparkles, User, Palette, Camera, Loader2 } from 'lucide-react';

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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8 space-y-2">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            Générateur de Personnages IA
          </h1>
          <p className="text-slate-400 text-lg">Créez des personnages ultra-réalistes et cohérents avec l'IA</p>
        </div>

        <Card className="mb-8 bg-slate-900/50 border-slate-800 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl text-white">
              <Sparkles className="h-6 w-6 text-purple-400" />
              Créer un personnage
            </CardTitle>
            <CardDescription className="text-slate-400">
              Décrivez votre personnage et laissez l'IA le créer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2 text-slate-300">
                <User className="h-4 w-4" />
                Nom du personnage
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Sarah Chen"
                className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="prompt" className="flex items-center gap-2 text-slate-300">
                <Palette className="h-4 w-4" />
                Description du personnage
              </Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Décrivez votre personnage en détail..."
                className="min-h-[100px] bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 resize-none"
              />
              <div className="flex gap-2 flex-wrap">
                {EXAMPLE_PROMPTS.map((ex, i) => (
                  <Button
                    key={i}
                    variant="outline"
                    size="sm"
                    onClick={() => setPrompt(ex)}
                    className="bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white"
                  >
                    💡 Exemple {i + 1}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="style" className="flex items-center gap-2 text-slate-300">
                <Camera className="h-4 w-4" />
                Style
              </Label>
              <Select
                id="style"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="bg-slate-800/50 border-slate-700 text-white"
              >
                <option value="cinematic realistic">Cinématique Réaliste</option>
                <option value="photorealistic">Photo Réaliste</option>
                <option value="dramatic">Dramatique</option>
                <option value="fashion photography">Photo de Mode</option>
              </Select>
            </div>

            <Button
              onClick={createCharacter}
              disabled={loading || !prompt}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Génération en cours...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Générer le personnage
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {character && (
          <div className="space-y-6">
            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-2xl text-white">
                    <User className="h-6 w-6 text-purple-400" />
                    {character.name}
                  </CardTitle>
                  <Badge variant="secondary" className="bg-purple-900/50 text-purple-300 border-purple-700">
                    Seed: {character.seed}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="rounded-lg overflow-hidden border border-slate-800">
                  <img
                    src={character.imageUrl}
                    alt={character.name}
                    className="w-full h-auto"
                  />
                </div>
                
                <div className="space-y-3">
                  <Label className="text-slate-300 flex items-center gap-2">
                    <Camera className="h-4 w-4" />
                    Générer plus d'images de {character.name}
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {CONTEXTS.map((ctx, i) => (
                      <Button
                        key={i}
                        variant="outline"
                        onClick={() => generateMore(ctx)}
                        disabled={loading}
                        className="bg-slate-800/50 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white justify-start"
                      >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                        {ctx}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {additionalImages.length > 0 && (
              <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl text-white">
                    <Sparkles className="h-5 w-5 text-purple-400" />
                    Images supplémentaires
                    <Badge variant="secondary" className="ml-2 bg-purple-900/50 text-purple-300">
                      {additionalImages.length}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {additionalImages.map((img, i) => (
                      <div key={i} className="rounded-lg overflow-hidden border border-slate-800">
                        <img
                          src={img}
                          alt={`${character.name} ${i + 1}`}
                          className="w-full h-auto"
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

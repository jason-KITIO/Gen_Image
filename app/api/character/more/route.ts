import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const { characterId, context } = await req.json();
    
    const character = storage.get(characterId);
    if (!character) {
      return NextResponse.json({ error: 'Personnage non trouvé' }, { status: 404 });
    }

    const fullPrompt = `Portrait ultra-réaliste d'un ${character.basePrompt}, ${context}, ${character.style} style, peau texturée détaillée avec pores, yeux expressifs avec reflets, éclairage studio doux, objectif Canon 85mm f/1.4, hyper-détaillé 8K, photographie professionnelle, réalisme extrême, seed:${character.seed}`.trim();
    
    let attempts = 0;
    const maxAttempts = 3;
    let response;
    
    while (attempts < maxAttempts) {
      response = await fetch(
        'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.HUGGING_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            inputs: fullPrompt,
            num_inference_steps: 20,
            guidance_scale: 3.5,
            width: 1024,
            height: 1024,
            seed: character.seed,
          }),
        }
      );

      if (response.ok) break;

      const errorText = await response.text();
      console.error(`Tentative ${attempts + 1} - HF Error: ${response.status} ${errorText}`);

      if (response.status === 503 || response.status === 429) {
        const delay = Math.min(1000 * Math.pow(2, attempts), 10000);
        await new Promise(r => setTimeout(r, delay));
        attempts++;
        continue;
      }

      if (response.status === 410 || response.status === 404) {
        return NextResponse.json({ error: 'Modèle indisponible' }, { status: 410 });
      }

      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    if (!response?.ok) {
      return NextResponse.json({ error: 'Modèle surchargé, réessayez plus tard' }, { status: 503 });
    }

    const imageBlob = await response.blob();
    const buffer = await imageBlob.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const imageUrl = `data:image/png;base64,${base64}`;

    storage.addImage(characterId, imageUrl);

    return NextResponse.json({ imageUrl, characterId });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur génération' },
      { status: 500 }
    );
  }
}

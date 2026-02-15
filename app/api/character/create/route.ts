import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const { prompt, style, name, age, gender } = await req.json();
    
    const seed = Math.floor(Math.random() * 1000000);
    const characterId = `char_${Date.now()}`;
    
    // Prompt ultra-réaliste pour personnages fictifs
    const fullPrompt = `Portrait ultra-réaliste d'un ${prompt}, ${style} style, ${age || '25 ans'}, ${gender || ''}, peau texturée détaillée avec pores et imperfections subtiles, yeux expressifs avec reflets, cheveux individuels réalistes, éclairage studio doux (key light 45°, rim light arrière), objectif Canon 85mm f/1.4, profondeur de champ faible (bokeh crème), hyper-détaillé 8K, photographie professionnelle Canon EOS R5, style portrait mode ArtStation, réalisme extrême sans artéfacts, seed:${seed}`.trim();
    
    // Utilisation de FLUX.1-schnell (gratuit et rapide)
    const response = await fetch(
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
          seed: seed,
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('HF Error:', response.status, errorText);
      
      if (response.status === 410 || response.status === 404) {
        return NextResponse.json(
          { error: 'Modèle indisponible. Essayez FLUX.1-schnell.' },
          { status: 410 }
        );
      }
      
      if (response.status === 503) {
        return NextResponse.json(
          { error: 'Le modèle se charge, veuillez réessayer dans quelques secondes' },
          { status: 503 }
        );
      }
      
      throw new Error(`Hugging Face API error: ${response.status}`);
    }

    const imageBlob = await response.blob();
    const buffer = await imageBlob.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const imageUrl = `data:image/png;base64,${base64}`;

    // Stockage du personnage
    storage.save({
      id: characterId,
      name: name || 'Personnage sans nom',
      basePrompt: prompt,
      seed: seed,
      style: style,
      images: [imageUrl],
    });

    return NextResponse.json({
      characterId,
      imageUrl,
      seed,
      name: name || 'Personnage sans nom',
    });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur lors de la génération' },
      { status: 500 }
    );
  }
}

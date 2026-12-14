/**
 * Gerador opcional de Comercial 3D 4K nativo com Gemini Omni 1.2 Flash
 * Usa as 5 artes 3D CGI de commercial_assets/ como referências visuais (R2V)
 * para gerar um clipe 4K (3840x2160) de 15s com áudio cinematográfico via Interactions API.
 *
 * Pré-requisitos:
 *   1) npm install @google/genai
 *   2) Defina GEMINI_API_KEY no ambiente:
 *      $env:GEMINI_API_KEY="SUA_CHAVE"
 *   3) Execute:
 *      node scripts/generate_gemini_4k_video.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Erro: defina a variável de ambiente GEMINI_API_KEY antes de executar.');
    console.error('Exemplo PowerShell: $env:GEMINI_API_KEY="sua-chave"; node scripts/generate_gemini_4k_video.mjs');
    process.exit(1);
  }

  let GoogleGenAI;
  try {
    ({ GoogleGenAI } = await import('@google/genai'));
  } catch {
    console.error('Erro: instale o SDK oficial primeiro: npm.cmd install @google/genai');
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey });

  const refs = [
    path.join(ROOT, 'commercial_assets', 'scene1_metropolis.jpg'),
    path.join(ROOT, 'commercial_assets', 'scene2_claudio.jpg'),
    path.join(ROOT, 'commercial_assets', 'scene3_jessica.jpg'),
    path.join(ROOT, 'commercial_assets', 'scene4_mechagodzilla.jpg'),
    path.join(ROOT, 'commercial_assets', 'scene5_climax.jpg')
  ];

  console.log('1/3 Enviando 5 cenas 3D CGI de referência para a Gemini Files API...');
  const uploaded = [];
  for (const filePath of refs) {
    let f = await ai.files.upload({ file: filePath, config: { mimeType: 'image/jpeg' } });
    while (f.state === 'PROCESSING') {
      await new Promise(r => setTimeout(r, 1500));
      f = await ai.files.get({ name: f.name });
    }
    if (f.state !== 'ACTIVE') {
      throw new Error(`Falha ao processar arquivo ${filePath}: estado=${f.state}`);
    }
    uploaded.push({ type: 'image', uri: f.uri, mime_type: 'image/jpeg' });
    console.log('   OK:', path.basename(filePath));
  }

  const prompt = [
    'Use the five reference images as character, boss, and environment references (not literal frozen slides) to create an explosive, AAA Unreal Engine 5 3D CGI 4K video game trailer commercial.',
    '[0-4s] Dramatic rain-drenched low-angle camera flying down the neon cyberpunk metropolis from the first image as purple lightning flashes and neon magenta and cyan lights shimmer on wet asphalt.',
    '[4-8s] Fast whip-cut to Claudio from the second image leaping in dynamic slow-motion through rain, slashing red laser bolts in half with his glowing electric-cyan wind Odachi katana as sparks and wind vortex particles erupt.',
    '[8-11s] Rapid cut to Jessica from the third image crouched on the neon rooftop aiming her ornate glowing cyan Hextech sniper rifle, firing an orbital blue plasma beam into the stormy sky.',
    '[11-15s] Epic low-angle reveal of the colossal chrome-and-crimson Mechagodzilla from the fourth image roaring amidst explosions as Claudio and Jessica from the fifth image stand ready, ending with a bold glowing 3D metallic neon title slam reading: "CYBER CLASSICA: NEON FRONT".',
    'Audio: High-energy cyberpunk synthwave mixed with epic orchestral trailer BRAAAM impacts, metallic sword slashes, plasma rifle blasts, thunder, and mechanical titan roar. No spoken dialogue.'
  ].join('\n');

  console.log('2/3 Iniciando geração 4K UHD (15s) no Gemini Omni 1.2 Flash...');
  let interaction = await ai.interactions.create({
    model: 'gemini-omni-1.2-flash',
    input: [
      ...uploaded,
      { type: 'text', text: prompt }
    ],
    response_format: {
      type: 'video',
      aspect_ratio: '16:9',
      resolution: '4k',
      duration: '15s',
      delivery: 'uri'
    },
    background: true
  });

  console.log('   Interaction ID:', interaction.id);
  while (interaction.status === 'queued' || interaction.status === 'in_progress') {
    await new Promise(r => setTimeout(r, 6000));
    interaction = await ai.interactions.get(interaction.id);
    console.log('   Status:', interaction.status);
  }

  if (interaction.status !== 'completed') {
    throw new Error(`Geração não concluída: status=${interaction.status}`);
  }

  // Locate output video URI or inline base64 data
  const steps = interaction.steps || [];
  let videoItem = null;
  for (const step of steps) {
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      videoItem = step.content.find(c => c.type === 'video');
      if (videoItem) break;
    }
  }
  if (!videoItem && Array.isArray(interaction.outputs)) {
    videoItem = interaction.outputs.find(c => c.type === 'video');
  }

  if (!videoItem) {
    throw new Error('Nenhum conteúdo de vídeo retornado na resposta.');
  }

  const outDir = path.join(ROOT, 'commercial_output');
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, 'Cyber_Classica_Omni_4K.mp4');

  console.log('3/3 Salvando vídeo 4K...');
  if (videoItem.data) {
    fs.writeFileSync(outPath, Buffer.from(videoItem.data, 'base64'));
  } else if (videoItem.uri) {
    const dlUrl = videoItem.uri.includes('?') ? `${videoItem.uri}&alt=media` : `${videoItem.uri}?alt=media`;
    const resp = await fetch(dlUrl, { headers: { 'x-goog-api-key': apiKey } });
    if (!resp.ok) throw new Error(`Falha ao baixar vídeo: HTTP ${resp.status}`);
    const arr = Buffer.from(await resp.arrayBuffer());
    fs.writeFileSync(outPath, arr);
  } else {
    throw new Error('Formato de saída de vídeo inesperado.');
  }

  console.log('✅ Comercial 4K gerado com sucesso em:', outPath);
}

main().catch((err) => {
  console.error('Erro:', err);
  process.exit(1);
});

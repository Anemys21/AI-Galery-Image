// Génération d'image par prompt (démo) via Unsplash Source
// Remplacez par une API d'IA (Stability, OpenAI, Replicate) pour de la vraie génération

export async function generateImageFromPrompt(prompt) {
  const url = `https://source.unsplash.com/1200x800/?${encodeURIComponent(prompt)}`;
  // Unsplash Source redirige vers une image; on récupère l'URL finale
  const res = await fetch(url, { redirect: 'follow' });
  return res.url;
}



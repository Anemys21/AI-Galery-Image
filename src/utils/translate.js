const WORD_MAP = new Map([
  ['dog','chien'], ['puppy','chiot'], ['cat','chat'], ['kitten','chaton'], ['bird','oiseau'],
  ['car','voiture'], ['automobile','automobile'], ['bus','bus'], ['truck','camion'], ['train','train'], ['boat','bateau'], ['ship','navire'], ['bicycle','vélo'], ['motorcycle','moto'], ['airplane','avion'],
  ['person','personne'], ['man','homme'], ['woman','femme'], ['boy','garçon'], ['girl','fille'],
  ['flower','fleur'], ['tree','arbre'], ['forest','forêt'], ['mountain','montagne'], ['lake','lac'], ['sea','mer'], ['beach','plage'], ['sky','ciel'], ['cloud','nuage'], ['snow','neige'], ['rain','pluie'],
  ['sun','soleil'], ['sunset','coucher de soleil'], ['sunrise','lever de soleil'], ['night','nuit'], ['day','jour'],
  ['street','rue'], ['road','route'], ['building','bâtiment'], ['city','ville'], ['bridge','pont'], ['tower','tour'],
  ['computer','ordinateur'], ['laptop','ordinateur portable'], ['keyboard','clavier'], ['mouse','souris'], ['phone','téléphone'], ['camera','appareil photo'],
  ['bottle','bouteille'], ['cup','tasse'], ['plate','assiette'], ['chair','chaise'], ['table','table'], ['sofa','canapé'], ['bed','lit'],
  ['food','nourriture'], ['drink','boisson'], ['cake','gâteau'], ['bread','pain'], ['coffee','café'], ['tea','thé'],
  ['water','eau'], ['river','rivière'], ['desert','désert'], ['island','île'], ['castle','château']
])

function capitalizeFirst(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

export function toFrenchLabel(className){
  if (!className) return '';
  // MobileNet renvoie parfois « class1, class2 » → on traduit séparément
  const parts = String(className).split(',').map(p => p.trim());
  const translated = parts.map(p => {
    const words = p.replace(/[_-]/g, ' ').split(/\s+/);
    const out = words.map(w => {
      const k = w.toLowerCase();
      return WORD_MAP.get(k) || w;
    }).join(' ');
    return capitalizeFirst(out);
  });
  return translated.join(', ');
}



// src/xmlRpcClient.js

// 1. Transforme une valeur JS en balise XML-RPC (<int> ou <string>)
function enBaliseXml(valeur) {
  if (typeof valeur === 'number') {
    return `<param><value><int>${valeur}</int></value></param>`;
  }
  const textePropre = String(valeur)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<param><value><string>${textePropre}</string></value></param>`;
}

// 2. Lit une balise <value> renvoyée par le serveur Java
function lireValeurXml(valueNode) {
  const enfant = valueNode.firstElementChild;
  if (!enfant) return valueNode.textContent;

  const type = enfant.tagName; // ex: int, i8, ex:i8, boolean, string, struct, array

  if (type === 'int' || type === 'i4' || type.endsWith('i8')) {
    return Number(enfant.textContent);
  }
  if (type === 'boolean') {
    return enfant.textContent === '1';
  }
  if (type === 'struct') {
    const objet = {};
    const membres = enfant.getElementsByTagName('member');
    for (let m of membres) {
      const cle = m.getElementsByTagName('name')[0].textContent;
      const val = m.getElementsByTagName('value')[0];
      objet[cle] = lireValeurXml(val);
    }
    return objet;
  }
  if (type === 'array') {
    const liste = [];
    const dataNode = enfant.getElementsByTagName('data')[0];
    for (let val of dataNode.children) {
      liste.push(lireValeurXml(val));
    }
    return liste;
  }
  return enfant.textContent;
}

// 3. Fonction principale à appeler depuis React
export async function appelerXmlRpc(methode, params = []) {
  const xmlRequete = `<?xml version="1.0" encoding="UTF-8"?>
<methodCall>
  <methodName>${methode}</methodName>
  <params>
    ${params.map(enBaliseXml).join('')}
  </params>
</methodCall>`;

  const reponse = await fetch('/xmlrpc', {
    method: 'POST',
    headers: { 'Content-Type': 'text/xml' },
    body: xmlRequete
  });

  if (!reponse.ok) {
    throw new Error('Impossible de joindre le serveur Java (port 8081).');
  }

  const texteXml = await reponse.text();
  const doc = new DOMParser().parseFromString(texteXml, 'text/xml');

  // Vérifier si Java a renvoyé une erreur (<fault>)
  const fault = doc.getElementsByTagName('fault')[0];
  if (fault) {
    throw new Error('Erreur renvoyée par le serveur Java XML-RPC.');
  }

  const valeurRetour = doc.querySelector('methodResponse > params > param > value');
  return valeurRetour ? lireValeurXml(valeurRetour) : null;
}

import { useState, useEffect } from 'react';
import { appelerXmlRpc } from './xmlRpcClient';
import './App.css';

export default function App() {
  // États pour la liste, le chargement et les messages
  const [personnes, setPersonnes] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [messageSucces, setMessageSucces] = useState('');

  // État pour la recherche par ID
  const [rechercheId, setRechercheId] = useState('');

  // États pour le formulaire (Ajout ou Modification)
  const [idEnCoursDeModif, setIdEnCoursDeModif] = useState(null);
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [dateNaissance, setDateNaissance] = useState('');
  const [adresse, setAdresse] = useState('');
  const [telephone, setTelephone] = useState('');

  // 1. LISTER toutes les personnes (Personne.lister)
  const chargerListe = async () => {
    setChargement(true);
    setErreur('');
    setRechercheId('');
    try {
      const resultat = await appelerXmlRpc('Personne.lister');
      setPersonnes(Array.isArray(resultat) ? resultat : []);
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  };

  // Charger automatiquement au démarrage de la page
  useEffect(() => {
    chargerListe();
  }, []);

  // Afficher un message temporaire pendant 3 secondes
  const afficherSucces = (texte) => {
    setMessageSucces(texte);
    setTimeout(() => setMessageSucces(''), 3000);
  };

  // Vider le formulaire et revenir en mode Ajout
  const reinitialiserFormulaire = () => {
    setIdEnCoursDeModif(null);
    setNom('');
    setPrenom('');
    setDateNaissance('');
    setAdresse('');
    setTelephone('');
  };

  // 2. AJOUTER ou MODIFIER (Personne.ajouter / Personne.modifier)
  const soumettreFormulaire = async (e) => {
    e.preventDefault();
    setErreur('');

    try {
      if (idEnCoursDeModif === null) {
        // Mode AJOUT (5 strings)
        const nouvelId = await appelerXmlRpc('Personne.ajouter', [
          nom,
          prenom,
          dateNaissance,
          adresse,
          telephone
        ]);
        afficherSucces(`Personne ajoutée avec succès (ID #${nouvelId}) !`);
      } else {
        // Mode MODIFICATION (1 int + 5 strings)
        await appelerXmlRpc('Personne.modifier', [
          Number(idEnCoursDeModif),
          nom,
          prenom,
          dateNaissance,
          adresse,
          telephone
        ]);
        afficherSucces(`Personne #${idEnCoursDeModif} modifiée avec succès !`);
      }

      reinitialiserFormulaire();
      chargerListe();
    } catch (err) {
      setErreur(err.message);
    }
  };

  // Pré-remplir le formulaire pour modifier une personne
  const preparerModification = (p) => {
    setIdEnCoursDeModif(p.id);
    setNom(p.nom);
    setPrenom(p.prenom);
    setDateNaissance(p.dateNaissance);
    setAdresse(p.adresse);
    setTelephone(p.telephone);
    setErreur('');
  };

  // 3. RECHERCHER par ID (Personne.rechercher)
  const rechercherParId = async (e) => {
    e.preventDefault();
    if (!rechercheId) return;

    setChargement(true);
    setErreur('');
    try {
      const p = await appelerXmlRpc('Personne.rechercher', [Number(rechercheId)]);
      // Si Java renvoie un objet vide {}, la personne n'existe pas
      if (p && p.id) {
        setPersonnes([p]);
      } else {
        setPersonnes([]);
        setErreur(`Aucune personne trouvée avec l'ID #${rechercheId}.`);
      }
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  };

  // 4. SUPPRIMER une personne (Personne.supprimer)
  const supprimerPersonne = async (p) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer ${p.prenom} ${p.nom} ?`)) {
      return;
    }

    setErreur('');
    try {
      await appelerXmlRpc('Personne.supprimer', [Number(p.id)]);
      afficherSucces(`${p.prenom} ${p.nom} a été supprimé(e).`);
      if (idEnCoursDeModif === p.id) reinitialiserFormulaire();
      chargerListe();
    } catch (err) {
      setErreur(err.message);
    }
  };

  return (
    <div>
      {/* En-tête */}
      <header className="header">
        <div className="header-content">
          <div>
            <h1>Gestion des Personnes</h1>
      
          </div>
        
        </div>
      </header>

      {/* Contenu principal en 2 colonnes */}
      <main className="main-layout">
        {/* COLONNE GAUCHE : Formulaire Ajout / Modification */}
        <section className="card">
          <h2 className="card-title">
            {idEnCoursDeModif === null
              ? '➕ Ajouter une personne'
              : `✏️ Modifier la personne #${idEnCoursDeModif}`}
          </h2>

          <form onSubmit={soumettreFormulaire}>
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                placeholder="Ex: Diallo"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                placeholder="Ex: Amadou"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={dateNaissance}
                onChange={(e) => setDateNaissance(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Adresse</label>
              <input
                type="text"
                placeholder="Ex: Ziguinchor"
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Téléphone</label>
              <input
                type="text"
                placeholder="Ex: 77 123 45 67"
                value={telephone}
                onChange={(e) => setTelephone(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className={idEnCoursDeModif === null ? 'btn btn-primary' : 'btn btn-warning'}
            >
              {idEnCoursDeModif === null ? 'Enregistrer' : 'Mettre à jour'}
            </button>

            {idEnCoursDeModif !== null && (
              <button
                type="button"
                onClick={reinitialiserFormulaire}
                className="btn btn-secondary"
                style={{ width: '100%', marginTop: '8px' }}
              >
                Annuler la modification
              </button>
            )}
          </form>
        </section>

        {/* COLONNE DROITE : Recherche & Liste dynamique */}
        <section className="card">
          <h2 className="card-title">📋 Liste des personnes ({personnes.length})</h2>

          {messageSucces && <div className="alert alert-success">✅ {messageSucces}</div>}
          {erreur && <div className="alert alert-error">⚠️ {erreur}</div>}

          {/* Barre de recherche par ID */}
          <form onSubmit={rechercherParId} className="search-box">
            <input
              type="number"
              min="1"
              placeholder="Rechercher par ID (ex: 1)..."
              value={rechercheId}
              onChange={(e) => setRechercheId(e.target.value)}
            />
            <button type="submit" className="btn btn-secondary">
              Rechercher
            </button>
            <button type="button" onClick={chargerListe} className="btn btn-secondary">
              Tout afficher
            </button>
          </form>

          {/* Tableau */}
          <div className="table-wrapper">
            {chargement ? (
              <p style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                Chargement en cours...
              </p>
            ) : personnes.length === 0 ? (
              <p style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                Aucune personne à afficher.
              </p>
            ) : (
                            <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>Prénom</th>
                    <th>Naissance</th>
                    <th>Adresse</th>
                    <th>Téléphone</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {personnes.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="badge-id">#{p.id}</span>
                      </td>
                      <td>
                        <strong>{p.nom.toUpperCase()}</strong>
                      </td>
                      <td>{p.prenom}</td>
                      <td>{p.dateNaissance}</td>
                      <td>{p.adresse}</td>
                      <td>{p.telephone}</td>
                      <td>
                        <button
                          onClick={() => preparerModification(p)}
                          className="btn btn-sm-edit"
                        >
                          Modifier
                        </button>
                        <button
                          onClick={() => supprimerPersonne(p)}
                          className="btn btn-sm-delete"
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

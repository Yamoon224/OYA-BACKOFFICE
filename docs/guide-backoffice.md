# Guide du backoffice

## Première connexion

Ouvrez le lien reçu par e-mail pour choisir un mot de passe (12 caractères minimum). Connectez-vous,
puis activez la double authentification : installez une application d'authentification, scannez le
code affiché, saisissez les 6 chiffres. **Notez les codes de secours** : ils ne sont affichés qu'une
fois. La session se ferme après 30 minutes sans activité.

## Les rôles

| Rôle | Peut |
| --- | --- |
| Agent | traiter les demandes, consulter le planning, saisir et modifier des réservations |
| Responsable | en plus : ressources, horaires, fermetures, statistiques, établissements |
| Administrateur | en plus : utilisateurs, journal d'audit, textes des notifications |

Chacun ne voit que les établissements qui lui sont attribués.

## À traiter

La page d'accueil liste les demandes en attente. Une nouvelle demande apparaît seule, avec un son
(le bouton « Son » le coupe). **Confirmer** ou **Refuser** (un motif est demandé, il est envoyé au
client). Une demande non traitée expire : le temps restant est indiqué.

## Réservations et planning

- **Réservations :** filtrez par statut, établissement, ressource, date, nom ou numéro.
- Sur la fiche : **Reporter** ou **Annuler** (motif obligatoire), et après le début,
  **Terminée** ou **Client absent**.
- **Planning :** par jour ou par semaine. Une demande non confirmée est entourée en pointillés.

## Saisie (téléphone, comptoir)

Choisissez la ressource, la date, le créneau, puis le nom du client. La réservation est confirmée
tout de suite, même si le délai minimal de réservation en ligne est dépassé. La disponibilité reste
vérifiée.

## Ressources

Créez la fiche, puis ajoutez les photos et les horaires d'ouverture. Elle n'apparaît aux clients
qu'une fois **Publiée**. Les prix sont saisis dans la plus petite unité de la devise (pour le franc
CFA, le montant tel quel ; pour l'euro, en centimes).

## Fermetures

Choisissez tout l'établissement ou une ressource, puis la période. Si des réservations existent, la
liste s'affiche : traitez-les, ou confirmez avec **Fermer quand même**. La fermeture n'annule aucune
réservation d'elle-même.

## Statistiques

Réservations, annulations, absences, taux d'occupation et recettes prévues (le paiement se fait sur
place) sur la période choisie. **Exporter en CSV** ouvre le tableau dans un tableur.

## Utilisateurs

Un administrateur invite un collègue (nom, e-mail, rôle, établissements) ou désactive un compte.
La désactivation prend effet immédiatement.

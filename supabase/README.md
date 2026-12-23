# Mettre en route le contenu du site

Supabase garde les textes et les liens. Les photos et vidéos restent sur Google Drive ou TeraBox.

## 1. Supabase (obligatoire)

1. Créez un projet sur https://supabase.com.
2. Ouvrez **SQL Editor**, collez le contenu de `supabase/migrations/20261221000000_content.sql` et exécutez-le une fois.
3. Dans **Authentication > Users**, cliquez sur **Add user** et créez votre compte (email et mot de passe).
4. Copiez l'identifiant (UID) de ce compte, puis exécutez dans **SQL Editor** :

   ```sql
   insert into public.admins (user_id) values ('COLLEZ-UID-ICI');
   ```

5. Pour pouvoir envoyer des images depuis l'ordinateur, exécutez aussi dans **SQL Editor** le contenu de `supabase/migrations/20261223000000_media_storage.sql` (une seule fois). Il crée le stockage `media` : images de 10 Mo maximum, modifiables seulement par les admins.
6. Dans les réglages d'authentification, désactivez les inscriptions publiques. Un inconnu inscrit ne pourrait rien modifier, mais elles ne servent à rien ici.

## 2. Variables

Copiez `.env.example` en `.env.local`, puis remplissez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
Ajoutez les mêmes variables dans **Vercel > Settings > Environment Variables**, puis redéployez.

N'utilisez jamais la clé `service_role` ici : tout ce qui commence par `VITE_` est visible par les visiteurs.

À ce stade, `/admin` fonctionne avec des liens collés.

## 3. Envoi direct vers Google Drive (facultatif)

1. Sur https://console.cloud.google.com, créez un projet et activez **Google Drive API**.
2. Configurez l'écran de consentement OAuth (type externe) et ajoutez votre compte Google comme utilisateur test.
3. Créez un **ID client OAuth** de type **Application Web**, avec ces origines JavaScript autorisées :
   - `https://ulb-agence.vercel.app`
   - `http://localhost:5173`
4. Mettez l'ID client dans `VITE_GOOGLE_CLIENT_ID` (`.env.local` et Vercel), puis redéployez.

Le site n'accède qu'aux fichiers qu'il a lui-même envoyés, rangés dans le dossier « ULB Agence - Site web ».
Chaque fichier envoyé devient lisible par toute personne qui a son lien.

## Liens acceptés

| Source | Affichage sur le site |
| --- | --- |
| Google Drive (fichier partagé avec « Tous les utilisateurs disposant du lien ») | Photo affichée, vidéo lue sur la page |
| YouTube | Vidéo lue sur la page |
| TeraBox | Couverture et bouton qui ouvre TeraBox |
| Lien direct `https://` vers un fichier | Photo affichée, vidéo lue sur la page |

Pour changer d'hébergeur plus tard, il suffit de remplacer les liens dans `project_media` et `products`.

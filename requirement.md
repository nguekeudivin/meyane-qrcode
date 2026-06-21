Je veux une application qui permet a un utilisateur de creer des QR codes et de les telecharges sous forme d'image of the pdf.

L'utilisateur se connecte a acces a son espace. Pour creer qr code. 

Pour la creation de qr codes plusieurs options se presentent a lui en fonction de ce qu'il aimerait que le QR code contienne. 
- Un texte
- Un lien
- Un numero de telephone
- Un lien pour ouvre une conversation whatsapp
- Un lien qui ouvre une conversation whatsapp avec un message precedefinit

Pour le moment je veux un utilisateur unique

username: meyane
password: intrepide

On va utiliser une base de donnees mysql. 

En local je vais lancer normalement l'application mais en productio je vais utilisateur docker.

Il faudra pendant a definir un fichier de configuration .env pour le username par redefault et le mot de passe par default. Et les elements de la base de donnees

L'application sera principalement utilisateur sur telephone donc pense a cela en faisant le responsible de l'application.

Choisir la technologie la plus simple et facile a deployer.
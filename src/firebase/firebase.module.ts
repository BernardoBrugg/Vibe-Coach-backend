import { Module, Global } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Global()
@Module({
  providers: [
    {
      provide: 'FIREBASE_APP',
      useFactory: () => {
        const projectId =
          process.env.FIREBASE_PROJECT_ID || 'vibe-coach-firebase';
        const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
        const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(
          /\\n/g,
          '\n',
        );

        if (clientEmail && privateKey) {
          return admin.initializeApp({
            credential: admin.credential.cert({
              projectId,
              clientEmail,
              privateKey,
            }),
            projectId,
          });
        }

        return admin.initializeApp({
          projectId: projectId,
        });
      },
    },
    {
      provide: 'FIRESTORE',
      useFactory: (app: admin.app.App) => {
        const firestore = app.firestore();
        firestore.settings({ ignoreUndefinedProperties: true });
        return firestore;
      },
      inject: ['FIREBASE_APP'],
    },
  ],
  exports: ['FIREBASE_APP', 'FIRESTORE'],
})
export class FirebaseModule {}
